import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { evaluateRisk } from '../constants/rm050';
import { DEFAULT_PROFILE, SEED_MATRICES } from '../data/seedMatrices';
import { EvaluatorProfile, IpercMatrix, IpercRow, RiskLevel } from '../types/iperc';
import { mergeStoredMatrices } from '../utils/storageMigration';
import { useAuth } from './AuthContext';

const STORAGE_KEYS = {
  MATRICES: '@unaj_iperc_matrices_v1',
  PROFILE: '@unaj_iperc_profile_v1',
  ONBOARDED: '@unaj_iperc_onboarded_v1',
  DELETED_SEEDS: '@unaj_iperc_deleted_seeds_v1',
};

interface IpercStats {
  totalMatrices: number;
  totalRows: number;
  criticalCount: number; // Importante + Intolerable (Actual)
  moderateCount: number;
  tolerableOrTrivialCount: number;
  residualReducedCount: number;
  pendingReviewCount: number;
}

interface IpercContextValue {
  matrices: IpercMatrix[];
  profile: EvaluatorProfile;
  loading: boolean;
  hasSeenWelcome: boolean;
  stats: IpercStats;
  markWelcomeSeen: () => Promise<void>;
  createMatrix: (matrix: Omit<IpercMatrix, 'id' | 'updatedAt'>) => Promise<IpercMatrix>;
  updateMatrix: (id: string, patch: Partial<IpercMatrix>) => Promise<void>;
  deleteMatrix: (id: string) => Promise<void>;
  addRow: (matrixId: string, row: Omit<IpercRow, 'id'>) => Promise<IpercRow>;
  updateRow: (matrixId: string, rowId: string, patch: Partial<IpercRow>) => Promise<void>;
  deleteRow: (matrixId: string, rowId: string) => Promise<void>;
  updateProfile: (patch: Partial<EvaluatorProfile>) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const IpercContext = createContext<IpercContextValue | null>(null);

function generateId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function IpercProvider({ children }: { children: React.ReactNode }) {
  const { permissions, canAccessMatrix } = useAuth();
  const [matrices, setMatrices] = useState<IpercMatrix[]>(SEED_MATRICES);
  const [profile, setProfile] = useState<EvaluatorProfile>(DEFAULT_PROFILE);
  const [hasSeenWelcome, setHasSeenWelcome] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [storedMatrices, storedProfile, storedOnboarded, storedDeletedSeeds] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.MATRICES),
          AsyncStorage.getItem(STORAGE_KEYS.PROFILE),
          AsyncStorage.getItem(STORAGE_KEYS.ONBOARDED),
          AsyncStorage.getItem(STORAGE_KEYS.DELETED_SEEDS),
        ]);
        if (!mounted) return;
        if (storedMatrices) {
          const parsed: IpercMatrix[] = JSON.parse(storedMatrices);
          const deletedSeeds: string[] = storedDeletedSeeds ? JSON.parse(storedDeletedSeeds) : [];
          const merged = mergeStoredMatrices(parsed, deletedSeeds);
          setMatrices(merged);
          if (JSON.stringify(merged) !== JSON.stringify(parsed)) {
            await AsyncStorage.setItem(STORAGE_KEYS.MATRICES, JSON.stringify(merged));
          }
        } else {
          await AsyncStorage.setItem(STORAGE_KEYS.MATRICES, JSON.stringify(SEED_MATRICES));
        }
        if (storedProfile) {
          setProfile(JSON.parse(storedProfile));
        }
        if (storedOnboarded === 'true') {
          setHasSeenWelcome(true);
        }
      } catch (e) {
        console.warn('Error loading IPERC storage:', e);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const persistMatrices = useCallback(async (next: IpercMatrix[]) => {
    setMatrices(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.MATRICES, JSON.stringify(next));
    } catch (e) {
      console.warn('Error persisting matrices:', e);
    }
  }, []);

  const markWelcomeSeen = useCallback(async () => {
    setHasSeenWelcome(true);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDED, 'true');
    } catch {}
  }, []);

  const createMatrix = useCallback(
    async (matrix: Omit<IpercMatrix, 'id' | 'updatedAt'>) => {
      if (!permissions.canCreateArea) throw new Error('Sin permiso para crear matrices');
      const created: IpercMatrix = {
        ...matrix,
        id: generateId('mat'),
        updatedAt: new Date().toISOString(),
      };
      await persistMatrices([created, ...matrices]);
      return created;
    },
    [matrices, persistMatrices, permissions.canCreateArea]
  );

  const updateMatrix = useCallback(
    async (id: string, patch: Partial<IpercMatrix>) => {
      if (!canAccessMatrix(id)) throw new Error('Sin acceso a esta matriz');
      if (patch.estado === 'Aprobada' && !permissions.canApproveMatrix) throw new Error('Sin permiso para aprobar');
      if (patch.estado === 'En revisión' && !permissions.canSubmitReview) throw new Error('Sin permiso para enviar a revisión');
      if (patch.estado === 'Borrador' && !permissions.canApproveMatrix) throw new Error('Sin permiso para reabrir');
      const next = matrices.map((m) =>
        m.id === id ? { ...m, ...patch, updatedAt: new Date().toISOString() } : m
      );
      await persistMatrices(next);
    },
    [matrices, persistMatrices, canAccessMatrix, permissions]
  );

  const deleteMatrix = useCallback(
    async (id: string) => {
      if (!permissions.canDeleteArea || !canAccessMatrix(id)) throw new Error('Sin permiso para eliminar esta matriz');
      if (SEED_MATRICES.some((m) => m.id === id)) {
        const deleted = JSON.parse((await AsyncStorage.getItem(STORAGE_KEYS.DELETED_SEEDS)) ?? '[]') as string[];
        if (!deleted.includes(id)) await AsyncStorage.setItem(STORAGE_KEYS.DELETED_SEEDS, JSON.stringify([...deleted, id]));
      }
      const next = matrices.filter((m) => m.id !== id);
      await persistMatrices(next);
    },
    [matrices, persistMatrices, canAccessMatrix, permissions.canDeleteArea]
  );

  const addRow = useCallback(
    async (matrixId: string, row: Omit<IpercRow, 'id'>) => {
      if (!permissions.canEditRows || !canAccessMatrix(matrixId)) throw new Error('Sin permiso para editar esta matriz');
      const newRow: IpercRow = { ...row, id: generateId('row') };
      const next = matrices.map((m) =>
        m.id === matrixId
          ? { ...m, rows: [...m.rows, newRow], estado: 'Borrador' as const, aprobadoPor: undefined, fechaAprobacion: undefined, updatedAt: new Date().toISOString() }
          : m
      );
      await persistMatrices(next);
      return newRow;
    },
    [matrices, persistMatrices, canAccessMatrix, permissions.canEditRows]
  );

  const updateRow = useCallback(
    async (matrixId: string, rowId: string, patch: Partial<IpercRow>) => {
      if (!permissions.canEditRows || !canAccessMatrix(matrixId)) throw new Error('Sin permiso para editar esta matriz');
      const next = matrices.map((m) =>
        m.id === matrixId
          ? {
              ...m,
              rows: m.rows.map((r) => (r.id === rowId ? { ...r, ...patch } : r)),
              estado: 'Borrador' as const,
              aprobadoPor: undefined,
              fechaAprobacion: undefined,
              updatedAt: new Date().toISOString(),
            }
          : m
      );
      await persistMatrices(next);
    },
    [matrices, persistMatrices, canAccessMatrix, permissions.canEditRows]
  );

  const deleteRow = useCallback(
    async (matrixId: string, rowId: string) => {
      if (!permissions.canEditRows || !canAccessMatrix(matrixId)) throw new Error('Sin permiso para editar esta matriz');
      const next = matrices.map((m) =>
        m.id === matrixId
          ? {
              ...m,
              rows: m.rows.filter((r) => r.id !== rowId),
              estado: 'Borrador' as const,
              aprobadoPor: undefined,
              fechaAprobacion: undefined,
              updatedAt: new Date().toISOString(),
            }
          : m
      );
      await persistMatrices(next);
    },
    [matrices, persistMatrices, canAccessMatrix, permissions.canEditRows]
  );

  const updateProfile = useCallback(
    async (patch: Partial<EvaluatorProfile>) => {
      if (!permissions.canEditInstitution) throw new Error('Sin permiso para editar datos institucionales');
      const next = { ...profile, ...patch };
      setProfile(next);
      try {
        await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(next));
      } catch (e) {
        console.warn('Error persisting profile:', e);
      }
    },
    [profile, permissions.canEditInstitution]
  );

  const resetDemoData = useCallback(async () => {
    if (!permissions.canDeleteArea) throw new Error('Sin permiso para reiniciar datos');
    await AsyncStorage.removeItem(STORAGE_KEYS.DELETED_SEEDS);
    await persistMatrices(SEED_MATRICES);
    setProfile(DEFAULT_PROFILE);
    await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(DEFAULT_PROFILE));
  }, [persistMatrices, permissions.canDeleteArea]);

  const stats = useMemo<IpercStats>(() => {
    let totalRows = 0;
    let criticalCount = 0;
    let moderateCount = 0;
    let tolerableOrTrivialCount = 0;
    let residualReducedCount = 0;
    let pendingReviewCount = 0;

    for (const m of matrices) {
      if (m.estado !== 'Aprobada') pendingReviewCount++;
      for (const r of m.rows) {
        totalRows++;
        const actual = evaluateRisk(r.evaluacionActual);
        const residual = evaluateRisk(r.evaluacionResidual);
        if (actual.level === 'Importante' || actual.level === 'Intolerable') {
          criticalCount++;
        } else if (actual.level === 'Moderado') {
          moderateCount++;
        } else {
          tolerableOrTrivialCount++;
        }
        if (r.residualVerificado && residual.ir < actual.ir) {
          residualReducedCount++;
        }
      }
    }

    return {
      totalMatrices: matrices.length,
      totalRows,
      criticalCount,
      moderateCount,
      tolerableOrTrivialCount,
      residualReducedCount,
      pendingReviewCount,
    };
  }, [matrices]);

  const value = useMemo(
    () => ({
      matrices,
      profile,
      loading,
      hasSeenWelcome,
      stats,
      markWelcomeSeen,
      createMatrix,
      updateMatrix,
      deleteMatrix,
      addRow,
      updateRow,
      deleteRow,
      updateProfile,
      resetDemoData,
    }),
    [
      matrices,
      profile,
      loading,
      hasSeenWelcome,
      stats,
      markWelcomeSeen,
      createMatrix,
      updateMatrix,
      deleteMatrix,
      addRow,
      updateRow,
      deleteRow,
      updateProfile,
      resetDemoData,
    ]
  );

  return <IpercContext.Provider value={value}>{children}</IpercContext.Provider>;
}

export function useIperc() {
  const ctx = useContext(IpercContext);
  if (!ctx) throw new Error('useIperc debe usarse dentro de IpercProvider');
  return ctx;
}

export function useMatrix(matrixId: string | undefined) {
  const { matrices } = useIperc();
  return useMemo(
    () => matrices.find((m) => m.id === matrixId),
    [matrices, matrixId]
  );
}

export function getMatrixRiskSummary(matrix: IpercMatrix): Record<RiskLevel, number> {
  const counts: Record<RiskLevel, number> = {
    Trivial: 0,
    Tolerable: 0,
    Moderado: 0,
    Importante: 0,
    Intolerable: 0,
  };
  for (const row of matrix.rows) {
    const { level } = evaluateRisk(row.evaluacionActual);
    counts[level]++;
  }
  return counts;
}
