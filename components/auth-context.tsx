"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LoadingSkeleton } from "@/components/app-components";
import type { AuthUser, UserRole } from "@/types/auth";

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, remember: boolean) => Promise<AuthUser | null>;
  logout: () => void;
};

const SESSION_KEY = "tsan_mock_session";
const MOCK_PASSWORD = "123456";
const MOCK_USERS: AuthUser[] = [
  { id: "admin-1", name: "Nguyễn Minh Anh", email: "admin@tsan.vn", role: "ADMIN", store: "Cơ sở Quận 1" },
  { id: "manager-1", name: "Trần Thu Hà", email: "manager@tsan.vn", role: "MANAGER", store: "Cơ sở Quận 1" },
  { id: "cashier-1", name: "Lê Minh Khoa", email: "cashier@tsan.vn", role: "CASHIER", store: "Cơ sở Quận 1" },
  { id: "barista-1", name: "Phạm Ngọc Mai", email: "barista@tsan.vn", role: "BARISTA", store: "Cơ sở Quận 1" },
];
const USER_ROLES: UserRole[] = ["ADMIN", "MANAGER", "CASHIER", "BARISTA"];

const AuthContext = React.createContext<AuthContextValue | null>(null);

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AuthUser>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.email === "string" &&
    typeof candidate.store === "string" &&
    USER_ROLES.includes(candidate.role as UserRole)
  );
}

function readStoredUser(storage: Storage): AuthUser | null {
  try {
    const stored = storage.getItem(SESSION_KEY);
    if (!stored) return null;
    const parsed: unknown = JSON.parse(stored);
    return isAuthUser(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function restoreSession(): AuthUser | null {
  return readStoredUser(window.localStorage) ?? readStoredUser(window.sessionStorage);
}

function clearSession() {
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
}

const isManagementRole = (role: UserRole) => role === "ADMIN" || role === "MANAGER";

export const getHomeRoute = (user: AuthUser) => (isManagementRole(user.role) ? "/dashboard" : "/pos");

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    setUser(restoreSession());
    setIsLoading(false);
  }, []);

  const login = React.useCallback(async (email: string, password: string, remember: boolean) => {
    const match = MOCK_USERS.find(
      (candidate) => candidate.email === email.trim().toLowerCase() && password === MOCK_PASSWORD,
    );
    if (!match) return null;
    clearSession();
    const storage = remember ? window.localStorage : window.sessionStorage;
    storage.setItem(SESSION_KEY, JSON.stringify(match));
    setUser(match);
    return match;
  }, []);

  const logout = React.useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: user !== null, isLoading, login, logout }),
    [user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

function LoadingState() {
  return (
    <div className="min-h-screen p-6">
      <LoadingSkeleton />
    </div>
  );
}

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace("/login");
  }, [isAuthenticated, isLoading, router]);
  if (isLoading || !isAuthenticated) return <LoadingState />;
  return <>{children}</>;
}

export function ManagementRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const redirectTo = !user ? "/login" : isManagementRole(user.role) ? null : "/pos";
  React.useEffect(() => {
    if (!isLoading && redirectTo) router.replace(redirectTo);
  }, [isLoading, redirectTo, router]);
  if (isLoading || !user || redirectTo) return <LoadingState />;
  return <>{children}</>;
}

export function AuthRedirect() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  React.useEffect(() => {
    if (!isLoading && user) router.replace(getHomeRoute(user));
  }, [isLoading, router, user]);
  if (isLoading || user) return <LoadingState />;
  return null;
}
