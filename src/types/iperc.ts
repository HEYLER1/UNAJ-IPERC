export type HazardType =
  | 'Locativo'
  | 'Químico'
  | 'Ergonómico'
  | 'Eléctrico'
  | 'Mecánico'
  | 'Físico'
  | 'Biológico'
  | 'Psicosocial';

export type RiskLevel =
  | 'Trivial'
  | 'Tolerable'
  | 'Moderado'
  | 'Importante'
  | 'Intolerable';

export type AreaCategory =
  | 'Laboratorio'
  | 'Cómputo'
  | 'Comedor'
  | 'Gimnasio'
  | 'Taller'
  | 'Oficina'
  | 'Almacén'
  | 'Otro';

export type MatrixStatus = 'Borrador' | 'En revisión' | 'Aprobada';
export type DataOrigin = 'Documento UNAJ por cotejar' | 'Escenario didáctico' | 'Registro del evaluador';

export type UserRole = 'admin' | 'evaluador' | 'visor';

export interface RolePermissions {
  canCreateArea: boolean;
  canDeleteArea: boolean;
  canEditRows: boolean;
  canApproveMatrix: boolean;
  canSubmitReview: boolean;
  canEditInstitution: boolean;
  canExportExcel: boolean;
}

export interface AuthUser {
  id: string;
  nombre: string;
  correo: string;
  password: string;
  role: UserRole;
  roleLabel: string;
  cargo: string;
  dependencia: string;
  assignedMatrixIds?: string[];
}

export type ScoreValue = 1 | 2 | 3;

export interface RiskScore {
  personasExpuestas: ScoreValue; // A
  procedimientos: ScoreValue;    // B
  capacitacion: ScoreValue;      // C
  exposicion: ScoreValue;        // D
  severidad: ScoreValue;         // IS
}

export interface ControlHierarchy {
  eliminacion: boolean;
  sustitucion: boolean;
  ingenieria: boolean;
  administrativos: boolean;
  epp: boolean;
}

export interface IpercRow {
  id: string;
  proceso: string;
  actividad: string;
  peligro: string;
  tipoPeligro: HazardType;
  riesgo: string;
  consecuencia?: string;
  evaluacionActual: RiskScore;
  controles: ControlHierarchy; // propuestas; se conserva el nombre para datos anteriores
  controlesExistentes?: ControlHierarchy;
  controlesImplementados?: ControlHierarchy;
  controlesVerificados?: ControlHierarchy;
  medidaControlPropuesta: string;
  evaluacionResidual: RiskScore;
  residualEvaluado?: boolean;
  residualVerificado?: boolean;
  justificacionActual?: string;
  justificacionResidual?: string;
  evidenciaControl?: string;
  fechaVerificacion?: string;
  responsable: string;
}

export interface EmployerInfo {
  razonSocial: string;
  ruc: string;
  domicilio: string;
  actividadEconomica: string;
}

export interface IpercMatrix {
  id: string;
  codigoFormato: string;
  codigoProtocolo: string;
  version: string;
  fecha: string;
  numeroRegistro: string;
  departamento: string;
  areaNombre: string;
  areaCodigo: string;
  areaTipo: AreaCategory;
  estado: MatrixStatus;
  origenDatos?: DataOrigin;
  notaValidacion?: string;
  aprobadoPor?: string;
  fechaAprobacion?: string;
  empleador: EmployerInfo;
  responsableGeneral: string;
  rows: IpercRow[];
  updatedAt: string;
}

export interface EvaluatorProfile {
  nombre: string;
  cargo: string;
  dependencia: string;
  correo: string;
  codigoFormatoDefault: string;
  empleadorDefault: EmployerInfo;
}

export interface HazardCatalogItem {
  id: string;
  tipoPeligro: HazardType;
  peligro: string;
  riesgo: string;
  consecuencia?: string;
  medidaSugerida: string;
  controlesSugeridos: ControlHierarchy;
}
