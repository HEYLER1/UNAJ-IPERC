import JSZip from 'jszip';
import { evaluateRisk } from '../constants/rm050';
import { IpercMatrix, RiskLevel } from '../types/iperc';

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colLetter(colIndex: number): string {
  let letter = '';
  let n = colIndex;
  while (n > 0) {
    const rem = (n - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    n = Math.floor((n - 1) / 26);
  }
  return letter;
}

/**
 * Style indices in xl/styles.xml:
 * 0: default
 * 1: thin border, wrap, center/center, 9pt
 * 2: thin border, wrap, left/center, 9pt
 * 3: bold title centered (UNAJ header rows 1,2,4,5), 10pt
 * 4: navy banner (#002060) white bold centered, 10pt
 * 5: UNAJ logo box (#FFFFFF, navy bold 12pt, centered)
 * 6: employer label (bold 9pt, centered, #F2F2F2)
 * 7: employer value (bold 9pt, centered, #D9E1F2, navy font)
 * 8: gold header (#BF8F00, black bold, centered, wrap, 9pt)
 * 9: peach header (#F4B084, black bold, centered, wrap, 9pt)
 * 10: peach rotated 90° (#FCE4D6, black bold, centered, wrap, 8pt)
 * 11: cream header (#FFF2CC, black bold, centered, wrap, 9pt)
 * 12: cream rotated 90° (#FFF2CC, black bold, centered, wrap, 8pt)
 * 13: data numeric bold centered (IP, IR)
 * 14: data numeric normal centered (A, B, C, D, IS, X)
 * 15: process vertical rotated 90° bold centered
 * 16: Risk Trivial (#00B050, black bold centered)
 * 17: Risk Tolerable (#00B050, black bold centered)
 * 18: Risk Moderado (#FFFF00, black bold centered)
 * 19: Risk Importante (#FF0000, black bold centered)
 * 20: Risk Intolerable (#C00000, white bold centered)
 * 21: meta label right/center bold (#F2F2F2)
 */
const STYLE = {
  CELL_CENTER: 1,
  CELL_LEFT: 2,
  HEADER_TITLE: 3,
  NAVY_BANNER: 4,
  UNAJ_LOGO: 5,
  EMPLOYER_LABEL: 6,
  EMPLOYER_VALUE: 7,
  GOLD_HEADER: 8,
  PEACH_HEADER: 9,
  PEACH_ROTATED: 10,
  CREAM_HEADER: 11,
  CREAM_ROTATED: 12,
  NUM_BOLD: 13,
  NUM_NORMAL: 14,
  PROCESS_VERT: 15,
  RISK_TRIVIAL: 16,
  RISK_TOLERABLE: 17,
  RISK_MODERADO: 18,
  RISK_IMPORTANTE: 19,
  RISK_INTOLERABLE: 20,
  META_LABEL: 21,
} as const;

function riskStyleId(level: RiskLevel): number {
  switch (level) {
    case 'Trivial':
      return STYLE.RISK_TRIVIAL;
    case 'Tolerable':
      return STYLE.RISK_TOLERABLE;
    case 'Moderado':
      return STYLE.RISK_MODERADO;
    case 'Importante':
      return STYLE.RISK_IMPORTANTE;
    case 'Intolerable':
      return STYLE.RISK_INTOLERABLE;
  }
}

function riskLevelFormula(scoreCell: string): string {
  return `IF(${scoreCell}<=4,"Trivial",IF(${scoreCell}<=8,"Tolerable",IF(${scoreCell}<=16,"Moderado",IF(${scoreCell}<=24,"Importante","Intolerable"))))`;
}

function buildStylesXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="7">
    <font><sz val="9"/><color rgb="FF000000"/><name val="Calibri"/></font>
    <font><b/><sz val="9"/><color rgb="FF000000"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF000000"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="12"/><color rgb="FF002060"/><name val="Calibri"/></font>
    <font><b/><sz val="8"/><color rgb="FF000000"/><name val="Calibri"/></font>
    <font><b/><sz val="9"/><color rgb="FF002060"/><name val="Calibri"/></font>
  </fonts>
  <fills count="12">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF002060"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF2F2F2"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD9E1F2"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFBF8F00"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF4B084"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFCE4D6"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF00B050"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFFF00"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFF0000"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FF000000"/></left>
      <right style="thin"><color rgb="FF000000"/></right>
      <top style="thin"><color rgb="FF000000"/></top>
      <bottom style="thin"><color rgb="FF000000"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="22">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1" applyBorder="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="4" fillId="0" borderId="1" xfId="0" applyFont="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="6" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="5" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" textRotation="90" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="5" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" textRotation="90" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" textRotation="90" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="10" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="11" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="11" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
  </cellXfs>
  <dxfs count="5">
    <dxf><fill><patternFill patternType="solid"><fgColor rgb="FF00B050"/></patternFill></fill></dxf>
    <dxf><fill><patternFill patternType="solid"><fgColor rgb="FF00B050"/></patternFill></fill></dxf>
    <dxf><fill><patternFill patternType="solid"><fgColor rgb="FFFFFF00"/></patternFill></fill></dxf>
    <dxf><fill><patternFill patternType="solid"><fgColor rgb="FFFF0000"/></patternFill></fill></dxf>
    <dxf><fill><patternFill patternType="solid"><fgColor rgb="FFC00000"/></patternFill></fill></dxf>
  </dxfs>
</styleSheet>`;
}

interface CellSpec {
  col: number; // 1-based
  value?: string | number;
  formula?: string;
  style: number;
}

function renderRow(rowNum: number, cells: CellSpec[], height?: number): string {
  const htAttr = height ? ` ht="${height}" customHeight="1"` : '';
  const cellMap = new Map<number, CellSpec>();
  for (const c of cells) cellMap.set(c.col, c);

  const sortedCols = Array.from(cellMap.keys()).sort((a, b) => a - b);
  const cellXml = sortedCols
    .map((col) => {
      const c = cellMap.get(col)!;
      const ref = `${colLetter(col)}${rowNum}`;
      if (c.formula) {
        const cached = c.value === undefined ? '' : `<v>${xmlEscape(String(c.value))}</v>`;
        const type = typeof c.value === 'string' ? ' t="str"' : '';
        return `<c r="${ref}"${type} s="${c.style}"><f>${xmlEscape(c.formula)}</f>${cached}</c>`;
      }
      if (typeof c.value === 'number') {
        return `<c r="${ref}" s="${c.style}"><v>${c.value}</v></c>`;
      }
      if (typeof c.value === 'string' && c.value.length > 0) {
        return `<c r="${ref}" t="inlineStr" s="${c.style}"><is><t xml:space="preserve">${xmlEscape(c.value)}</t></is></c>`;
      }
      return `<c r="${ref}" s="${c.style}"/>`;
    })
    .join('');

  return `<row r="${rowNum}"${htAttr}>${cellXml}</row>`;
}

function fillMergedRange(
  startCol: number,
  endCol: number,
  style: number,
  firstValue?: string | number
): CellSpec[] {
  const out: CellSpec[] = [];
  for (let c = startCol; c <= endCol; c++) {
    out.push({ col: c, value: c === startCol ? firstValue : undefined, style });
  }
  return out;
}

function buildSheetXml(matrix: IpercMatrix): string {
  const rowsXml: string[] = [];
  const merges: string[] = [
    // Institutional header (rows 1-4)
    'A1:D4',
    'E1:V1',
    'E2:V2',
    'E3:V3',
    'E4:V4',
    'W1:Y1',
    'Z1:AB1',
    'W2:Y2',
    'Z2:AB2',
    'W3:Y3',
    'Z3:AB3',
    'W4:Y4',
    'Z4:AB4',
    // Datos del empleador
    'A5:AB5',
    'A6:G6',
    'H6:L6',
    'M6:V6',
    'W6:AB6',
    'A7:G7',
    'H7:L7',
    'M7:V7',
    'W7:AB7',
    // Area title bar
    'A8:AB8',
    // Matrix group headers (rows 9-11)
    'A9:E9',
    'F9:M9',
    'N9:S9',
    'T9:AA9',
    'AB9:AB11',
    'A10:A11',
    'B10:B11',
    'C10:C11',
    'D10:D11',
    'E10:E11',
    'F10:J10',
    'K10:K11',
    'L10:L11',
    'M10:M11',
    'N10:R10',
    'S10:S11',
    'T10:X10',
    'Y10:Y11',
    'Z10:Z11',
    'AA10:AA11',
  ];

  // Row 1
  rowsXml.push(
    renderRow(
      1,
      [
        ...fillMergedRange(1, 4, STYLE.UNAJ_LOGO, 'UNAJ\nUNIVERSIDAD NACIONAL\nDE JULIACA'),
        ...fillMergedRange(5, 22, STYLE.HEADER_TITLE, 'UNIVERSIDAD NACIONAL DE JULIACA'),
        ...fillMergedRange(23, 25, STYLE.META_LABEL, 'CÓDIGO'),
        ...fillMergedRange(26, 28, STYLE.CELL_CENTER, matrix.codigoFormato),
      ],
      22
    )
  );

  // Row 2
  rowsXml.push(
    renderRow(
      2,
      [
        ...fillMergedRange(1, 4, STYLE.UNAJ_LOGO),
        ...fillMergedRange(5, 22, STYLE.HEADER_TITLE, 'SEGURIDAD Y SALUD EN EL TRABAJO'),
        ...fillMergedRange(23, 25, STYLE.META_LABEL, 'VERSIÓN'),
        ...fillMergedRange(26, 28, STYLE.CELL_CENTER, matrix.version),
      ],
      20
    )
  );

  // Row 3
  rowsXml.push(
    renderRow(
      3,
      [
        ...fillMergedRange(1, 4, STYLE.UNAJ_LOGO),
        ...fillMergedRange(
          5,
          22,
          STYLE.NAVY_BANNER,
          'IDENTIFICACIÓN DE PELIGROS, EVALUACIÓN DE RIESGOS Y MEDIDAS DE CONTROL'
        ),
        ...fillMergedRange(23, 25, STYLE.META_LABEL, 'FECHA'),
        ...fillMergedRange(26, 28, STYLE.CELL_CENTER, matrix.fecha),
      ],
      24
    )
  );

  // Row 4
  rowsXml.push(
    renderRow(
      4,
      [
        ...fillMergedRange(1, 4, STYLE.UNAJ_LOGO),
        ...fillMergedRange(5, 22, STYLE.HEADER_TITLE, 'TIPO DE DOCUMENTO: FORMATO'),
        ...fillMergedRange(23, 25, STYLE.META_LABEL, 'N° REGISTRO:'),
        ...fillMergedRange(26, 28, STYLE.CELL_CENTER, matrix.numeroRegistro || ''),
      ],
      20
    )
  );

  // Row 5
  rowsXml.push(
    renderRow(
      5,
      fillMergedRange(1, 28, STYLE.HEADER_TITLE, 'DATOS DEL EMPLEADOR PRINCIPAL'),
      20
    )
  );

  // Row 6
  rowsXml.push(
    renderRow(
      6,
      [
        ...fillMergedRange(1, 7, STYLE.EMPLOYER_LABEL, 'Razón social o denominación social'),
        ...fillMergedRange(8, 12, STYLE.EMPLOYER_LABEL, 'RUC'),
        ...fillMergedRange(
          13,
          22,
          STYLE.EMPLOYER_LABEL,
          'Domicilio (Dirección, distrito, departamento, provincia)'
        ),
        ...fillMergedRange(23, 28, STYLE.EMPLOYER_LABEL, 'Tipo de actividad económica'),
      ],
      24
    )
  );

  // Row 7
  rowsXml.push(
    renderRow(
      7,
      [
        ...fillMergedRange(1, 7, STYLE.EMPLOYER_VALUE, matrix.empleador.razonSocial),
        ...fillMergedRange(8, 12, STYLE.EMPLOYER_VALUE, matrix.empleador.ruc),
        ...fillMergedRange(13, 22, STYLE.EMPLOYER_VALUE, matrix.empleador.domicilio),
        ...fillMergedRange(23, 28, STYLE.EMPLOYER_VALUE, matrix.empleador.actividadEconomica),
      ],
      22
    )
  );

  // Row 8 - Area banner
  const areaTitle = matrix.areaCodigo
    ? `MATRIZ IPERC - ${matrix.areaNombre.toUpperCase()} (${matrix.areaCodigo})`
    : `MATRIZ IPERC - ${matrix.areaNombre.toUpperCase()}`;
  const originNote = matrix.origenDatos && matrix.origenDatos !== 'Registro del evaluador'
    ? ` — ${matrix.origenDatos.toUpperCase()}`
    : '';
  rowsXml.push(renderRow(8, fillMergedRange(1, 28, STYLE.NAVY_BANNER, `${areaTitle}${originNote}`), 32));

  // Row 9 - Main column groups
  rowsXml.push(
    renderRow(
      9,
      [
        ...fillMergedRange(
          1,
          5,
          STYLE.GOLD_HEADER,
          'Identificación de peligros, riesgos y consecuencias'
        ),
        ...fillMergedRange(6, 13, STYLE.PEACH_HEADER, matrix.origenDatos === 'Registro del evaluador' ? 'Evaluación de riesgo actual' : 'Riesgo actual referencial (A–D ejemplo; S orientativa)'),
        ...fillMergedRange(14, 19, STYLE.CREAM_HEADER, 'Medidas de control propuestas'),
        ...fillMergedRange(20, 27, STYLE.CREAM_HEADER, 'Evaluación de riesgo residual'),
        { col: 28, value: 'Responsable', style: STYLE.CREAM_HEADER },
      ],
      26
    )
  );

  // Row 10 - Subgroups
  rowsXml.push(
    renderRow(
      10,
      [
        { col: 1, value: 'Proceso', style: STYLE.GOLD_HEADER },
        { col: 2, value: 'Actividad', style: STYLE.GOLD_HEADER },
        { col: 3, value: 'Peligro', style: STYLE.GOLD_HEADER },
        { col: 4, value: 'Tipo de Peligro', style: STYLE.GOLD_HEADER },
        { col: 5, value: 'Riesgo / Consecuencia', style: STYLE.GOLD_HEADER },
        ...fillMergedRange(6, 10, STYLE.PEACH_HEADER, 'Probabilidad'),
        { col: 11, value: 'Índice de Severidad (IS)', style: STYLE.PEACH_ROTATED },
        { col: 12, value: 'Índice de Riesgo (IP * IS)', style: STYLE.PEACH_ROTATED },
        { col: 13, value: 'Nivel de Riesgo Actual', style: STYLE.PEACH_HEADER },
        ...fillMergedRange(14, 18, STYLE.CREAM_HEADER, 'Control'),
        { col: 19, value: 'Medida de Control Propuesta', style: STYLE.CREAM_HEADER },
        ...fillMergedRange(20, 24, STYLE.CREAM_HEADER, 'Probabilidad'),
        { col: 25, value: 'Índice de Severidad (IS)', style: STYLE.CREAM_ROTATED },
        { col: 26, value: 'Índice de Riesgo (IP * IS)', style: STYLE.CREAM_ROTATED },
        { col: 27, value: 'Nivel de Riesgo Residual', style: STYLE.CREAM_HEADER },
        { col: 28, style: STYLE.CREAM_HEADER },
      ],
      22
    )
  );

  // Row 11 - Rotated leaf columns
  rowsXml.push(
    renderRow(
      11,
      [
        { col: 1, style: STYLE.GOLD_HEADER },
        { col: 2, style: STYLE.GOLD_HEADER },
        { col: 3, style: STYLE.GOLD_HEADER },
        { col: 4, style: STYLE.GOLD_HEADER },
        { col: 5, style: STYLE.GOLD_HEADER },
        { col: 6, value: 'Índice de Personas Expuestas (A)', style: STYLE.PEACH_ROTATED },
        { col: 7, value: 'Índice de Procedimientos Existentes (B)', style: STYLE.PEACH_ROTATED },
        { col: 8, value: 'Índice de Capacitación (C)', style: STYLE.PEACH_ROTATED },
        { col: 9, value: 'Índice de Exposición de Riesgo (D)', style: STYLE.PEACH_ROTATED },
        { col: 10, value: 'Índice de Probabilidad (IP) (A+B+C+D)', style: STYLE.PEACH_ROTATED },
        { col: 11, style: STYLE.PEACH_ROTATED },
        { col: 12, style: STYLE.PEACH_ROTATED },
        { col: 13, style: STYLE.PEACH_HEADER },
        { col: 14, value: 'Eliminación', style: STYLE.CREAM_ROTATED },
        { col: 15, value: 'Sustitución', style: STYLE.CREAM_ROTATED },
        { col: 16, value: 'Controles de Ingeniería', style: STYLE.CREAM_ROTATED },
        { col: 17, value: 'Controles Administrativos', style: STYLE.CREAM_ROTATED },
        { col: 18, value: 'EPP', style: STYLE.CREAM_ROTATED },
        { col: 19, style: STYLE.CREAM_HEADER },
        { col: 20, value: 'Índice de Personas Expuestas (A)', style: STYLE.CREAM_ROTATED },
        { col: 21, value: 'Índice de Procedimientos Existentes (B)', style: STYLE.CREAM_ROTATED },
        { col: 22, value: 'Índice de Capacitación (C)', style: STYLE.CREAM_ROTATED },
        { col: 23, value: 'Índice de Exposición de Riesgo (D)', style: STYLE.CREAM_ROTATED },
        { col: 24, value: 'Índice de Probabilidad (IP) (A+B+C+D)', style: STYLE.CREAM_ROTATED },
        { col: 25, style: STYLE.CREAM_ROTATED },
        { col: 26, style: STYLE.CREAM_ROTATED },
        { col: 27, style: STYLE.CREAM_HEADER },
        { col: 28, style: STYLE.CREAM_HEADER },
      ],
      115
    )
  );

  // Data rows (starting at row 12)
  const startDataRow = 12;
  const rows = matrix.rows;

  // Compute consecutive merges for Proceso (col A) and Actividad (col B)
  let pStart = 0;
  while (pStart < rows.length) {
    let pEnd = pStart;
    while (pEnd + 1 < rows.length && rows[pEnd + 1].proceso === rows[pStart].proceso) {
      pEnd++;
    }
    if (pEnd > pStart) {
      merges.push(`A${startDataRow + pStart}:A${startDataRow + pEnd}`);
    }
    // Within same process, merge identical consecutive activities
    let aStart = pStart;
    while (aStart <= pEnd) {
      let aEnd = aStart;
      while (aEnd + 1 <= pEnd && rows[aEnd + 1].actividad === rows[aStart].actividad) {
        aEnd++;
      }
      if (aEnd > aStart) {
        merges.push(`B${startDataRow + aStart}:B${startDataRow + aEnd}`);
      }
      aStart = aEnd + 1;
    }
    pStart = pEnd + 1;
  }

  rows.forEach((row, idx) => {
    const rNum = startDataRow + idx;
    const actual = evaluateRisk(row.evaluacionActual);
    const residual = evaluateRisk(row.evaluacionResidual);
    const hasResidual = row.residualEvaluado === true;

    // Estimate row height based on longest text cell
    const maxLen = Math.max(
      row.peligro.length,
      row.riesgo.length,
      row.consecuencia?.length ?? 0,
      row.medidaControlPropuesta.length
    );
    const rowHeight = Math.max(54, Math.min(130, Math.ceil(maxLen / 28) * 15 + 16));

    rowsXml.push(
      renderRow(
        rNum,
        [
          { col: 1, value: row.proceso, style: STYLE.PROCESS_VERT },
          { col: 2, value: row.actividad, style: STYLE.CELL_CENTER },
          { col: 3, value: row.peligro, style: STYLE.CELL_LEFT },
          { col: 4, value: row.tipoPeligro, style: STYLE.CELL_CENTER },
          { col: 5, value: `Riesgo: ${row.riesgo}\nConsecuencia: ${row.consecuencia || 'Pendiente de completar'}`, style: STYLE.CELL_LEFT },
          // Evaluacion Actual
          { col: 6, value: row.evaluacionActual.personasExpuestas, style: STYLE.NUM_NORMAL },
          { col: 7, value: row.evaluacionActual.procedimientos, style: STYLE.NUM_NORMAL },
          { col: 8, value: row.evaluacionActual.capacitacion, style: STYLE.NUM_NORMAL },
          { col: 9, value: row.evaluacionActual.exposicion, style: STYLE.NUM_NORMAL },
          { col: 10, formula: `IF(COUNT(F${rNum}:I${rNum})=4,SUM(F${rNum}:I${rNum}),"")`, value: actual.ip, style: STYLE.NUM_BOLD },
          { col: 11, value: row.evaluacionActual.severidad, style: STYLE.NUM_NORMAL },
          { col: 12, formula: `IF(AND(ISNUMBER(J${rNum}),ISNUMBER(K${rNum})),J${rNum}*K${rNum},"")`, value: actual.ir, style: STYLE.NUM_BOLD },
          { col: 13, formula: `IF(L${rNum}="","",${riskLevelFormula(`L${rNum}`)})`, value: actual.level, style: riskStyleId(actual.level) },
          // Controles
          { col: 14, value: row.controles.eliminacion ? 'X' : '', style: STYLE.NUM_BOLD },
          { col: 15, value: row.controles.sustitucion ? 'X' : '', style: STYLE.NUM_BOLD },
          { col: 16, value: row.controles.ingenieria ? 'X' : '', style: STYLE.NUM_BOLD },
          { col: 17, value: row.controles.administrativos ? 'X' : '', style: STYLE.NUM_BOLD },
          { col: 18, value: row.controles.epp ? 'X' : '', style: STYLE.NUM_BOLD },
          { col: 19, value: row.medidaControlPropuesta, style: STYLE.CELL_LEFT },
          // Evaluacion Residual
          { col: 20, value: hasResidual ? row.evaluacionResidual.personasExpuestas : undefined, style: STYLE.NUM_NORMAL },
          { col: 21, value: hasResidual ? row.evaluacionResidual.procedimientos : undefined, style: STYLE.NUM_NORMAL },
          { col: 22, value: hasResidual ? row.evaluacionResidual.capacitacion : undefined, style: STYLE.NUM_NORMAL },
          { col: 23, value: hasResidual ? row.evaluacionResidual.exposicion : undefined, style: STYLE.NUM_NORMAL },
          { col: 24, formula: `IF(COUNT(T${rNum}:W${rNum})=4,SUM(T${rNum}:W${rNum}),"")`, value: hasResidual ? residual.ip : undefined, style: STYLE.NUM_BOLD },
          { col: 25, value: hasResidual ? row.evaluacionResidual.severidad : undefined, style: STYLE.NUM_NORMAL },
          { col: 26, formula: `IF(AND(ISNUMBER(X${rNum}),ISNUMBER(Y${rNum})),X${rNum}*Y${rNum},"")`, value: hasResidual ? residual.ir : undefined, style: STYLE.NUM_BOLD },
          { col: 27, formula: `IF(Z${rNum}="","",${riskLevelFormula(`Z${rNum}`)})`, value: hasResidual ? residual.level : undefined, style: hasResidual ? riskStyleId(residual.level) : STYLE.CELL_CENTER },
          // Responsable
          { col: 28, value: row.responsable || matrix.responsableGeneral, style: STYLE.CELL_LEFT },
        ],
        rowHeight
      )
    );
  });

  // Column widths tuned to match UNAJ PDF proportions
  const colWidths = [
    6,  // A: Proceso (vertical)
    16, // B: Actividad
    22, // C: Peligro
    12, // D: Tipo de Peligro
    22, // E: Riesgo
    4.5, // F: A
    4.5, // G: B
    4.5, // H: C
    4.5, // I: D
    5.5, // J: IP
    4.5, // K: IS
    5.5, // L: IR
    13, // M: Nivel Actual
    4.5, // N: Eliminacion
    4.5, // O: Sustitucion
    4.5, // P: Ingenieria
    4.5, // Q: Administrativos
    4.5, // R: EPP
    32, // S: Medida de Control Propuesta
    4.5, // T: A res
    4.5, // U: B res
    4.5, // V: C res
    4.5, // W: D res
    5.5, // X: IP res
    4.5, // Y: IS res
    5.5, // Z: IR res
    13, // AA: Nivel Residual
    20, // AB: Responsable
  ];

  const colsXml = colWidths
    .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
    .join('');

  const mergesXml = merges.map((ref) => `<mergeCell ref="${ref}"/>`).join('');
  const lastRow = Math.max(startDataRow, startDataRow + rows.length - 1);
  const levels = ['Trivial', 'Tolerable', 'Moderado', 'Importante', 'Intolerable'];
  const conditional = (column: string) => `<conditionalFormatting sqref="${column}12:${column}${lastRow}">${levels.map((level, index) => `<cfRule type="expression" dxfId="${index}" priority="${index + 1}"><formula>${column}12=&quot;${level}&quot;</formula></cfRule>`).join('')}</conditionalFormatting>`;

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
  <dimension ref="A1:AB${lastRow}"/>
  <sheetViews>
    <sheetView workbookViewId="0">
      <pane ySplit="11" topLeftCell="A12" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="18"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml.join('')}</sheetData>
  <mergeCells count="${merges.length}">${mergesXml}</mergeCells>
  ${conditional('M')}${conditional('AA')}
  <pageMargins left="0.25" right="0.25" top="0.4" bottom="0.4" header="0.2" footer="0.2"/>
  <pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;
}

function controlNames(value: IpercMatrix['rows'][number]['controles'] | undefined): string {
  if (!value) return 'Sin registro';
  const labels = [
    value.eliminacion && 'Eliminación',
    value.sustitucion && 'Sustitución',
    value.ingenieria && 'Ingeniería',
    value.administrativos && 'Administrativos',
    value.epp && 'EPP',
  ].filter(Boolean);
  return labels.length ? labels.join(', ') : 'Ninguno registrado';
}

function buildTrackingSheetXml(matrix: IpercMatrix): string {
  const headers = ['ID', 'Proceso', 'Actividad', 'Peligro', 'Riesgo', 'Consecuencia', 'Sustento actual', 'Controles existentes', 'Controles propuestos', 'Medida propuesta', 'Implementados', 'Verificados', 'Evidencia', 'Fecha verificación', 'Sustento residual', 'Estado residual'];
  const rows = [
    renderRow(1, [{ col: 1, value: 'ORIGEN DE DATOS', style: STYLE.EMPLOYER_LABEL }, { col: 2, value: matrix.origenDatos || 'Pendiente de identificar', style: STYLE.CELL_LEFT }]),
    renderRow(2, [{ col: 1, value: 'VALIDACIÓN', style: STYLE.EMPLOYER_LABEL }, { col: 2, value: matrix.notaValidacion || 'Pendiente', style: STYLE.CELL_LEFT }]),
    renderRow(3, [{ col: 1, value: 'APROBACIÓN', style: STYLE.EMPLOYER_LABEL }, { col: 2, value: matrix.aprobadoPor ? `${matrix.aprobadoPor} - ${matrix.fechaAprobacion || ''}` : 'Sin aprobación documentada', style: STYLE.CELL_LEFT }]),
    renderRow(4, headers.map((value, index) => ({ col: index + 1, value, style: STYLE.GOLD_HEADER })), 42),
  ];
  matrix.rows.forEach((row, index) => {
    const values = [row.id, row.proceso, row.actividad, row.peligro, row.riesgo, row.consecuencia || 'Pendiente', row.justificacionActual || 'Pendiente', row.controlesExistentes && Object.values(row.controlesExistentes).some(Boolean) ? controlNames(row.controlesExistentes) : 'Sin información verificada', controlNames(row.controles), row.medidaControlPropuesta, controlNames(row.controlesImplementados), controlNames(row.controlesVerificados), row.evidenciaControl || '', row.fechaVerificacion || '', row.justificacionResidual || '', row.residualEvaluado ? (row.residualVerificado ? 'Verificado' : 'Estimado') : 'Pendiente de reevaluación'];
    rows.push(renderRow(index + 5, values.map((value, col) => ({ col: col + 1, value, style: STYLE.CELL_LEFT })), 72));
  });
  const last = Math.max(5, matrix.rows.length + 4);
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:P${last}"/>
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <cols>${headers.map((_, index) => `<col min="${index + 1}" max="${index + 1}" width="${index === 9 ? 45 : 25}" customWidth="1"/>`).join('')}</cols>
  <sheetData>${rows.join('')}</sheetData>
</worksheet>`;
}

/**
 * Generates a styled .xlsx file based on the UNAJ SST-FT-003 IPERC layout.
 */
export async function generateIpercExcelBase64(matrix: IpercMatrix): Promise<string> {
  const zip = new JSZip();

  const safeSheetName = `IPERC ${matrix.areaCodigo || 'UNAJ'}`
    .replace(/[\\/?*[\]:]/g, '')
    .slice(0, 31);

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
  );

  zip.file(
    'xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="${xmlEscape(safeSheetName)}" sheetId="1" r:id="rId1"/>
    <sheet name="Seguimiento" sheetId="2" r:id="rId3"/>
  </sheets>
</workbook>`
  );

  zip.file(
    'xl/_rels/workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
</Relationships>`
  );

  zip.file('xl/styles.xml', buildStylesXml());
  zip.file('xl/worksheets/sheet1.xml', buildSheetXml(matrix));
  zip.file('xl/worksheets/sheet2.xml', buildTrackingSheetXml(matrix));

  return zip.generateAsync({ type: 'base64', compression: 'DEFLATE' });
}

export function buildExcelFilename(matrix: IpercMatrix): string {
  const cleanArea = (matrix.areaCodigo || matrix.areaNombre)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
  return `MATRIZ_IPERC_UNAJ_${cleanArea || 'AREA'}.xlsx`;
}
