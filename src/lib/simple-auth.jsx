/**
 * simple-auth.jsx
 * مصادقة بسيطة بديلاً عن Base44 AuthContext.
 * يستخدم localStorage لحفظ جلسة المستخدم.
 */

import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useMemo } from "react";
import { simpleAuth } from "./simple-storage";

export const simpleAuthQuery = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async () => {
    const user = await simpleAuth.me();
    return { user: user || null, error: null };
  },
  staleTime: Infinity,
  retry: false,
});

const SimpleAuthContext = createContext(null);

export function SimpleAuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data, error, isPending } = useQuery(simpleAuthQuery);

  const value = useMemo(
    () => ({
      user: data?.user ?? null,
      isAuthenticated: !!data?.user,
      isLoadingAuth: isPending,
      authError: data?.error ?? (error ? { type: "unknown", message: error.message ?? "فشل في تحميل الجلسة" } : null),
      refresh: () => queryClient.fetchQuery({ ...simpleAuthQuery, staleTime: 0 }),
      logout: async () => {
        queryClient.setQueryData(simpleAuthQuery.queryKey, { user: null, error: null });
        await simpleAuth.logout();
      },
      navigateToLogin: () => {
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      },
    }),
    [data, error, isPending, queryClient],
  );

  return <SimpleAuthContext.Provider value={value}>{children}</SimpleAuthContext.Provider>;
}

export function useSimpleAuth() {
  const ctx = useContext(SimpleAuthContext);
  if (!ctx) throw new Error("useSimpleAuth must be used within <SimpleAuthProvider>");
  return ctx;
}

export default {
  user: null,
  isAuthenticated: false,
};
