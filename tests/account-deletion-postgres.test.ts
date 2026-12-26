import { afterAll, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import postgres from "postgres";
import { backupTables } from "../src/domain/backup/format";
import { postgresAccountRepository } from "../src/server/account-repository";
import { postgresDataRepository } from "../src/server/data-repository";
import { postgresExpenseRepository } from "../src/server/expense-repository";
import { runExpenseCommand } from "../src/application/expenses";
import { readGoalView } from "../src/application/goals";
import { postgresGoalRepository } from "../src/server/goal-repository";
import {
  applyGoalReviewData,
  buildGoalReviewData,
} from "../scripts/lib/goal-review-data";
import {
  setTransactionOwner,
  withOwnerTransaction,
} from "../src/server/owner-transaction";
import {
  buildReviewData,
  buildReviewSQL,
} from "../scripts/lib/review-data.mjs";
import {
  addSavingsReviewData,
  buildSavingsReviewSQL,
} from "../scripts/lib/savings-review-data.mjs";
import {
  addInvestmentReviewData,
  buildInvestmentCloudReviewSQL,
} from "../scripts/lib/investment-cloud-review.mjs";
import {
  buildFundReviewData,
  buildFundReviewSQL,
} from "../scripts/lib/fund-review-data";

const file = "202612260001_account_deletion.sql";
const migration = readFileSync(`supabase/migrations/${file}`, "utf8");
const listed = [
  ...migration
    .slice(migration.indexOf("tables constant text[]"))
    .split("];")[0]
    .matchAll(/'([a-z_]+)'/g),
].map((match) => match[1]);

const admin = postgres(process.env.TEST_DATABASE_ADMIN_URL!, {
  max: 1,
  onnotice: () => {},
});
const sql = postgres(process.env.TEST_DATABASE_URL!, {
  max: 6,
  prepare: false,
  onnotice: () => {},
});
const accounts = postgresAccountRepository(sql);
const clock = { today: "2026-10-30", now: "2026-10-30T10:00:00.000Z" };
const profile = { full_name: "", birth_date: "", gender: "" as const };
afterAll(async () => {
  await sql.end();
  await admin.end();
});

type DB = postgres.Sql;
async function account(db: DB = admin, runtime: DB = sql) {
  const id = randomUUID();
  await db`insert into auth.users(id) values(${id})`;
  const data = addInvestmentReviewData(
    addSavingsReviewData(
      buildReviewData({ ownerId: id, today: "2025-12-31" }),
      { today: "2026-10-29" },
    ),
    { today: "2026-10-29" },
  );
  for (const seed of [
    buildReviewSQL(data).seed,
    buildSavingsReviewSQL(data).seed,
    buildInvestmentCloudReviewSQL(data).seed,
    buildFundReviewSQL(buildFundReviewData(data)).seed,
  ])
    await db.unsafe(seed);
  const goals = postgresGoalRepository(runtime);
  await applyGoalReviewData(
    goals,
    buildGoalReviewData({
      ownerId: id,
      sources: (await readGoalView(goals, id, clock)).sources,
      clock,
    }),
    clock.today,
  );
  // What a reset leaves behind.
  await db`insert into data_imports(owner_id,id,fingerprint,result) values(${id},${randomUUID()},'f','{}')`;
  await db`insert into data_resets(owner_id,id,generation,fingerprint) values(${id},${randomUUID()},0,'f')`;
  await db`insert into data_generations(owner_id,generation) values(${id},1)`;
  await db`insert into overview_layouts(owner_id,layout,revision) values(${id},'{}',1)`;
  return id;
}
/** Every stored row of one account, byte for byte. */
async function everything(id: string, db: DB = admin) {
  const out: Record<string, string[]> = {};
  for (const table of listed)
    out[table] = (
      await db.unsafe<{ row: string }[]>(
        `select to_jsonb(r)::text as row from public.${table} r where owner_id=$1 order by 1`,
        [id],
      )
    ).map(({ row }) => row);
  return out;
}
const size = (rows: Record<string, string[]>) =>
  Object.values(rows).reduce((total, list) => total + list.length, 0);
const signIns = async (id: string, db: DB = admin) =>
  (await db`select 1 from auth.users where id=${id}`).length;

describe("the list of tables", () => {
  it("names every table that belongs to a person, the same as the manual script", async () => {
    const tables =
      await admin`select c.relname as name from pg_class c join pg_attribute a on a.attrelid=c.oid and a.attname='owner_id'
        where c.relnamespace='public'::regnamespace and c.relkind in ('r','p')`;
    expect([...listed].sort()).toEqual(tables.map(({ name }) => name).sort());
    const manual = readFileSync("docs/operations/delete-account.sql", "utf8");
    expect(
      [
        ...manual
          .slice(manual.indexOf("tables constant text[]"))
          .split("];")[0]
          .matchAll(/'([a-z_]+)'/g),
      ].map((match) => match[1]),
    ).toEqual(listed);
    const lists = migration.match(
      /tables constant text\[\] := array\[[^\]]+\]/g,
    );
    expect(lists).toHaveLength(2);
    expect(lists![0]).toBe(lists![1]);
  });
});

describe("deleting one account", () => {
  it("removes all of it and the sign-in, and changes nothing of two others", async () => {
    const [leaving, first, second] = [
      await account(),
      await account(),
      await account(),
    ];
    const kept = [await everything(first), await everything(second)];
    const before = await everything(leaving);
    expect(size(before)).toBeGreaterThan(200);
    // Six modules plus the four tables a reset keeps really hold rows here.
    for (const table of [
      "expense_audit",
      "income_audit",
      "savings_audit",
      "investments_audit",
      "funds_audit",
      "goals_audit",
      "goals_links",
      "data_imports",
      "overview_layouts",
    ])
      expect(before[table].length, table).toBeGreaterThan(0);

    await accounts.remove(leaving);

    expect(size(await everything(leaving))).toBe(0);
    expect(await signIns(leaving)).toBe(0);
    expect([await everything(first), await everything(second)]).toEqual(kept);
    expect(await signIns(first)).toBe(1);
    // History of everyone else is still append only.
    await expect(
      admin`delete from expense_audit where owner_id=${first}`,
    ).rejects.toThrow(/append only/);
  });
  it("answers a second request without touching anyone", async () => {
    const leaving = await account(),
      staying = await account();
    const kept = await everything(staying);
    await accounts.remove(leaving);
    await expect(accounts.remove(leaving)).rejects.toMatchObject({
      code: "ACCOUNT_NOT_FOUND",
      status: 409,
    });
    expect(await everything(staying)).toEqual(kept);
  });
  it("works for an account that never recorded anything", async () => {
    const id = randomUUID();
    await admin`insert into auth.users(id) values(${id})`;
    await accounts.remove(id);
    expect(await signIns(id)).toBe(0);
  });
});

describe("all or nothing", () => {
  it("keeps everything when a table is missing from the list", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    const id = await account();
    const before = await everything(id);
    await admin.unsafe("create table public.later_module(owner_id uuid)");
    try {
      await expect(accounts.remove(id)).rejects.toMatchObject({
        code: "ACCOUNT_DELETION_REFUSED",
      });
    } finally {
      await admin.unsafe("drop table public.later_module");
      quiet.mockRestore();
    }
    expect(await everything(id)).toEqual(before);
    expect(await signIns(id)).toBe(1);
  });
  it("keeps everything when the sign-in itself cannot be removed", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    const id = await account();
    const before = await everything(id);
    // Refers to the person under another column name, so only the last step fails.
    await admin.unsafe(
      "create table public.later_module(person uuid references auth.users(id))",
    );
    await admin`insert into public.later_module values(${id})`;
    try {
      await expect(accounts.remove(id)).rejects.toMatchObject({
        code: "ACCOUNT_DELETION_REFUSED",
      });
    } finally {
      await admin.unsafe("drop table public.later_module");
      quiet.mockRestore();
    }
    expect(await everything(id)).toEqual(before);
    expect(await signIns(id)).toBe(1);
  });
});

describe("who may call it", () => {
  const as = (id: string | null, statement: string) =>
    sql.begin(async (tx) => {
      if (id) await setTransactionOwner(tx, id);
      else await tx.unsafe("set local role authenticated");
      await tx.unsafe(statement);
    });
  it("refuses a request without an identity, the inner step and direct deletes", async () => {
    const id = await account();
    const before = await everything(id);
    await expect(as(null, "select public.delete_account()")).rejects.toThrow(
      /denied/,
    );
    for (const statement of [
      "select public.erase_account_rows()",
      `delete from auth.users where id='${id}'`,
      `delete from public.overview_layouts where owner_id='${id}'`,
    ])
      await expect(as(id, statement), statement).rejects.toThrow(
        /permission denied/,
      );
    expect(await everything(id)).toEqual(before);
  });
  it("refuses other connections, even with someone's identity", async () => {
    const id = await account();
    // The web API of Supabase connects as another session user.
    await expect(
      admin.begin(async (tx) => {
        await tx.unsafe("set local role authenticated");
        await tx.unsafe(
          `select set_config('request.jwt.claims','{"sub":"${id}"}',true)`,
        );
        await tx.unsafe("select public.delete_account()");
      }),
    ).rejects.toThrow(/denied/);
    const [grants] =
      await admin`select has_function_privilege('anon','public.delete_account()','EXECUTE') as anon,
        has_function_privilege('anon','public.erase_account_rows()','EXECUTE') as anon_inner,
        has_function_privilege('authenticated','public.erase_account_rows()','EXECUTE') as inner`;
    expect(grants).toEqual({ anon: false, anon_inner: false, inner: false });
    expect(await signIns(id)).toBe(1);
  });
});

describe("while the account is used elsewhere", () => {
  const save = (id: string) =>
    runExpenseCommand(
      postgresExpenseRepository(sql),
      id,
      {
        id: randomUUID(),
        expectedVersion: 0,
        action: { type: "initialize", start: "2025-01" },
      },
      clock,
    );
  it("waits for a write in progress, then removes that write too", async () => {
    const id = await account();
    let release!: () => void;
    const held = new Promise<void>((done) => (release = done));
    let locked!: () => void;
    const ready = new Promise<void>((done) => (locked = done));
    const writing = withOwnerTransaction(sql, id, async (tx) => {
      await tx.unsafe("select pg_advisory_xact_lock(hashtextextended($1,0))", [
        `goals:${id}`,
      ]);
      await tx.unsafe(
        "update public.overview_layouts set revision=revision+1 where owner_id=$1",
        [id],
      );
      locked();
      await held;
    });
    await ready;
    let finished = false;
    const removing = accounts.remove(id).then(() => (finished = true));
    await new Promise((done) => setTimeout(done, 200));
    expect(finished).toBe(false);
    release();
    await writing;
    await removing;
    expect(size(await everything(id))).toBe(0);
  });
  it("gives up after a while when the account stays busy, and keeps everything", async () => {
    const id = await account();
    const before = await everything(id);
    let release!: () => void;
    const held = new Promise<void>((done) => (release = done));
    let locked!: () => void;
    const ready = new Promise<void>((done) => (locked = done));
    // The Overview layout is saved under a lock of its own.
    const busy = withOwnerTransaction(sql, id, async (tx) => {
      await tx.unsafe("select pg_advisory_xact_lock(hashtextextended($1,0))", [
        `overview:${id}`,
      ]);
      locked();
      await held;
    });
    await ready;
    try {
      await expect(accounts.remove(id)).rejects.toMatchObject({
        code: "ACCOUNT_BUSY",
      });
    } finally {
      release();
      await busy;
    }
    expect(await everything(id)).toEqual(before);
    expect(await signIns(id)).toBe(1);
  }, 20000);
  it("answers whether the account is left only after a running deletion ended", async () => {
    const id = await account();
    let release!: () => void;
    const held = new Promise<void>((done) => (release = done));
    let locked!: () => void;
    const ready = new Promise<void>((done) => (locked = done));
    const slow = withOwnerTransaction(sql, id, async (tx) => {
      await tx.unsafe("select pg_advisory_xact_lock(hashtextextended($1,0))", [
        `goals:${id}`,
      ]);
      locked();
      await held;
    });
    await ready;
    const order: string[] = [];
    const removing = accounts.remove(id).then(() => order.push("deleted"));
    await new Promise((done) => setTimeout(done, 150));
    const asking = accounts.settled(id).then(() => order.push("answered"));
    await new Promise((done) => setTimeout(done, 150));
    expect(order).toEqual([]);
    release();
    await Promise.all([slow, removing, asking]);
    expect(order).toEqual(["deleted", "answered"]);
    expect(await signIns(id)).toBe(0);
  });
  it("refuses a write, a reset and a restore that arrive afterwards", async () => {
    const id = await account();
    const data = postgresDataRepository(sql);
    const { operationId } = await data.prepareReset(id, profile);
    await accounts.remove(id);
    await expect(save(id)).rejects.toThrow(/foreign key/);
    await expect(data.reset(id, operationId, randomUUID())).rejects.toThrow();
    await expect(
      withOwnerTransaction(sql, id, (tx) =>
        tx.unsafe(
          "insert into public.overview_layouts(owner_id,layout,revision) values($1,'{}',1)",
          [id],
        ),
      ),
    ).rejects.toThrow(/foreign key/);
    expect(size(await everything(id))).toBe(0);
  });
  it("lets only one of two devices delete, and both end with nothing left", async () => {
    const id = await account();
    const results = await Promise.allSettled([
      accounts.remove(id),
      accounts.remove(id),
    ]);
    expect(results.map(({ status }) => status).sort()).toEqual([
      "fulfilled",
      "rejected",
    ]);
    expect(await signIns(id)).toBe(0);
  });
});

describe("the backup of a deleted account", () => {
  it("restores into a new account of the same person", async () => {
    const id = await account();
    const data = postgresDataRepository(sql);
    const backup = await data.backup(id, profile);
    await accounts.remove(id);
    const again = randomUUID();
    await admin`insert into auth.users(id) values(${again})`;
    await data.import(again, randomUUID(), backup);
    const restored = await data.backup(again, profile);
    for (const table of backupTables)
      expect(restored.tables[table].length, table).toBe(
        backup.tables[table].length,
      );
  });
});

describe("applying the migration", () => {
  it("changes no stored row, can run twice and can be taken back", async () => {
    const id = await account();
    const before = await everything(id);
    // The read-only check the owner runs before and after.
    const check = readFileSync(
      "docs/operations/account-deletion-check.sql",
      "utf8",
    );
    const [first] = await admin.unsafe(check);
    await admin.unsafe(migration);
    await admin.unsafe(migration);
    expect(await everything(id)).toEqual(before);
    expect(first).toMatchObject({
      da_cai_ham_xoa: true,
      app_goi_duoc: true,
      khach_goi_duoc: false,
    });
    expect(Number(first.so_dong)).toBeGreaterThan(200);
    expect((await admin.unsafe(check))[0]).toEqual(first);
    await admin.unsafe(
      "drop function public.delete_account(); drop function public.erase_account_rows();",
    );
    try {
      expect(await accounts.deletionReady(id)).toBe(false);
      expect((await admin.unsafe(check))[0]).toEqual({
        ...first,
        da_cai_ham_xoa: false,
        app_goi_duoc: false,
      });
      await expect(accounts.remove(id)).rejects.toMatchObject({
        code: "ACCOUNT_DELETION_NOT_READY",
      });
      expect(await everything(id)).toEqual(before);
    } finally {
      await admin.unsafe(migration);
    }
    expect(await accounts.deletionReady(id)).toBe(true);
  });

  it("works for a Supabase-like administrator, and stops first when Auth is out of reach", async () => {
    const suffix = randomUUID().replaceAll("-", ""),
      name = `account_${suffix}`,
      actor = `account_admin_${suffix}`,
      authOwner = `auth_admin_${suffix}`;
    // Not a superuser; may pass row security; does not own the Auth tables.
    await admin.unsafe(
      `create role ${actor} login nosuperuser createrole noinherit bypassrls; create role ${authOwner} nologin`,
    );
    await admin.unsafe(`create database ${name}`);
    const connect = (url: string, username?: string) =>
      postgres(url, {
        database: name,
        ...(username ? { username } : {}),
        max: 1,
        prepare: false,
        onnotice: () => {},
      });
    const isolated = connect(process.env.TEST_DATABASE_ADMIN_URL!),
      migrator = connect(process.env.TEST_DATABASE_ADMIN_URL!, actor),
      app = connect(process.env.TEST_DATABASE_URL!);
    try {
      await isolated.unsafe(
        "create schema auth; create table auth.users(id uuid primary key); create table auth.sessions(user_id uuid references auth.users(id) on delete cascade); create function auth.uid() returns uuid language sql stable as $$select (current_setting('request.jwt.claims',true)::jsonb->>'sub')::uuid$$;",
      );
      for (const earlier of (await readdir("supabase/migrations"))
        .filter((entry) => entry.endsWith(".sql") && entry !== file)
        .sort())
        await isolated.unsafe(
          await readFile(`supabase/migrations/${earlier}`, "utf8"),
        );
      await isolated.unsafe(
        `grant usage,create on schema public to ${actor} with grant option; grant usage on schema auth to ${actor};
         grant usage,create on schema auth to ${authOwner};
         alter table auth.users owner to ${authOwner}; alter table auth.sessions owner to ${authOwner};
         alter table auth.users enable row level security; alter table auth.sessions enable row level security;`,
      );
      for (const table of listed)
        await isolated.unsafe(`alter table public.${table} owner to ${actor}`);
      await isolated.unsafe(
        `alter function public.financial_request_owner() owner to ${actor}`,
      );
      const [server] =
        await isolated`select current_setting('server_version_num')::int as version`;
      if (server.version >= 160000)
        await isolated.unsafe(
          `grant financial_data_reset to ${actor} with admin true; grant financial_data_reset to ${actor} with set false; grant financial_data_reset to ${actor} with inherit false`,
        );
      const memberships = () =>
        isolated`select to_jsonb(m) as membership from pg_auth_members m where roleid='financial_data_reset'::regrole and member=${actor}::regrole order by grantor`;
      const objects = async () =>
        (
          await isolated`select count(*)::int as n from pg_proc where proname in ('delete_account','erase_account_rows')`
        )[0].n;
      const policies = async () =>
        (
          await isolated`select count(*)::int as n from pg_policy where polname='reset_owner_access'`
        )[0].n;
      const grantsBefore = await memberships(),
        policiesBefore = await policies();

      await expect(migrator.unsafe(migration)).rejects.toThrow(
        /ACCOUNT_DELETION_AUTH_ACCESS_MISSING/,
      );
      await isolated.unsafe(`grant select,delete on auth.users to ${actor}`);
      await isolated.unsafe(`alter role ${actor} nobypassrls`);
      await expect(migrator.unsafe(migration)).rejects.toThrow(
        /row security hides auth.users/,
      );
      expect(await objects()).toBe(0);
      expect(await policies()).toBe(policiesBefore);
      await isolated.unsafe(`alter role ${actor} bypassrls`);

      const leaving = await account(isolated, app),
        staying = await account(isolated, app);
      await isolated`insert into auth.sessions values(${leaving}),(${staying})`;
      const kept = await everything(staying, isolated),
        whole = await everything(leaving, isolated);
      await migrator.unsafe(migration);
      expect(await everything(leaving, isolated)).toEqual(whole);
      expect(await memberships()).toEqual(grantsBefore);
      const owners =
        await isolated`select proname as name,proowner::regrole::text as owner,prosecdef as definer from pg_proc where proname in ('delete_account','erase_account_rows') order by 1`;
      expect(owners).toEqual([
        { name: "delete_account", owner: actor, definer: true },
        {
          name: "erase_account_rows",
          owner: "financial_data_reset",
          definer: true,
        },
      ]);

      await postgresAccountRepository(app).remove(leaving);
      expect(size(await everything(leaving, isolated))).toBe(0);
      expect(await signIns(leaving, isolated)).toBe(0);
      expect(await isolated`select user_id from auth.sessions`).toEqual([
        { user_id: staying },
      ]);
      expect(await everything(staying, isolated)).toEqual(kept);
    } finally {
      await app.end();
      await migrator.end();
      await isolated.end();
      await admin.unsafe(`drop database ${name}`);
      await admin.unsafe(`drop role ${actor}; drop role ${authOwner}`);
    }
  }, 30000);
});
