import { BASE_SEED_MATRICES, SEED_MATRICES } from '../data/seedMatrices';
import { ROW_REVIEWS } from '../data/reviewedRows';
import { LEGACY_SEED_TEXT_FINGERPRINTS } from '../data/legacySeedTextFingerprints';
import { IpercMatrix } from '../types/iperc';

const EMPTY_CONTROLS = { eliminacion: false, sustitucion: false, ingenieria: false, administrativos: false, epp: false };

function textFingerprint(value: string): string {
  let hash = 5381;
  for (let index = 0; index < value.length; index++) {
    hash = (Math.imul(hash, 33) ^ value.charCodeAt(index)) >>> 0;
  }
  return `${value.length}:${hash}`;
}

export function migrateStoredMatrix(matrix: IpercMatrix): IpercMatrix {
  const baseline = BASE_SEED_MATRICES.find((m) => m.id === matrix.id);
  const reviewed = SEED_MATRICES.find((m) => m.id === matrix.id);
  const rows = matrix.rows.map((row) => {
    const old = baseline?.rows.find((r) => r.id === row.id);
    const next = reviewed?.rows.find((r) => r.id === row.id);
    const corrected = { ...row };
    const legacy = old && ROW_REVIEWS[row.id] ? { ...old, ...ROW_REVIEWS[row.id] } : undefined;
    const isUnvalidatedExample = !row.justificacionActual || row.justificacionActual.startsWith('Puntaje precargado') || row.justificacionActual.startsWith('A–D ilustrativos');
    if (old && next && legacy) {
      const fields = ['proceso', 'actividad', 'peligro', 'tipoPeligro', 'riesgo', 'consecuencia', 'medidaControlPropuesta', 'controles', 'responsable'] as const;
      for (const field of fields) {
        const historicalTexts = LEGACY_SEED_TEXT_FINGERPRINTS[row.id]?.[field as 'peligro' | 'riesgo' | 'consecuencia' | 'medidaControlPropuesta'];
        const matchesHistoricalText = typeof row[field] === 'string' && historicalTexts?.includes(textFingerprint(row[field])) === true;
        if (JSON.stringify(row[field]) === JSON.stringify(old[field]) || JSON.stringify(row[field]) === JSON.stringify(legacy[field]) || matchesHistoricalText) {
          (corrected as Record<string, unknown>)[field] = next[field];
        }
      }
      if (isUnvalidatedExample) {
        if (JSON.stringify(row.evaluacionActual) === JSON.stringify(old.evaluacionActual)) {
          corrected.evaluacionActual = next.evaluacionActual;
        }
        corrected.justificacionActual = next.justificacionActual;
        if (!row.justificacionResidual?.trim() && !row.residualVerificado) {
          corrected.evaluacionResidual = next.evaluacionResidual;
          corrected.residualEvaluado = false;
        }
      }
    }
    return {
      ...corrected,
      controlesExistentes: corrected.controlesExistentes ?? { ...EMPTY_CONTROLS },
      controlesImplementados: corrected.controlesImplementados ?? { ...EMPTY_CONTROLS },
      controlesVerificados: corrected.controlesVerificados ?? { ...EMPTY_CONTROLS },
      residualVerificado: corrected.residualVerificado ?? false,
      residualEvaluado: corrected.residualEvaluado ?? Boolean(corrected.justificacionResidual?.trim()),
      justificacionActual: corrected.justificacionActual ?? (next ? next.justificacionActual : ''),
      justificacionResidual: corrected.justificacionResidual ?? '',
    };
  });
  return {
    ...matrix,
    rows,
    origenDatos: matrix.origenDatos ?? reviewed?.origenDatos ?? 'Registro del evaluador',
    notaValidacion: reviewed && (!matrix.origenDatos || matrix.notaValidacion === 'Transcripción de referencia. Verificar fecha, código, filas y puntajes con el documento institucional.' || matrix.notaValidacion === 'Escenario de práctica. No representa una inspección ni aprobación institucional.') ? reviewed.notaValidacion : (matrix.notaValidacion ?? ''),
    codigoProtocolo: reviewed && (matrix.codigoProtocolo === baseline?.codigoProtocolo) ? reviewed.codigoProtocolo : matrix.codigoProtocolo,
    numeroRegistro: reviewed && (matrix.numeroRegistro === baseline?.numeroRegistro) ? reviewed.numeroRegistro : matrix.numeroRegistro,
    responsableGeneral: reviewed && matrix.responsableGeneral === baseline?.responsableGeneral ? reviewed.responsableGeneral : matrix.responsableGeneral,
    estado: reviewed && !matrix.origenDatos && matrix.estado === baseline?.estado ? 'Borrador' : matrix.estado,
  };
}

export function mergeStoredMatrices(stored: IpercMatrix[], deletedSeedIds: string[]): IpercMatrix[] {
  const synced = stored.map((matrix) => {
    const next = migrateStoredMatrix(matrix);
    if (next.id === 'mat-comedor-dbu-com01' && next.areaNombre.includes('AYABACAS')) {
      const fresh = SEED_MATRICES.find((item) => item.id === next.id)!;
      return { ...next, areaNombre: fresh.areaNombre, empleador: fresh.empleador };
    }
    return next;
  });
  const ids = new Set(synced.map((matrix) => matrix.id));
  const missing = SEED_MATRICES.filter((matrix) => !ids.has(matrix.id) && !deletedSeedIds.includes(matrix.id));
  return [...synced, ...missing];
}
