import { HazardType, RiskLevel } from '../types/iperc';

export const COLORS = {
  // Institutional UNAJ palette
  primary: '#113A8B',
  primaryDark: '#0A255C',
  primaryLight: '#1E56C5',
  primarySoft: '#EBF1FC',
  accent: '#C69214',
  accentSoft: '#FEF7E0',

  // Neutrals
  background: '#F4F6FB',
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  border: '#E2E8F0',
  borderLight: '#EEF2F7',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  white: '#FFFFFF',

  // Status & semantic
  success: '#00A651',
  successSoft: '#E6F7EE',
  warning: '#EAB308',
  warningSoft: '#FEF9C3',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  critical: '#991B1B',
  criticalSoft: '#FECACA',
  info: '#2563EB',
  infoSoft: '#DBEAFE',
};

export const RISK_COLORS: Record<
  RiskLevel,
  { bg: string; text: string; badgeBg: string; badgeText: string; excelHex: string; excelFontHex: string }
> = {
  Trivial: {
    bg: '#00B050',
    text: '#FFFFFF',
    badgeBg: '#E6F7EE',
    badgeText: '#008740',
    excelHex: 'FF00B050',
    excelFontHex: 'FF000000',
  },
  Tolerable: {
    bg: '#00B050',
    text: '#FFFFFF',
    badgeBg: '#DCFCE7',
    badgeText: '#15803D',
    excelHex: 'FF00B050',
    excelFontHex: 'FF000000',
  },
  Moderado: {
    bg: '#FFFF00',
    text: '#1E293B',
    badgeBg: '#FEF9C3',
    badgeText: '#A16207',
    excelHex: 'FFFFFF00',
    excelFontHex: 'FF000000',
  },
  Importante: {
    bg: '#FF0000',
    text: '#FFFFFF',
    badgeBg: '#FEE2E2',
    badgeText: '#B91C1C',
    excelHex: 'FFFF0000',
    excelFontHex: 'FF000000',
  },
  Intolerable: {
    bg: '#C00000',
    text: '#FFFFFF',
    badgeBg: '#7F1D1D',
    badgeText: '#FFFFFF',
    excelHex: 'FFC00000',
    excelFontHex: 'FFFFFFFF',
  },
};

export const HAZARD_TYPE_COLORS: Record<HazardType, { bg: string; color: string; icon: string }> = {
  Locativo: { bg: '#E0F2FE', color: '#0369A1', icon: 'domain' },
  Químico: { bg: '#FEE2E2', color: '#B91C1C', icon: 'science' },
  Ergonómico: { bg: '#FEF3C7', color: '#B45309', icon: 'accessibility-new' },
  Eléctrico: { bg: '#FEF9C3', color: '#A16207', icon: 'bolt' },
  Mecánico: { bg: '#EDE9FE', color: '#6D28D9', icon: 'build' },
  Físico: { bg: '#E0E7FF', color: '#4338CA', icon: 'thermostat' },
  Biológico: { bg: '#DCFCE7', color: '#15803D', icon: 'biotech' },
  Psicosocial: { bg: '#FCE7F3', color: '#BE185D', icon: 'psychology' },
};

export const SHADOWS = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  floatingBar: {
    shadowColor: '#0B2D6B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 8,
  },
};
