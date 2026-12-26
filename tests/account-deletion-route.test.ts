import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getUser, getSession, remove, settled } = vi.hoisted(() => ({
  settled: vi.fn(),
  getUser: vi.fn(),
  getSession: vi.fn(),
  remove: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ getAll: () => [] }),
}));
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({ auth: { getUser, getSession } }),
}));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({ auth: { getUser } }),
}));
vi.mock("@/server/database", () => ({
  accountRepository: () => ({ remove, settled }),
}));
import { GET, POST } from "@/app/api/v1/account/delete/route";

const id = "11111111-1111-4111-8111-111111111111",
  other = "22222222-2222-4222-8222-222222222222",
  email = "person@example.test",
  origin = "https://app.example.test";
const token = (claims: object) =>
  `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`;
const seconds = () => Math.floor(Date.now() / 1000);
function signedIn(age: number | null = 5, sub = id) {
  const access_token = token({
    sub,
    ...(age === null
      ? { amr: ["otp"] }
      : { amr: [{ method: "otp", timestamp: seconds() - age }] }),
  });
  getSession.mockResolvedValue({ data: { session: { access_token } } });
  getUser.mockResolvedValue({ data: { user: { id, email } }, error: null });
  return access_token;
}
async function send(
  body: unknown = { targetOwnerId: id, confirmed: true },
  headers: Record<string, string> = { origin },
) {
  const response = await POST(
    new Request(`${origin}/api/v1/account/delete`, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    }),
  );
  return { status: response.status, body: await response.json() };
}
beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://auth.example.test");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
  vi.stubEnv("APP_ORIGIN", origin);
  vi.stubEnv("ACCOUNT_DELETION", "all");
  remove.mockResolvedValue(undefined);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe("POST /api/v1/account/delete", () => {
  it("deletes the verified person, and checks the very token it read", async () => {
    const access = signedIn();
    expect(await send()).toEqual({ status: 200, body: { deleted: true } });
    expect(getUser).toHaveBeenCalledWith(access);
    expect(remove.mock.calls).toEqual([[id]]);
  });
  it("deletes nothing while the feature is off or open for others only", async () => {
    signedIn();
    for (const setting of ["", "someone@example.test"]) {
      vi.stubEnv("ACCOUNT_DELETION", setting);
      expect(await send()).toMatchObject({
        status: 503,
        body: { code: "ACCOUNT_DELETION_NOT_READY" },
      });
    }
    expect(remove).not.toHaveBeenCalled();
    vi.stubEnv("ACCOUNT_DELETION", `x@example.test, ${email}`);
    expect((await send()).status).toBe(200);
  });
  it("refuses another site, another account and a missing confirmation", async () => {
    signedIn();
    expect((await send(undefined, {})).status).toBe(403);
    expect(
      (await send(undefined, { origin: "https://evil.example.test" })).status,
    ).toBe(403);
    expect(await send({ targetOwnerId: other, confirmed: true })).toMatchObject(
      { status: 409, body: { code: "ACCOUNT_CHANGED" } },
    );
    for (const body of [
      {},
      { targetOwnerId: id },
      { targetOwnerId: id, confirmed: false },
      { targetOwnerId: id, confirmed: true, owner: other },
    ])
      expect((await send(body)).status, JSON.stringify(body)).toBe(422);
    expect(remove).not.toHaveBeenCalled();
  });
  it("asks for a new code when it is old, undated or from another token", async () => {
    for (const [age, sub] of [
      [601, id],
      [null, id],
      [5, other],
    ] as const) {
      signedIn(age, sub);
      expect(await send()).toMatchObject({
        status: 403,
        body: { code: "CODE_REQUIRED" },
      });
    }
    expect(remove).not.toHaveBeenCalled();
  });
  it("answers 401 once the account is gone, and 503 when sign-in is down", async () => {
    signedIn();
    getUser.mockResolvedValue({
      data: { user: null },
      error: { name: "AuthApiError", status: 403, code: "user_not_found" },
    });
    expect((await send()).status).toBe(401);
    getSession.mockResolvedValue({ data: { session: null } });
    expect((await send()).status).toBe(401);
    signedIn();
    getUser.mockResolvedValue({
      data: { user: null },
      error: { name: "AuthRetryableFetchError", status: 0 },
    });
    expect((await send()).status).toBe(503);
    expect(remove).not.toHaveBeenCalled();
  });
  it("never claims success or logs who it was when the database fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    signedIn();
    remove.mockRejectedValue(new Error(`failed for ${email} ${id}`));
    const result = await send();
    expect(result.status).toBe(503);
    expect(result.body).not.toHaveProperty("deleted");
    expect(JSON.stringify(log.mock.calls)).not.toMatch(
      new RegExp(`${email}|${id}`),
    );
    log.mockRestore();
  });
});

describe("GET /api/v1/account/delete", () => {
  const ask = async () =>
    (await GET(new Request(`${origin}/api/v1/account/delete`))).status;
  const gone = {
    data: { user: null },
    error: { name: "AuthApiError", status: 403, code: "user_not_found" },
  };
  it("looks again after the running deletion, so it never says too early that the account is left", async () => {
    signedIn();
    settled.mockResolvedValue(undefined);
    expect(await ask()).toBe(200);
    settled.mockImplementation(async () => getUser.mockResolvedValue(gone));
    expect(await ask()).toBe(401);
  });
  it("claims nothing when it cannot wait for the answer", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    signedIn();
    settled.mockRejectedValue(new Error("lock timeout"));
    expect(await ask()).toBe(503);
    expect(remove).not.toHaveBeenCalled();
    log.mockRestore();
  });
});
