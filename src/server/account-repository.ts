import type postgres from "postgres";
import { ExpenseError } from "../domain/expenses/engine";
import { lockOwner, withOwnerTransaction } from "./owner-transaction";
import { timePhase } from "./performance";

const databaseCode = (error: unknown) =>
  error && typeof error === "object" && "code" in error ? error.code : "";

/** Whole-account deletion. The database function finds the owner by itself. */
export function postgresAccountRepository(sql: postgres.Sql) {
  return {
    async deletionReady(owner: string): Promise<boolean> {
      return withOwnerTransaction(
        sql,
        owner,
        async (tx) => {
          const [row] = await timePhase("sql", () =>
            tx.unsafe<{ ready: boolean }[]>(
              "select to_regprocedure('public.delete_account()') is not null as ready",
            ),
          );
          return row.ready;
        },
        true,
      );
    },
    /** Waits until a deletion already running for this person has finished. */
    async settled(owner: string): Promise<void> {
      await withOwnerTransaction(sql, owner, async (tx) => {
        await tx.unsafe("set local lock_timeout='35s'");
        await lockOwner(tx, [owner]);
      });
    },
    /** Resolves only after the deletion is committed; any error leaves everything. */
    async remove(owner: string): Promise<void> {
      try {
        await withOwnerTransaction(sql, owner, async (tx) => {
          // Always over, one way or the other, before the page stops waiting.
          await tx.unsafe("set local statement_timeout='30s'");
          await timePhase("sql", () =>
            tx.unsafe("select public.delete_account()"),
          );
        });
      } catch (error) {
        const code = databaseCode(error);
        if (code === "42883")
          throw new ExpenseError(
            "Tự xóa tài khoản chưa được bật trên hệ thống này.",
            503,
            "ACCOUNT_DELETION_NOT_READY",
          );
        // Another device of the same person finished first. The page asks the
        // sign-in service before it says anything is gone.
        if (error instanceof Error && error.message === "ACCOUNT_NOT_FOUND")
          throw new ExpenseError(
            "Chưa xác nhận được tài khoản còn hay không. Hãy kiểm tra lại.",
            409,
            "ACCOUNT_NOT_FOUND",
          );
        if (code === "55P03" || code === "57014")
          throw new ExpenseError(
            "Dữ liệu của bạn đang được ghi ở nơi khác. Chưa có gì bị xóa; hãy thử lại sau ít phút.",
            503,
            "ACCOUNT_BUSY",
          );
        // A refusal inside the database rolls the whole deletion back.
        if (code === "42501" || code === "P0001" || code === "23503") {
          console.error("account deletion refused", { code });
          throw new ExpenseError(
            "Hệ thống chưa xóa được tài khoản. Chưa có gì bị xóa; hãy báo cho người vận hành.",
            503,
            "ACCOUNT_DELETION_REFUSED",
          );
        }
        throw error;
      }
    },
  };
}
