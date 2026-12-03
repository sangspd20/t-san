export type UserRole = "ADMIN" | "MANAGER" | "CASHIER" | "BARISTA";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  store: string;
};

export const roleLabels: Record<UserRole, string> = {
  ADMIN: "Quản trị viên",
  MANAGER: "Quản lý",
  CASHIER: "Thu ngân",
  BARISTA: "Pha chế",
};
