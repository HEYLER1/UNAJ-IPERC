const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const JSZip = require('jszip');

require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  module._compile(compiled.outputText, filename);
};

const { evaluateRisk, getRiskLevel } = require('../src/constants/rm050.ts');
const { BASE_SEED_MATRICES, SEED_MATRICES, HAZARD_CATALOG } = require('../src/data/seedMatrices.ts');
const { ROW_REVIEWS } = require('../src/data/reviewedRows.ts');
const { FINAL_ROW_CORRECTIONS } = require('../src/data/finalCorrections.ts');
const { migrateStoredMatrix, mergeStoredMatrices } = require('../src/utils/storageMigration.ts');
const { generateIpercExcelBase64 } = require('../src/utils/excelGenerator.ts');
const { getResponsiveLayout } = require('../src/hooks/responsiveLayout.ts');

test('Método 2 calcula límites y clases de riesgo', () => {
  const allOne = { personasExpuestas: 1, procedimientos: 1, capacitacion: 1, exposicion: 1, severidad: 1 };
  assert.deepEqual(evaluateRisk(allOne), { ip: 4, ir: 4, level: 'Trivial' });
  assert.equal(getRiskLevel(8), 'Tolerable');
  assert.equal(getRiskLevel(9), 'Moderado');
  assert.equal(getRiskLevel(16), 'Moderado');
  assert.equal(getRiskLevel(17), 'Importante');
  assert.equal(getRiskLevel(24), 'Importante');
  assert.equal(getRiskLevel(25), 'Intolerable');
  assert.deepEqual(evaluateRisk({ personasExpuestas: 3, procedimientos: 3, capacitacion: 3, exposicion: 3, severidad: 3 }), { ip: 12, ir: 36, level: 'Intolerable' });
});

test('las 44 filas y los 8 ejemplos fueron revisados sin reducción presunta', () => {
  assert.deepEqual(SEED_MATRICES.map((matrix) => matrix.rows.length), [12, 8, 14, 10]);
  assert.equal(Object.keys(ROW_REVIEWS).length, 44);
  assert.equal(Object.keys(FINAL_ROW_CORRECTIONS).length, 44);
  assert.equal(HAZARD_CATALOG.length, 8);
  for (const matrix of SEED_MATRICES) {
    assert.equal(matrix.estado, 'Borrador');
    assert.ok(matrix.origenDatos);
    for (const row of matrix.rows) {
      assert.ok(row.peligro && row.riesgo && row.consecuencia && row.medidaControlPropuesta, row.id);
      assert.deepEqual(row.evaluacionResidual, row.evaluacionActual, row.id);
      assert.equal(row.residualVerificado, false, row.id);
      assert.equal(row.residualEvaluado, false, row.id);
      assert.equal(row.evaluacionActual.severidad, FINAL_ROW_CORRECTIONS[row.id].severidadOrientativa, row.id);
      assert.deepEqual(row.controles, FINAL_ROW_CORRECTIONS[row.id].controles, row.id);
      assert.equal(Object.values(row.controlesVerificados).filter(Boolean).length, 0, row.id);
      for (const value of Object.values(row.evaluacionActual)) assert.ok([1, 2, 3].includes(value), row.id);
    }
  }
  for (const item of HAZARD_CATALOG) assert.ok(item.peligro && item.riesgo && item.consecuencia && item.medidaSugerida, item.id);
  assert.ok(SEED_MATRICES[1].rows.every((row) => !['Físicos', 'Eléctricos', 'Ergonómicos'].includes(row.proceso)));
});

test('las jerarquías propuestas corresponden a las medidas de las 44 filas', () => {
  for (const [id, row] of Object.entries(FINAL_ROW_CORRECTIONS)) {
    const measure = row.medidaControlPropuesta;
    assert.deepEqual(row.controles, {
      eliminacion: /\bE:/.test(measure),
      sustitucion: /\bSUST:/.test(measure),
      ingenieria: /\bING:/.test(measure),
      administrativos: /\bADM:/.test(measure),
      epp: /\bEPP:/.test(measure),
    }, id);
    assert.doesNotMatch(measure, /No afirmar|No inventar|No dar por hecho|se evalúa aparte|evaluar aparte|S=3/, id);
    for (const field of ['peligro', 'riesgo', 'consecuencia', 'medidaControlPropuesta']) {
      assert.doesNotMatch(row[field], /Sin atropellos|evaluar aparte|a comprobar|a verificar|condición a verificar|\(hipótesis\)|supuesto a verificar|precisar tras inspección|No afirmar|No inventar|S=3/i, `${id}.${field}`);
    }
  }
  for (const id of ['q-07', 'q-09', 'q-10', 'q-12', 'com-11', 'gym-05']) {
    assert.equal(FINAL_ROW_CORRECTIONS[id].controles.epp, true, id);
  }
  for (const item of HAZARD_CATALOG) {
    const measure = item.medidaSugerida;
    assert.deepEqual(item.controlesSugeridos, {
      eliminacion: /\bE:/.test(measure),
      sustitucion: /\bSUST:/.test(measure),
      ingenieria: /\bING:/.test(measure),
      administrativos: /\bADM:/.test(measure),
      epp: /\bEPP:/.test(measure),
    }, item.id);
    for (const field of ['peligro', 'riesgo', 'consecuencia', 'medidaSugerida']) {
      assert.doesNotMatch(item[field], /Sin atropellos|evaluar aparte|a comprobar|a verificar|condición a verificar|\(hipótesis\)|No afirmar|No inventar|S=3/i, `${item.id}.${field}`);
    }
  }
});

test('migración respeta ediciones y no restaura ejemplos eliminados', () => {
  const old = structuredClone(BASE_SEED_MATRICES[1]);
  old.rows[0].peligro = 'Peligro editado por evaluador';
  const migrated = migrateStoredMatrix(old);
  assert.equal(migrated.rows[0].peligro, 'Peligro editado por evaluador');
  assert.equal(migrated.rows[0].proceso, 'Enseñanza y aprendizaje en laboratorio de cómputo');
  assert.equal(migrated.rows[0].consecuencia, 'Contusión leve sin incapacidad');
  assert.deepEqual(migrated.rows[0].evaluacionResidual, migrated.rows[0].evaluacionActual);
  assert.deepEqual(migrateStoredMatrix(migrated), migrated);
  assert.equal(migrated.estado, 'Borrador');
  const merged = mergeStoredMatrices([old], ['mat-gimnasio-dbu-gym01']);
  assert.equal(merged.length, 3);
  assert.ok(!merged.some((matrix) => matrix.id === 'mat-gimnasio-dbu-gym01'));
  assert.equal(mergeStoredMatrices(merged, ['mat-gimnasio-dbu-gym01']).length, 3);
  const priorReview = structuredClone(BASE_SEED_MATRICES[0]);
  priorReview.rows[0] = { ...priorReview.rows[0], ...ROW_REVIEWS['q-01'], justificacionActual: 'Puntaje precargado pendiente de cotejo con la fuente o evaluación del área.' };
  const refreshed = migrateStoredMatrix(priorReview);
  assert.equal(refreshed.rows[0].peligro, SEED_MATRICES[0].rows[0].peligro);
  assert.equal(refreshed.rows[0].evaluacionActual.severidad, SEED_MATRICES[0].rows[0].evaluacionActual.severidad);
  assert.equal(refreshed.rows[0].residualEvaluado, false);
  const priorFinal = structuredClone(SEED_MATRICES[1]);
  priorFinal.rows[0].medidaControlPropuesta = 'ING: redistribuir mobiliario; E: retirar objetos que obstaculizan circulación; ADM: verificar rutas libres y aforo. Sin atropellos si no hay vehículos; evaluar aparte evacuación o caídas con daño mayor.';
  assert.equal(migrateStoredMatrix(priorFinal).rows[0].medidaControlPropuesta, SEED_MATRICES[1].rows[0].medidaControlPropuesta);
  priorFinal.rows[0].justificacionActual = 'Evaluación documentada por el usuario';
  priorFinal.rows[0].evaluacionActual = { ...priorFinal.rows[0].evaluacionActual, exposicion: 2 };
  const withUserScore = migrateStoredMatrix(priorFinal).rows[0];
  assert.equal(withUserScore.medidaControlPropuesta, SEED_MATRICES[1].rows[0].medidaControlPropuesta);
  assert.equal(withUserScore.justificacionActual, 'Evaluación documentada por el usuario');
  assert.equal(withUserScore.evaluacionActual.exposicion, 2);
  priorFinal.rows[0].medidaControlPropuesta = 'Medida personalizada por el evaluador';
  assert.equal(migrateStoredMatrix(priorFinal).rows[0].medidaControlPropuesta, 'Medida personalizada por el evaluador');
});

test('Excel exporta las cuatro matrices con 28 columnas y residual pendiente', async () => {
  for (const matrix of SEED_MATRICES) {
  const base64 = await generateIpercExcelBase64(matrix);
  const zip = await JSZip.loadAsync(base64, { base64: true });
  const main = await zip.file('xl/worksheets/sheet1.xml').async('string');
  const follow = await zip.file('xl/worksheets/sheet2.xml').async('string');
  const book = await zip.file('xl/workbook.xml').async('string');
  assert.match(main, new RegExp(`A1:AB${matrix.rows.length + 11}`));
  assert.match(main, /<f>IF\(COUNT\(F12:I12\)=4,SUM\(F12:I12\),&quot;&quot;\)<\/f>/);
  assert.match(main, /<f>IF\(L12=&quot;&quot;,&quot;&quot;,IF\(L12&lt;=4/);
  assert.match(main, /<c r="T12" s="14"\/>/);
  assert.match(main, /Consecuencia:/);
  assert.match(main, /conditionalFormatting/);
  assert.match(follow, /Escenario didáctico|Documento UNAJ por cotejar/);
  assert.match(follow, /Sin aprobación documentada/);
  assert.match(follow, /Pendiente de reevaluación/);
  assert.match(book, /Seguimiento/);
  }
});

test('diseño responsive conserva límites de móvil y tableta', () => {
  assert.equal(getResponsiveLayout(320, 700).isCompact, true);
  assert.equal(getResponsiveLayout(390, 844).horizontalPadding, 18);
  assert.equal(getResponsiveLayout(1024, 768).isTablet, true);
  assert.equal(getResponsiveLayout(1024, 768).contentMaxWidth, 880);
  assert.equal(getResponsiveLayout(844, 390).isLandscape, true);
});
