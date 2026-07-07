import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import type { FamilyMember } from "./types";

interface AuthContextValue {
  member: FamilyMember | null;
  loading: boolean;
  login: (memberId: string, pin: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const STORAGE_KEY = "recompensas-hogar:session";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [member, setMember] = useState<FamilyMember | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setMember(JSON.parse(raw));
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setLoading(false);
  }, []);

  async function login(memberId: string, pin: string) {
    const { data, error } = await supabase.rpc("login_member", {
      p_member_id: memberId,
      p_pin: pin
    });

    if (error) {
      return { ok: false, error: "No se pudo conectar. Intenta de nuevo." };
    }
    if (!data || data.length === 0) {
      return { ok: false, error: "PIN incorrecto." };
    }

    const row = data[0] as FamilyMember;
    setMember(row);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(row));
    return { ok: true };
  }

  function logout() {
    setMember(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AuthContext.Provider value={{ member, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
