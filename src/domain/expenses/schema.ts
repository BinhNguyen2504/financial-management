import { expenseDateSchema as dateSchema } from "../shared/schema";
import { expenseMonthSchema as monthSchema } from "../shared/schema";
import { expenseMoneySchema as moneySchema } from "../shared/schema";
import { z } from "zod";
import { brandKeys, labelIconKeys } from "./label-visuals";
import { isJarEmoji } from "./emoji";

export const jarEmojiSchema = z
  .string()
  .max(32)
  .refine(isJarEmoji, "Chỉ nhập một emoji.");

const id = z.uuid();
const name = z.string().trim().min(1, "Cần nhập tên.").max(100);
const config = {
  name,
  description: z.string().trim().max(1000),
  method: name,
  group: z.string().trim().max(100),
  amount: moneySchema,
};
export const expenseActionSchema = z.discriminatedUnion("type", [
  z
    .object({
      type: z.literal("setJarEmoji"),
      jarId: id,
      month: monthSchema,
      emoji: jarEmojiSchema.nullable(),
    })
    .strict(),
  z.object({ type: z.literal("initialize"), start: monthSchema }).strict(),
  z
    .object({
      type: z.literal("createJar"),
      id,
      kind: z.enum(["monthly", "accumulation"]),
      start: monthSchema,
      opening: moneySchema,
      emoji: jarEmojiSchema.nullable().optional(),
      /**
       * Saves `method` as a new classification together with the jar, so a first
       * jar needs no separate step. Ignored when that method already exists.
       */
      newMethodId: id.optional(),
      ...config,
    })
    .strict(),
  z
    .object({
      type: z.literal("configureJar"),
      jarId: id,
      month: monthSchema,
      /** Omitted keeps the current icon; null returns to the automatic icon. */
      emoji: jarEmojiSchema.nullable().optional(),
      ...config,
    })
    .strict(),
  z
    .object({ type: z.literal("stopJar"), jarId: id, month: monthSchema })
    .strict(),
  z.object({ type: z.literal("deleteJar"), jarId: id }).strict(),
  z
    .object({
      type: z.literal("editMonth"),
      jarId: id,
      month: monthSchema,
      target: moneySchema.nullable(),
      funding: moneySchema.nullable(),
      extra: moneySchema,
      closing: moneySchema.nullable(),
    })
    .strict(),
  z
    .object({
      type: z.literal("setJarFunded"),
      jarId: id,
      month: monthSchema,
      funded: z.boolean(),
    })
    .strict(),
  z
    .object({
      /** "I just spent this": lowers a monthly jar's remaining balance. */
      type: z.literal("quickSpend"),
      jarId: id,
      month: monthSchema,
      amount: moneySchema.refine(
        (v) => BigInt(v) > 0n,
        "Số tiền phải lớn hơn 0.",
      ),
      note: z.string().trim().max(200).optional(),
    })
    .strict(),
  z
    .object({
      /** Takes back one "just spent" entry, named by its history version. */
      type: z.literal("undoQuickSpend"),
      entry: z.number().int().min(1),
    })
    .strict(),
  z
    .object({
      /** The monthly jars that hold regular bills; every other one is not. */
      type: z.literal("setFixedJars"),
      jarIds: z.array(id).max(1000),
    })
    .strict(),
  z
    .object({
      type: z.literal("upsertSpend"),
      id,
      jarId: id,
      date: dateSchema,
      amount: moneySchema.refine(
        (v) => BigInt(v) > 0n,
        "Số tiền phải lớn hơn 0.",
      ),
      note: z.string().trim().max(1000),
    })
    .strict(),
  z.object({ type: z.literal("deleteSpend"), id }).strict(),
  z
    .object({
      type: z.literal("upsertLabel"),
      id,
      kind: z.enum(["method", "group"]),
      name,
      brandKey: z.enum(brandKeys).nullable().optional(),
      iconKey: z.enum(labelIconKeys).nullable().optional(),
    })
    .strict(),
  z.object({ type: z.literal("deleteLabel"), id }).strict(),
  z
    .object({
      type: z.literal("closeYear"),
      year: z.number().int().min(2000).max(2099),
    })
    .strict(),
]);
export type ExpenseAction = z.infer<typeof expenseActionSchema>;
export const commandSchema = z
  .object({
    id: z.uuid(),
    expectedVersion: z.number().int().min(0),
    action: expenseActionSchema,
  })
  .strict();
export type ExpenseCommand = z.infer<typeof commandSchema>;

export { moneySchema };

export { monthSchema };

export { dateSchema };
