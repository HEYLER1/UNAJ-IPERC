import { AuthUser, RolePermissions, UserRole } from '../types/iperc';

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  admin: {
    canCreateArea: true,
    canDeleteArea: true,
    canEditRows: true,
    canApproveMatrix: true,
    canSubmitReview: true,
    canEditInstitution: true,
    canExportExcel: true,
  },
  evaluador: {
    canCreateArea: true,
    canDeleteArea: false,
    canEditRows: true,
    canApproveMatrix: false,
    canSubmitReview: true,
    canEditInstitution: false,
    canExportExcel: true,
  },
  visor: {
    canCreateArea: false,
    canDeleteArea: false,
    canEditRows: false,
    canApproveMatrix: false,
    canSubmitReview: false,
    canEditInstitution: false,
    canExportExcel: true,
  },
};

export const ROLE_META: Record<
  UserRole,
  { label: string; shortLabel: string; bg: string; color: string; description: string; icon: string }
> = {
  admin: {
    label: 'Administrador SST',
    shortLabel: 'Admin SST',
    bg: '#DBEAFE',
    color: '#1D4ED8',
    description: 'Control total, aprueba matrices, gestiona áreas y formato SST-FT-003.',
    icon: 'admin-panel-settings',
  },
  evaluador: {
    label: 'Evaluador de Laboratorio',
    shortLabel: 'Evaluador',
    bg: '#FEF3C7',
    color: '#B45309',
    description: 'Evalúa peligros en sus áreas asignadas, envía a revisión y exporta Excel.',
    icon: 'engineering',
  },
  visor: {
    label: 'Visor / Auditor',
    shortLabel: 'Solo Lectura',
    bg: '#E2E8F0',
    color: '#334155',
    description: 'Consulta matrices, controles, EPPs y criterios RM 050 en modo lectura.',
    icon: 'visibility',
  },
};

export const UNAJ_DEMO_USERS: AuthUser[] = [
  {
    id: 'usr-admin-sst',
    nombre: 'Ing. Responsable SST - UNAJ',
    correo: 'sst@unaj.edu.pe',
    password: 'unaj2026',
    role: 'admin',
    roleLabel: 'Administrador SST',
    cargo: 'Jefe de la Oficina de Seguridad y Salud en el Trabajo',
    dependencia: 'Sistema de Gestión de Seguridad y Salud en el Trabajo - UNAJ',
  },
  {
    id: 'usr-eval-quimica',
    nombre: 'Mg. Jefe Lab. Química II (SL01LA08)',
    correo: 'quimica@unaj.edu.pe',
    password: 'unaj2026',
    role: 'evaluador',
    roleLabel: 'Evaluador — Lab. Química II',
    cargo: 'Jefe de Laboratorio / Evaluador IPERC',
    dependencia: 'Departamento Académico de Ciencias Básicas',
    assignedMatrixIds: ['mat-quimica-sl01la08'],
  },
  {
    id: 'usr-eval-computo',
    nombre: 'Resp. Lab. Cómputo (SL01LA03)',
    correo: 'computo@unaj.edu.pe',
    password: 'unaj2026',
    role: 'evaluador',
    roleLabel: 'Evaluador — Lab. Cómputo',
    cargo: 'Responsable de E.P. y Laboratorista de Cómputo',
    dependencia: 'Escuela Profesional de Gestión Pública y Desarrollo Social',
    assignedMatrixIds: ['mat-computo-sl01la03'],
  },
  {
    id: 'usr-eval-comedor',
    nombre: 'Jefe Servicios Alimentarios (DBU)',
    correo: 'comedor@unaj.edu.pe',
    password: 'unaj2026',
    role: 'evaluador',
    roleLabel: 'Evaluador — Comedor Universitario',
    cargo: 'Jefe de Unidad de Servicios Alimentarios / Nutricionista UNAJ',
    dependencia: 'Dirección de Bienestar Universitario (DBU) — Sede La Capilla',
    assignedMatrixIds: ['mat-comedor-dbu-com01'],
  },
  {
    id: 'usr-visor-comite',
    nombre: 'Auditor Comité SST - UNAJ',
    correo: 'auditor@unaj.edu.pe',
    password: 'unaj2026',
    role: 'visor',
    roleLabel: 'Visor / Auditor',
    cargo: 'Miembro del Comité de SST / Auditor Interno',
    dependencia: 'Comité de Seguridad y Salud en el Trabajo - UNAJ',
  },
];
