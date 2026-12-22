"use client";
import { useI18n } from "@/i18n/provider";

import { browserAuth } from "@/lib/supabase/browser";
import { onSignOutElsewhere, recoverSession } from "@/lib/session-recovery";
import type { User } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);
const UserContext = createContext<{
  user: User | null;
  loading: boolean;
  error: string;
  configured: boolean;
  signingOut: boolean;
  setSigningOut: (value: boolean) => void;
  reload: () => Promise<void>;
  update: (user: User) => void;
}>({
  user: null,
  loading: true,
  error: "",
  configured,
  signingOut: false,
  setSigningOut: () => {},
  reload: async () => {},
  update: () => {},
});

export function UserProvider({
  children,
  initialUser = null,
}: {
  children: ReactNode;
  initialUser?: User | null;
}) {
  const { t: tr } = useI18n("profile");

  const [user, setUser] = useState<User | null>(initialUser);
  const [loading, setLoading] = useState(configured && !initialUser);
  const [error, setError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const leaving = useRef(false);
  useEffect(() => {
    leaving.current = signingOut;
  }, [signingOut]);
  const current = useRef(user);
  useEffect(() => {
    current.current = user;
  }, [user]);
  // Signing out in another tab always ends this one; its form is not kept.
  useEffect(() => onSignOutElsewhere(() => setUser(null)), []);
  const reload = useCallback(async () => {
    if (!configured) return;
    setLoading(true);
    setError("");
    try {
      const result = await browserAuth().auth.getUser();
      if (result.error) {
        if (
          result.error.name === "AuthSessionMissingError" ||
          (result.error.name !== "AuthRetryableFetchError" &&
            [400, 401, 403].includes(result.error.status ?? 0))
        ) {
          setUser(null);
          return;
        }
        throw result.error;
      }
      setUser(result.data.user);
    } catch {
      setError(
        tr("Chưa tải được thông tin cá nhân. Kiểm tra kết nối và thử lại."),
      );
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Locale changes must not recreate the request controller or trigger a data reload.
  }, []);
  useEffect(() => {
    if (!configured) return;
    const {
      data: { subscription },
    } = browserAuth().auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        if (leaving.current) setUser(null);
        // An expired session keeps an open form until the person decides.
        else {
          const ended = current.current?.id;
          void recoverSession().then((recovered) => {
            // Someone else may have signed in from another tab meanwhile.
            if (!recovered)
              setUser((now) => (now && now.id !== ended ? now : null));
          });
        }
      } else if (event !== "INITIAL_SESSION" && session) setUser(session.user);
    });
    // The server already verified this user for the initial HTML. Repeating the
    // same lookup here would replace the account menu with a loading spinner.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Preserve server-seeded identity and the existing subscription lifecycle.
    if (!initialUser) void reload();
    return () => subscription.unsubscribe();
  }, [reload, initialUser]);
  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        error,
        configured,
        signingOut,
        setSigningOut,
        reload,
        update: setUser,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
