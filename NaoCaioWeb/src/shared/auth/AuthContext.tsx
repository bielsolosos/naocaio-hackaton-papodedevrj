import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { PasswordResetRequestResponse, TokenResponse, UserProfile } from '../../domain/auth/types';
import {
  fetchCurrentUser,
  logoutAuthSession,
  refreshAuthSession,
  loginAccount,
  registerAccount,
  requestPasswordReset,
  resetPassword,
  updateCurrentUserProfile,
  changeCurrentPassword,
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
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (email: string, password: string, displayName: string) => Promise<UserProfile>;
  forgotPassword: (email: string) => Promise<PasswordResetRequestResponse>;
  resetPassword: (email: string, code: string, password: string) => Promise<void>;
  updateProfile: (displayName: string) => Promise<UserProfile>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<UserProfile>;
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

  async function login(email: string, password: string): Promise<UserProfile> {
    return applyTokens(await loginAccount(email, password));
  }

  async function register(email: string, password: string, displayName: string): Promise<UserProfile> {
    return applyTokens(await registerAccount(email, password, displayName));
  }

  async function refreshProfile(): Promise<void> {
    if (!auth) return;
    const profile = await fetchCurrentUser(auth.accessToken);
    const next = { ...auth, user: profile };
    setAuth(next);
    writeStoredAuth(next);
  }

  async function updateProfile(displayName: string): Promise<UserProfile> {
    if (!auth) throw new Error('Entre na sua conta para atualizar o perfil.');
    const user = await updateCurrentUserProfile(auth.accessToken, displayName);
    const next = { ...auth, user };
    setAuth(next);
    writeStoredAuth(next);
    return user;
  }

  async function changePassword(currentPassword: string, newPassword: string): Promise<UserProfile> {
    if (!auth) throw new Error('Entre na sua conta para trocar a senha.');
    const tokens = await changeCurrentPassword(auth.accessToken, currentPassword, newPassword);
    return applyTokens(tokens);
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
        login,
        register,
        forgotPassword: requestPasswordReset,
        resetPassword,
        updateProfile,
        changePassword,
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
