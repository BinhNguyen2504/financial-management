import { timePhase } from "./performance";
import type postgres from "postgres";
import {
  expenseInputExpression,
  expenseInputsTable,
  expenseJarExpression,
  expenseJarsTable,
} from "./book-projections";
import { z } from "zod";
import type { Clock } from "../domain/shared/types";
import type { WidgetId } from "../domain/overview/layout";
import type { ExpenseBook } from "../domain/expenses/types";
import type { IncomeBook } from "../domain/income/types";
import type { SavingsBook } from "../domain/savings/types";
import type { InvestmentBook } from "../domain/investments/types";
import type { FundBook } from "../domain/funds/types";
import { materialize } from "../domain/expenses/engine";
import { toView as incomeView } from "../domain/income/engine";
import { toView as savingsView } from "../domain/savings/engine";
import { toView as investmentView } from "../domain/investments/engine";
import {
  hasSavingsLink,
  livingSource,
  toView as fundView,
} from "../domain/funds/engine";
import { savingsSources } from "../domain/funds/savings-sources";
import {
  expenseSummary,
  incomeSummary,
  savingsSummary,
  investmentSummary,
  fundSummary,
  goalSummary,
  overviewSources,
} from "../domain/overview/summary";
import { view as goalView } from "../domain/goals/engine";
import { goalSources } from "../domain/goals/sources";
import type { GoalBook } from "../domain/goals/schema";
import { withOwnerTransaction } from "./owner-transaction";

// Identifiers/expressions are fixed internal SQL, never request parameters.
function rows(table: string, value: string, order: string, condition = "") {
  return `(select coalesce(jsonb_agg(${value} order by ${order}), '[]'::jsonb)
    from public.${table} where owner_id=$1 ${condition})`;
}
const data = (table: string, order: string) => rows(table, "data", order);

/** Read projections only: no command/audit history, write locks or mutation baseline clones. */
export function postgresOverviewDataRepository(sql: postgres.Sql) {
  return {
    loaders(owner: string, clock: Clock, widgets: readonly WidgetId[]) {
      z.uuid().parse(owner);
      const month = clock.today.slice(0, 7);
      const needsExpenses = overviewSources(widgets).includes("expenses");
      async function read<T>(query: string, args: string[] = [owner]) {
        return withOwnerTransaction(sql, owner, async (tx) => {
          const [row] = await timePhase("sql", () =>
            tx.unsafe<{ book: T }[]>(query, args),
          );
          return row?.book ?? null;
        });
      }
      // Funds only need the jar rules. If Spending is visible, both share its projection.
      let expenses: Promise<ExpenseBook | null> | undefined;
      const expenseBook = () =>
        (expenses ??= read<ExpenseBook>(
          `
        select jsonb_build_object('start',start_month,'version',version,
          'jars',${rows(expenseJarsTable, expenseJarExpression, "start_month,id")},
          'inputs',${needsExpenses ? rows(expenseInputsTable, expenseInputExpression, "month,jar_id", "and month <= $2") : "'[]'::jsonb"},
          'spends',${needsExpenses ? rows("expense_spends", "jsonb_build_object('id',id,'jarId',jar_id,'date',to_char(date,'YYYY-MM-DD'),'amount',amount::text,'note','','deleted',false)", "date,id", "and not deleted and to_char(date,'YYYY-MM') <= $2") : "'[]'::jsonb"},
          'years',${needsExpenses ? rows("expense_years", "jsonb_build_object('year',year,'closedAt',closed_at,'snapshot',snapshot)", "year", "and year <= left($2,4)::integer") : "'[]'::jsonb"},
          'labels','[]'::jsonb,'audit','[]'::jsonb) as book
        from public.expense_books where owner_id=$1`,
          needsExpenses ? [owner, month] : [owner],
        ));
      // Shared by Savings and by Funds that follow a Savings category.
      let savings: Promise<SavingsBook | null> | undefined;
      const savingsBook = () =>
        (savings ??= read<SavingsBook>(`
          select jsonb_build_object('version',version,
            'categories',${data("savings_categories", "id")},
            'revisions',${data("savings_transactions", "sequence")},
            'prices',${data("savings_prices", "sequence")},
            'closes','[]'::jsonb,'audit','[]'::jsonb) as book
          from public.savings_books where owner_id=$1`));
      // Goals may follow any of these three ledgers.
      let investments: Promise<InvestmentBook | null> | undefined;
      const investmentBook = () =>
        (investments ??= read<InvestmentBook>(`
          select jsonb_build_object('version',version,
            'categories',${data("investments_categories", "id")},
            'revisions',${data("investments_transactions", "sequence")} || ${data("investments_valuations", "sequence")},
            'audit','[]'::jsonb) as book
          from public.investments_books where owner_id=$1`).then((book) => {
          book?.revisions.sort((a, b) => a.sequence - b.sequence);
          return book;
        }));
      let funds: Promise<FundBook | null> | undefined;
      const fundBook = () =>
        (funds ??= read<FundBook>(`
          select jsonb_build_object('version',version,
            'funds',${rows("funds_definitions", "id", "id")},
            'configurations',${data("funds_configurations", "sequence")},
            'locations',${data("funds_locations", "id")},
            'revisions',${data("funds_transactions", "sequence")},
            'audit','[]'::jsonb) as book
          from public.funds_books where owner_id=$1`));
      return {
        goals: async () => {
          const book = await read<GoalBook>(`
            select jsonb_build_object('version',version,
              'goals',${data("goals_definitions", "id")},
              'revisions',${data("goals_transactions", "sequence")},
              'audit','[]'::jsonb) as book
            from public.goals_books where owner_id=$1`);
          // Other ledgers are only needed when a goal follows them.
          const linked = book?.goals.some((g) => g.links.length) ?? false;
          const [savings, investments, funds] = linked
            ? await Promise.all([savingsBook(), investmentBook(), fundBook()])
            : [null, null, null];
          return goalSummary(
            goalView(
              book,
              goalSources({ savings, investments, funds }, clock.today),
              clock,
            ),
          );
        },
        expenses: async () => {
          const book = await expenseBook();
          return expenseSummary(
            {
              book: null,
              rows: book ? materialize(book, clock, month) : [],
              today: clock.today,
              currentYear: Number(clock.today.slice(0, 4)),
            },
            widgets,
            book?.inputs ?? [],
            book?.jars ?? [],
          );
        },
        income: async () => {
          const book = await read<IncomeBook>(
            `
            select jsonb_build_object('version',version,
              'categories',${rows("income_categories", "jsonb_build_object('id',id,'start',start_month,'deleted',deleted,'rules',rules)", "start_month,id", "and not deleted and start_month <= $2")},
              'monthly',${rows("income_monthly", "jsonb_build_object('categoryId',category_id,'month',month,'amount',amount::text,'note','')", "category_id", "and month=$2")},
              'oneOffs',${rows("income_oneoffs", "jsonb_build_object('id',id,'month',month,'name',name,'description','','amount',amount::text,'deleted',false)", "id", "and month=$2 and not deleted")},
              'audit','[]'::jsonb) as book
            from public.income_books where owner_id=$1`,
            [owner, month],
          );
          return incomeSummary(
            incomeView(book, Number(clock.today.slice(0, 4)), clock, month),
          );
        },
        savings: async () =>
          savingsSummary(
            savingsView(await savingsBook(), clock.today, clock),
            widgets,
          ),
        investments: async () => {
          const book = await investmentBook();
          return investmentSummary(investmentView(book, clock.today, clock));
        },
        funds: async () => {
          const [book, source] = await Promise.all([fundBook(), expenseBook()]);
          return fundSummary(
            fundView(
              book,
              livingSource(source, month),
              clock,
              hasSavingsLink(book)
                ? savingsSources(await savingsBook(), clock.today)
                : [],
            ),
          );
        },
      };
    },
  };
}
