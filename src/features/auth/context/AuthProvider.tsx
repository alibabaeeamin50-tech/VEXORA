
import {
  createContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type {
  Session,
  User,
} from "@supabase/supabase-js";

import {
  getSupabaseClient,
  isSupabaseConfigured,
} from "../../../lib/supabase";

type AuthResult = {
  error: string | null;
  needsEmailConfirmation?: boolean;
};

type AuthContextValue = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  configured: boolean;
  isAdmin: boolean;

  signIn: (
    email: string,
    password: string,
  ) => Promise<AuthResult>;

  signUp: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<AuthResult>;

  signOut: () => Promise<AuthResult>;

  resetPassword: (
    email: string,
  ) => Promise<AuthResult>;

  updatePassword: (
    password: string,
  ) => Promise<AuthResult>;
};

export const AuthContext =
  createContext<AuthContextValue | null>(null);

type Props = {
  children: ReactNode;
};

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "عملیات ناموفق بود. دوباره تلاش کنید.";
}

export default function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] =
    useState<Session | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    const supabase = getSupabaseClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);
      },
    );

    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error("Session error:", error);
      }

      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function signIn(
    email: string,
    password: string,
  ): Promise<AuthResult> {
    try {
      const { error } =
        await getSupabaseClient().auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      return { error: error?.message ?? null };
    } catch (error) {
      return { error: errorMessage(error) };
    }
  }

  async function signUp(
    email: string,
    password: string,
    fullName: string,
  ): Promise<AuthResult> {
    try {
      const { data, error } =
        await getSupabaseClient().auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo:
              `${window.location.origin}/auth/callback`,
            data: {
              full_name: fullName.trim(),
            },
          },
        });

      if (error) {
        return { error: error.message };
      }

      return {
        error: null,
        needsEmailConfirmation: !data.session,
      };
    } catch (error) {
      return { error: errorMessage(error) };
    }
  }

  async function signOut(): Promise<AuthResult> {
    try {
      const { error } =
        await getSupabaseClient().auth.signOut();

      return { error: error?.message ?? null };
    } catch (error) {
      return { error: errorMessage(error) };
    }
  }

  async function resetPassword(
    email: string,
  ): Promise<AuthResult> {
    try {
      const { error } =
        await getSupabaseClient().auth
          .resetPasswordForEmail(email.trim(), {
            redirectTo:
              `${window.location.origin}/reset-password`,
          });

      return { error: error?.message ?? null };
    } catch (error) {
      return { error: errorMessage(error) };
    }
  }

  async function updatePassword(
    password: string,
  ): Promise<AuthResult> {
    try {
      const { error } =
        await getSupabaseClient().auth.updateUser({
          password,
        });

      return { error: error?.message ?? null };
    } catch (error) {
      return { error: errorMessage(error) };
    }
  }

  const value: AuthContextValue = {
    user,
    session,
    loading,
    configured: isSupabaseConfigured,

    isAdmin:
      user?.app_metadata?.role === "admin",

    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
