import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { SendOtpResponse, TokenResponse, UserProfile } from '../../domain/auth/types';
import {
  fetchCurrentUser,
  logoutAuthSession,
  refreshAuthSession,
  sendOtpCode,
  verifyOtpCode,
} from '../../infra/http/HttpAuthAdapter';

const AUTH_STORAGE_KEY = 'naocaio_auth_v1';

interface StoredAuth {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

interface AuthContextValue {
  user: UserProfile | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  requestOtp: (email: string) => Promise<SendOtpResponse>;
  confirmOtp: (email: string, code: string) => Promise<UserProfile>;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredAuth(): StoredAuth | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredAuth) : null;
  } catch {
    return null;
  }
}

function writeStoredAuth(data: StoredAuth | null): void {
  try {
    if (data) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<StoredAuth | null>(() => readStoredAuth());

  useEffect(() => {
    if (!auth) return;
    let cancelled = false;

    fetchCurrentUser(auth.accessToken)
      .then((profile) => {
        if (cancelled) return;
        const next = { ...auth, user: profile };
        setAuth(next);
        writeStoredAuth(next);
      })
      .catch(async () => {
        try {
          const rotated = await refreshAuthSession(auth.refreshToken);
          if (cancelled) return;
          setAuth(rotated);
          writeStoredAuth(rotated);
        } catch {
          if (cancelled) return;
          setAuth(null);
          writeStoredAuth(null);
        }
      });

    return () => {
      cancelled = true;
    };
    // Run once on mount to validate persisted token
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function applyTokens(tokens: TokenResponse): UserProfile {
    const next: StoredAuth = {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: tokens.user,
    };
    setAuth(next);
    writeStoredAuth(next);
    return tokens.user;
  }

  async function requestOtp(email: string): Promise<SendOtpResponse> {
    const response = await sendOtpCode(email);
    if (response.directLogin && response.tokens) {
      applyTokens(response.tokens);
    }
    return response;
  }

  async function confirmOtp(email: string, code: string): Promise<UserProfile> {
    const tokens = await verifyOtpCode(email, code);
    return applyTokens(tokens);
  }

  async function refreshProfile(): Promise<void> {
    if (!auth) return;
    const profile = await fetchCurrentUser(auth.accessToken);
    const next = { ...auth, user: profile };
    setAuth(next);
    writeStoredAuth(next);
  }

  async function logout(): Promise<void> {
    if (auth?.refreshToken) {
      await logoutAuthSession(auth.refreshToken);
    }
    setAuth(null);
    writeStoredAuth(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user: auth?.user ?? null,
        accessToken: auth?.accessToken ?? null,
        isAuthenticated: Boolean(auth?.accessToken),
        requestOtp,
        confirmOtp,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth precisa ser usado dentro de AuthProvider.');
  }
  return ctx;
}
