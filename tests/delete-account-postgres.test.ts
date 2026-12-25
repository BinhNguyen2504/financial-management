import { afterAll, beforeAll, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import postgres from "postgres";
import {
  buildReviewData,
  buildReviewSQL,
} from "../scripts/lib/review-data.mjs";
import {
  addSavingsReviewData,
  buildSavingsReviewSQL,
} from "../scripts/lib/savings-review-data.mjs";

const admin = postgres(process.env.TEST_DATABASE_ADMIN_URL!, {
  max: 1,
  onnotice: () => {},
});
const script = readFileSync("docs/operations/delete-account.sql", "utf8");
const filled = (id: string, email: string) =>
  script
    .replace(":= 'USER_UID'", `:= '${id}'`)
    .replace(":= 'USER_EMAIL'", `:= '${email}'`);

beforeAll(async () => {
  await admin`alter table auth.users add column if not exists email text`;
});
afterAll(() => admin.end());

async function account() {
  const id = randomUUID(),
    email = `${id}@example.test`;
  await admin`insert into auth.users(id,email) values(${id},${email})`;
  const base = buildReviewData({ ownerId: id, today: "2026-10-29" });
  const data = addSavingsReviewData(base, { today: "2026-10-29" });
  await admin.unsafe(buildReviewSQL(data).seed);
  await admin.unsafe(buildSavingsReviewSQL(data).seed);
  // What "Làm trống dữ liệu tài chính" leaves behind.
  await admin`insert into data_imports(owner_id,id,fingerprint,result) values(${id},${randomUUID()},'f','{}')`;
  await admin`insert into data_resets(owner_id,id,generation,fingerprint) values(${id},${randomUUID()},0,'f')`;
  await admin`insert into data_generations(owner_id,generation) values(${id},1)`;
  await admin`insert into overview_layouts(owner_id,layout,revision) values(${id},'{}',1)`;
  return { id, email };
}
async function rowsOf(id: string) {
  const tables =
    await admin`select table_name as name from information_schema.columns
      where table_schema='public' and column_name='owner_id'`;
  let total = 0;
  for (const { name } of tables) {
    const [{ n }] =
      await admin`select count(*)::int as n from ${admin(name)} where owner_id=${id}`;
    total += n;
  }
  return total;
}
const disabledTriggers = async () =>
  (
    await admin`select count(*)::int as n from pg_trigger where tgenabled='D'`
  )[0].n;

it("removes one account completely, so its sign-in can be deleted, and no other", async () => {
  const leaving = await account(),
    staying = await account();
  const kept = await rowsOf(staying.id);
  // The reason this script exists.
  await expect(
    admin`delete from auth.users where id=${leaving.id}`,
  ).rejects.toThrow(/foreign key|append only/);

  await admin.unsafe(filled(leaving.id, leaving.email.toUpperCase()));

  expect(await rowsOf(leaving.id)).toBe(0);
  await admin`delete from auth.users where id=${leaving.id}`;
  expect(await rowsOf(staying.id)).toBe(kept);
  expect(kept).toBeGreaterThan(100);
  expect(await disabledTriggers()).toBe(0);
  await expect(
    admin`delete from expense_audit where owner_id=${staying.id}`,
  ).rejects.toThrow(/append only/);
});

it("deletes nothing when unfilled, mismatched or unaware of a table", async () => {
  const one = await account(),
    other = await account();
  const before = await rowsOf(one.id);
  await expect(admin.unsafe(script)).rejects.toThrow(/Fill in/);
  await expect(admin.unsafe(filled(one.id, other.email))).rejects.toThrow(
    /No user has this UID/,
  );
  await admin.unsafe("begin");
  await admin`create table public.later_module(owner_id uuid)`;
  await expect(admin.unsafe(filled(one.id, one.email))).rejects.toThrow(
    /missing from this script: later_module/,
  );
  await admin.unsafe("rollback");
  expect(await rowsOf(one.id)).toBe(before);
  expect(await disabledTriggers()).toBe(0);
});

it("refuses a role that row security would blind", async () => {
  const one = await account();
  await admin.unsafe("begin; set local role authenticated");
  await expect(admin.unsafe(filled(one.id, one.email))).rejects.toThrow(
    /postgres role/,
  );
  await admin.unsafe("rollback");
});
