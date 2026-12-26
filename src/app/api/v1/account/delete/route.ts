import {
  confirmedByRecentCode,
  deletionOpenFor,
} from "@/domain/account/deletion";
import { ExpenseError } from "@/domain/expenses/engine";
import { authenticatedClaims, authenticatedUser } from "@/server/auth";
import { accountRepository } from "@/server/database";
import {
  financialFailure,
  financialHeaders,
  readCommandJSON,
} from "@/server/financial-api";
import { jsonResponse } from "@/server/json-response";
import { withFinancialTiming } from "@/server/performance";
import { sameOrigin } from "@/server/request-origin";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const body = z.strictObject({
  targetOwnerId: z.uuid(),
  confirmed: z.literal(true),
});

const failed = (error: unknown) =>
  financialFailure(error, {
    accepts: (value): value is ExpenseError => value instanceof ExpenseError,
    log: "account deletion failed",
    unavailable: "Chưa xác nhận được kết quả xóa tài khoản. Hãy kiểm tra lại.",
  });

/**
 * After a lost answer: is the account still there? A deletion that is still
 * running is waited for first, so "still there" cannot turn out wrong later.
 */
export async function GET(request: Request) {
  return withFinancialTiming(request, async () => {
    try {
      const user = await authenticatedUser(request);
      await accountRepository().settled(user.id);
      await authenticatedUser(request);
      return jsonResponse({ exists: true }, { headers: financialHeaders });
    } catch (error) {
      return failed(error);
    }
  });
}

/**
 * Deletes the signed-in person's account. No receipt is kept: once it worked the
 * account is gone, so a repeated request is answered with 401.
 */
export async function POST(request: Request) {
  return withFinancialTiming(request, async () => {
    try {
      const { user, claims } = await authenticatedClaims(request);
      if (!sameOrigin(request))
        throw new ExpenseError(
          "Yêu cầu không đúng nguồn ứng dụng.",
          403,
          "FORBIDDEN_ORIGIN",
        );
      if (!deletionOpenFor(process.env.ACCOUNT_DELETION, user.email))
        throw new ExpenseError(
          "Tự xóa tài khoản chưa được bật trên hệ thống này.",
          503,
          "ACCOUNT_DELETION_NOT_READY",
        );
      const { targetOwnerId } = body.parse(
        await readCommandJSON(request, ExpenseError),
      );
      if (targetOwnerId !== user.id)
        throw new ExpenseError(
          "Phiên đăng nhập đã thay đổi. Hãy tải lại trang.",
          409,
          "ACCOUNT_CHANGED",
        );
      if (!confirmedByRecentCode(claims.amr, Math.floor(Date.now() / 1000)))
        throw new ExpenseError(
          "Mã xác nhận đã quá 10 phút. Hãy gửi mã mới.",
          403,
          "CODE_REQUIRED",
        );
      await accountRepository().remove(user.id);
      return jsonResponse({ deleted: true }, { headers: financialHeaders });
    } catch (error) {
      return failed(error);
    }
  });
}
