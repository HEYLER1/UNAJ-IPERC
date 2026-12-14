import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ROLE_PERMISSIONS, UNAJ_DEMO_USERS } from '../data/users';
import { AuthUser, RolePermissions, UserRole } from '../types/iperc';

const AUTH_STORAGE_KEY = '@unaj_iperc_auth_user_v1';

interface AuthContextValue {
  user: AuthUser | null;
  permissions: RolePermissions;
  authLoading: boolean;
  login: (correo: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginAsRole: (role: UserRole) => Promise<void>;
  loginAsUser: (userId: string) => Promise<void>;
  logout: () => Promise<void>;
  grantMatrixAccess: (matrixId: string) => Promise<void>;
  canAccessMatrix: (matrixId: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function restore() {
      try {
        const raw = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (mounted && raw) {
          const saved = JSON.parse(raw) as Pick<AuthUser, 'id' | 'assignedMatrixIds'>;
          const known = UNAJ_DEMO_USERS.find((entry) => entry.id === saved.id);
          if (known) setUser({ ...known, assignedMatrixIds: saved.assignedMatrixIds ?? known.assignedMatrixIds });
        }
      } catch (e) {
        console.warn('Error restoring auth session:', e);
      } finally {
        if (mounted) setAuthLoading(false);
      }
    }
    restore();
    return () => {
      mounted = false;
    };
  }, []);

  const persistUser = useCallback(async (next: AuthUser | null) => {
    setUser(next);
    try {
      if (next) {
        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ id: next.id, assignedMatrixIds: next.assignedMatrixIds }));
      } else {
        await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Error persisting auth session:', e);
    }
  }, []);

  const login = useCallback(
    async (correo: string, password: string) => {
      const normalized = correo.trim().toLowerCase();
      const found = UNAJ_DEMO_USERS.find(
        (u) => u.correo.toLowerCase() === normalized && u.password === password
      );
      if (!found) {
        return {
          ok: false,
          error: 'Credenciales incorrectas. Usa un correo @unaj.edu.pe válido o selecciona un rol de acceso rápido.',
        };
      }
      await persistUser(found);
      return { ok: true };
    },
    [persistUser]
  );

  const loginAsRole = useCallback(
    async (role: UserRole) => {
      const found = UNAJ_DEMO_USERS.find((u) => u.role === role);
      if (found) {
        await persistUser(found);
      }
    },
    [persistUser]
  );

  const loginAsUser = useCallback(
    async (userId: string) => {
      const found = UNAJ_DEMO_USERS.find((u) => u.id === userId);
      if (found) {
        await persistUser(found);
      }
    },
    [persistUser]
  );

  const logout = useCallback(async () => {
    await persistUser(null);
  }, [persistUser]);

  const grantMatrixAccess = useCallback(
    async (matrixId: string) => {
      if (!user || user.role !== 'evaluador') return;
      const current = user.assignedMatrixIds ?? [];
      if (current.includes(matrixId)) return;
      await persistUser({
        ...user,
        assignedMatrixIds: [matrixId, ...current],
      });
    },
    [user, persistUser]
  );

  const canAccessMatrix = useCallback(
    (matrixId: string) => {
      if (!user) return false;
      if (user.role === 'admin' || user.role === 'visor') return true;
      return (user.assignedMatrixIds ?? []).includes(matrixId);
    },
    [user]
  );

  const permissions = useMemo<RolePermissions>(() => {
    if (!user) return ROLE_PERMISSIONS.visor;
    return ROLE_PERMISSIONS[user.role];
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      permissions,
      authLoading,
      login,
      loginAsRole,
      loginAsUser,
      logout,
      grantMatrixAccess,
      canAccessMatrix,
    }),
    [user, permissions, authLoading, login, loginAsRole, loginAsUser, logout, grantMatrixAccess, canAccessMatrix]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
