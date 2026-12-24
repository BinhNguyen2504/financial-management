// Fixed, illustrative figures for the promo film. They match the public landing
// preview where both show the same thing. Never read or copy account data here.
import { randomUUID } from "node:crypto";

export const vietnamMonth = (offset = 0) => {
  const [year, month] = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
  })
    .format(new Date())
    .split("-")
    .map(Number);
  const date = new Date(Date.UTC(year, month - 1 + offset, 1));
  return date.toISOString().slice(0, 7);
};
export const current = vietnamMonth();
export const previous = vietnamMonth(-1);

export const jars = [
  {
    name: "Nhà ở",
    emoji: "🏡",
    kind: "monthly",
    amount: "4000000",
    essential: true,
    left: "1000000",
  },
  {
    name: "Ăn uống",
    emoji: "🍜",
    kind: "monthly",
    amount: "4000000",
    essential: true,
    left: "1900000",
  },
  {
    name: "Đi lại",
    emoji: "🛵",
    kind: "monthly",
    amount: "1000000",
    essential: true,
    left: "550000",
  },
  {
    name: "Mua sắm",
    emoji: "🛍️",
    kind: "monthly",
    amount: "1500000",
    essential: false,
    left: "200000",
  },
  {
    name: "Du lịch",
    emoji: "🏖️",
    kind: "accumulation",
    amount: "1500000",
    essential: false,
    left: null,
  },
].map((jar) => ({ ...jar, id: randomUUID() }));

/** Only the isolated local preview is ever written to. */
export function assertLocal(url) {
  if (new URL(url).hostname !== "127.0.0.1")
    throw new Error("Demo data is written to the isolated local preview only.");
}

export function api(page, origin) {
  assertLocal(origin);
  const read = async (module, query = "") => {
    const response = await page.request.get(
      `${origin}/api/v1/${module}${query}`,
    );
    if (!response.ok()) throw new Error(`${module}: ${await response.text()}`);
    return response.json();
  };
  const command = async (module, action) => {
    const view = await read(
      module,
      module === "income"
        ? `?year=${(action.month ?? action.start ?? current).slice(0, 4)}`
        : "",
    );
    const data = {
      id: randomUUID(),
      expectedVersion: view.book?.version ?? 0,
      action,
    };
    const headers = { origin };
    if (module === "goals") {
      data.expectedSources = view.sources.versions;
      headers["X-Data-Generation"] = String(view.dataGeneration ?? 0);
    }
    const response = await page.request.post(
      `${origin}/api/v1/${module}/commands`,
      { headers, data },
    );
    if (!response.ok())
      throw new Error(`${module} ${action.type}: ${await response.text()}`);
  };
  return { read, command };
}

/** Before scene 3: last month is finished, this month's jars wait for money. */
export async function seedStart({ command }) {
  const salary = randomUUID();
  await command("income", {
    type: "createCategory",
    id: salary,
    start: previous,
    name: "Lương",
    description: "",
    amount: "25000000",
  });
  await command("income", {
    type: "setMonthly",
    categoryId: salary,
    month: current,
    amount: "25000000",
    note: "",
  });
  for (const month of [previous, current])
    await command("income", {
      type: "upsertOneOff",
      id: randomUUID(),
      month,
      name: "Dự án cá nhân",
      description: "",
      amount: "3500000",
    });

  await command("expenses", { type: "initialize", start: previous });
  await command("expenses", {
    type: "upsertLabel",
    id: randomUUID(),
    kind: "method",
    name: "Ngân hàng",
  });
  for (const { id, name, emoji, kind, amount } of jars)
    await command("expenses", {
      type: "createJar",
      id,
      kind,
      start: previous,
      opening: "0",
      emoji,
      description: "",
      group: "",
      method: "Ngân hàng",
      name,
      amount,
    });
  for (const { id, kind } of jars) {
    await command("expenses", {
      type: "setJarFunded",
      jarId: id,
      month: previous,
      funded: true,
    });
    if (kind === "monthly")
      await command("expenses", {
        type: "editMonth",
        jarId: id,
        month: previous,
        target: null,
        funding: null,
        extra: "0",
        closing: "0",
      });
  }
}

/** After scene 4: part of the month has gone by, and money is set aside. */
export async function seedMonth({ read, command }) {
  for (const { id, left } of jars)
    if (left)
      await command("expenses", {
        type: "editMonth",
        jarId: id,
        month: current,
        target: null,
        funding: null,
        extra: "0",
        closing: left,
      });

  const at = new Date(Date.now() - 86_400_000).toISOString();
  const location = randomUUID();
  await command("funds", {
    type: "configure",
    id: randomUUID(),
    jarIds: jars.filter((jar) => jar.essential).map((jar) => jar.id),
    multipliers: { emergency: "6", rainy_day: "0", sinking: "0" },
    priority: ["emergency", "rainy_day", "sinking"],
    applyLiving: true,
    expectedExpenseVersion: (await read("expenses")).book.version,
    sourceMonth: current,
  });
  await command("funds", {
    type: "saveLocation",
    id: location,
    name: "Tài khoản tiết kiệm",
    active: true,
  });
  await command("funds", {
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      kind: "opening",
      fundId: "emergency",
      locationId: location,
      amount: "27000000",
      occurredAt: at,
      note: "",
    },
  });

  const goal = randomUUID();
  await command("goals", {
    type: "saveGoal",
    goal: {
      id: goal,
      name: "Mua xe",
      note: "",
      purpose: "spending",
      mode: "ledger",
      basis: "capital",
      target: "100000000",
      deadline: `${vietnamMonth(11)}-01`,
      monthly: "5000000",
      links: [],
    },
  });
  await command("goals", {
    type: "postTransaction",
    transaction: {
      id: randomUUID(),
      goalId: goal,
      kind: "opening",
      toGoalId: null,
      amount: "40000000",
      occurredAt: at,
      note: "",
    },
  });
}
