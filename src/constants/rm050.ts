import { RiskLevel, RiskScore, ScoreValue } from '../types/iperc';

/**
 * Cálculo oficial según RM 050-2013-TR (Método 2) usado en el SGSST - UNAJ (Formato SST-FT-003)
 * IP = A + B + C + D (rango: 4 a 12)
 * IR = IP * IS (rango: 4 a 36)
 */
export function calculateIP(score: RiskScore): number {
  return (
    score.personasExpuestas +
    score.procedimientos +
    score.capacitacion +
    score.exposicion
  );
}

export function calculateIR(score: RiskScore): number {
  return calculateIP(score) * score.severidad;
}

export function getRiskLevel(ir: number): RiskLevel {
  if (ir <= 4) return 'Trivial';
  if (ir <= 8) return 'Tolerable';
  if (ir <= 16) return 'Moderado';
  if (ir <= 24) return 'Importante';
  return 'Intolerable';
}

export function evaluateRisk(score: RiskScore) {
  const ip = calculateIP(score);
  const ir = ip * score.severidad;
  const level = getRiskLevel(ir);
  return { ip, ir, level };
}

export interface CriterionOption {
  value: ScoreValue;
  label: string;
  detail: string;
}

export const RM050_CRITERIA: {
  key: keyof RiskScore;
  code: string;
  title: string;
  options: CriterionOption[];
}[] = [
  {
    key: 'personasExpuestas',
    code: 'A',
    title: 'Índice de Personas Expuestas (A)',
    options: [
      { value: 1, label: '1 - Bajo', detail: 'De 1 a 3 personas expuestas' },
      { value: 2, label: '2 - Medio', detail: 'De 4 a 12 personas expuestas' },
      { value: 3, label: '3 - Alto', detail: 'Más de 12 personas expuestas' },
    ],
  },
  {
    key: 'procedimientos',
    code: 'B',
    title: 'Índice de Procedimientos Existentes (B)',
    options: [
      { value: 1, label: '1 - Satisfactorio', detail: 'Existen, son satisfactorios y suficientes' },
      { value: 2, label: '2 - Parcial', detail: 'Existen parcialmente y no son satisfactorios o suficientes' },
      { value: 3, label: '3 - Inexistente', detail: 'No existen procedimientos establecidos' },
    ],
  },
  {
    key: 'capacitacion',
    code: 'C',
    title: 'Índice de Capacitación (C)',
    options: [
      { value: 1, label: '1 - Entrenado', detail: 'Personal entrenado, conoce el peligro y lo previene' },
      { value: 2, label: '2 - Parcial', detail: 'Personal parcialmente entrenado, conoce el peligro pero no toma acciones' },
      { value: 3, label: '3 - No entrenado', detail: 'Personal no entrenado, no conoce el peligro' },
    ],
  },
  {
    key: 'exposicion',
    code: 'D',
    title: 'Índice de Exposición al Riesgo (D)',
    options: [
      { value: 1, label: '1 - Esporádico', detail: 'Al menos una vez al año / esporádicamente' },
      { value: 2, label: '2 - Eventual', detail: 'Al menos una vez al mes / eventualmente' },
      { value: 3, label: '3 - Permanente', detail: 'Al menos una vez al día / permanentemente' },
    ],
  },
  {
    key: 'severidad',
    code: 'IS',
    title: 'Índice de Severidad (IS)',
    options: [
      { value: 1, label: '1 - Ligeramente dañino', detail: 'Lesión sin incapacidad, disconfort o incomodidad' },
      { value: 2, label: '2 - Dañino', detail: 'Lesión con incapacidad temporal, daño a la salud reversible' },
      { value: 3, label: '3 - Extremadamente dañino', detail: 'Lesión con incapacidad permanente, daño irreversible o muerte' },
    ],
  },
];

export const RISK_LEVEL_GUIDE: {
  level: RiskLevel;
  range: string;
  action: string;
}[] = [
  { level: 'Trivial', range: '4', action: 'No se necesita adoptar ninguna acción específica.' },
  { level: 'Tolerable', range: '5 - 8', action: 'Mantener controles actuales y comprobaciones periódicas.' },
  { level: 'Moderado', range: '9 - 16', action: 'Se deben hacer esfuerzos para reducir el riesgo en un periodo determinado.' },
  { level: 'Importante', range: '17 - 24', action: 'No debe comenzarse el trabajo hasta que se haya reducido el riesgo.' },
  { level: 'Intolerable', range: '25 - 36', action: 'Prohibido continuar el trabajo hasta reducir el riesgo inmediatamente.' },
];
