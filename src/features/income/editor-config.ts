import type { IncomeCategory, IncomeRow } from "@/domain/income/types";

export type EditorMode =
  | { type: "create"; name?: string }
  | { type: "configure" | "stop" | "deleteCategory"; category: IncomeCategory }
  | { type: "monthly" | "clear"; row: IncomeRow }
  | { type: "oneoff"; row?: IncomeRow }
  | { type: "deleteOneOff"; row: IncomeRow };
export const titles = {
  create: "Thêm nguồn thu đều đặn",
  configure: "Sửa nguồn thu",
  stop: "Ngừng nguồn thu",
  deleteCategory: "Xóa nguồn thu",
  monthly: "Nhập thu nhập tháng",
  clear: "Xóa số thu đã nhập",
  oneoff: "Khoản thu khác",
  deleteOneOff: "Xóa khoản thu khác",
};
