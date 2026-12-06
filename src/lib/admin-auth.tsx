import type { SupabaseClient } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ROLES, type Role } from "./admin-config";

/** The signed-in staff member's connection; every query is limited by their role in the database. */
export const db = supabase as unknown as SupabaseClient;

export interface AdminSession { loading: boolean; userId: string | null; email: string | null; roles: Role[] }
const AdminContext = createContext<AdminSession>({ loading: true, userId: null, email: null, roles: [] });
export const AdminProvider = AdminContext.Provider;
export const useAdmin = () => useContext(AdminContext);

const isRole = (v: unknown): v is Role => ROLES.some((r) => r === v);

export function useAdminSession(): AdminSession {
  const [state, setState] = useState<AdminSession>({ loading: true, userId: null, email: null, roles: [] });
  useEffect(() => {
    let alive = true;
    const load = async (userId: string | null, email: string | null) => {
      if (!userId) {
        if (alive) setState({ loading: false, userId: null, email: null, roles: [] });
        return;
      }
      const { data } = await db.from("user_roles").select("role").eq("user_id", userId);
      const roles = (data ?? []).map((r) => r["role"] as unknown).filter(isRole);
      if (alive) setState({ loading: false, userId, email, roles });
    };
    void supabase.auth.getSession().then(({ data }) => load(data.session?.user.id ?? null, data.session?.user.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // Deferred: the auth library must not be called again from inside its own callback.
      setTimeout(() => void load(session?.user.id ?? null, session?.user.email ?? null), 0);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);
  return state;
}
