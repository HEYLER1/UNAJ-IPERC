import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HazardTypeChip, RiskBadge } from '../../components/RiskBadge';
import { evaluateRisk } from '../../constants/rm050';
import { COLORS, SHADOWS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { getMatrixRiskSummary, useIperc, useMatrix } from '../../context/IpercContext';
import { useResponsive } from '../../hooks/useResponsive';
import { RiskLevel } from '../../types/iperc';
import { buildExcelFilename } from '../../utils/excelGenerator';
import { exportMatrixToExcel } from '../../utils/exportExcel';

type DetailTab = 'matriz' | 'resumen' | 'excel';
const FILTER_OPTIONS: ('Todos' | RiskLevel)[] = [
  'Todos',
  'Intolerable',
  'Importante',
  'Moderado',
  'Tolerable',
  'Trivial',
];

export default function MatrixDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const matrix = useMatrix(id);
  const { deleteRow, updateMatrix, deleteMatrix } = useIperc();
  const { permissions, user, canAccessMatrix } = useAuth();
  const { isCompact, horizontalPadding, contentMaxWidth } = useResponsive();

  const [activeTab, setActiveTab] = useState<DetailTab>('matriz');
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<'Todos' | RiskLevel>('Todos');
  const [exporting, setExporting] = useState(false);

  const summary = useMemo(
    () => (matrix ? getMatrixRiskSummary(matrix) : null),
    [matrix]
  );

  const filteredRows = useMemo(() => {
    if (!matrix) return [];
    const q = search.trim().toLowerCase();
    return matrix.rows.filter((row) => {
      const actual = evaluateRisk(row.evaluacionActual);
      if (riskFilter !== 'Todos' && actual.level !== riskFilter) return false;
      if (!q) return true;
      return (
        row.proceso.toLowerCase().includes(q) ||
        row.actividad.toLowerCase().includes(q) ||
        row.peligro.toLowerCase().includes(q) ||
        row.tipoPeligro.toLowerCase().includes(q) ||
        row.riesgo.toLowerCase().includes(q)
      );
    });
  }, [matrix, search, riskFilter]);

  if (!matrix || !summary) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 12 }}>
          Matriz no encontrada
        </Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={() => router.back()}>
          <Text style={styles.primaryBtnText}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }
  if (!canAccessMatrix(matrix.id)) {
    return <View style={[styles.root, { padding: 24 }]}><Text style={styles.infoText}>No tienes acceso a esta matriz.</Text></View>;
  }

  const handleExport = async () => {
    try {
      setExporting(true);
      const res = await exportMatrixToExcel(matrix);
      Alert.alert(
        'Excel UNAJ Generado',
        `Se generó "${res.filename}" con el formato ${matrix.codigoFormato} para ${matrix.areaNombre}. Revisa la hoja Seguimiento antes de usarlo institucionalmente.`
      );
    } catch (e) {
      Alert.alert('Error al exportar', String(e));
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteRow = (rowId: string, peligro: string) => {
    Alert.alert('Eliminar registro', `¿Eliminar el peligro "${peligro}" de esta matriz?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => deleteRow(matrix.id, rowId),
      },
    ]);
  };

  const handleStatusAction = () => {
    const ready = matrix.rows.length > 0 && matrix.rows.every((row) =>
      row.consecuencia?.trim() && row.justificacionActual?.trim() && !row.justificacionActual.startsWith('Puntaje precargado') && !row.justificacionActual.startsWith('A–D ilustrativos')
    );
    if (matrix.estado !== 'Aprobada' && !ready) {
      Alert.alert('Evaluación pendiente', 'Antes de enviar o aprobar, completa consecuencia y sustento de puntajes en todos los registros.');
      return;
    }
    if (permissions.canApproveMatrix) {
      const nextStatus =
        matrix.estado === 'Borrador'
          ? 'En revisión'
          : matrix.estado === 'En revisión'
          ? 'Aprobada'
          : 'Borrador';
      if (nextStatus === 'Aprobada' && matrix.origenDatos !== 'Registro del evaluador') {
        Alert.alert('Validación institucional pendiente', 'Los ejemplos no pueden figurar como aprobados. Registra una evaluación real con sustento antes de aprobarla.');
        return;
      }
      updateMatrix(matrix.id, {
        estado: nextStatus,
        aprobadoPor: nextStatus === 'Aprobada' ? user?.nombre : undefined,
        fechaAprobacion: nextStatus === 'Aprobada' ? new Date().toISOString() : undefined,
      });
      return;
    }
    if (permissions.canSubmitReview && matrix.estado === 'Borrador') {
      updateMatrix(matrix.id, { estado: 'En revisión' });
      Alert.alert(
        'Enviada a Revisión',
        'La matriz fue enviada al Administrador SST para su aprobación.'
      );
    }
  };

  const handleDeleteMatrix = () => {
    Alert.alert(
      'Eliminar Matriz IPERC',
      `¿Seguro que deseas eliminar la matriz "${matrix.areaNombre}" y todos sus peligros?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            await deleteMatrix(matrix.id);
            router.replace('/(tabs)');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.root}>
      {/* Top Navy Header */}
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={22} color={COLORS.white} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerCode}>
              {matrix.areaCodigo || matrix.codigoFormato} • v{matrix.version}
            </Text>
            <Text style={styles.headerTitle} numberOfLines={2}>
              {matrix.areaNombre}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.exportHeaderBtn}
            onPress={handleExport}
            disabled={exporting}
          >
            {exporting ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <MaterialIcons name="table-view" size={20} color={COLORS.white} />
            )}
          </TouchableOpacity>
        </View>

        {/* Segmented Tabs */}
        <View style={styles.tabsRow}>
          {(
            [
              { key: 'matriz', label: 'Peligros' },
              { key: 'resumen', label: 'Datos' },
              { key: 'excel', label: 'Excel' },
            ] as { key: DetailTab; label: string }[]
          ).map((t) => {
            const active = activeTab === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                style={[styles.tabPill, active && styles.tabPillActive]}
                onPress={() => setActiveTab(t.key)}
              >
                <Text style={[styles.tabPillText, active && styles.tabPillTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom: insets.bottom + 96,
            paddingHorizontal: horizontalPadding,
            maxWidth: contentMaxWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* KPI Summary Strip */}
        <View style={[styles.kpiStrip, isCompact && { flexWrap: 'wrap' }]}>
          <View style={[styles.kpiItem, isCompact && { flex: 0, width: '48%' }]}>
            <Text style={[styles.kpiNum, { color: COLORS.text }]}>{matrix.rows.length}</Text>
            <Text style={styles.kpiLbl}>Total</Text>
          </View>
          <View style={[styles.kpiItem, isCompact && { flex: 0, width: '48%' }]}>
            <Text style={[styles.kpiNum, { color: COLORS.danger }]}>
              {summary.Importante + summary.Intolerable}
            </Text>
            <Text style={styles.kpiLbl}>Import./Intol.</Text>
          </View>
          <View style={[styles.kpiItem, isCompact && { flex: 0, width: '48%' }]}>
            <Text style={[styles.kpiNum, { color: '#CA8A04' }]}>{summary.Moderado}</Text>
            <Text style={styles.kpiLbl}>Moderado</Text>
          </View>
          <View style={[styles.kpiItem, isCompact && { flex: 0, width: '48%' }]}>
            <Text style={[styles.kpiNum, { color: COLORS.success }]}>
              {summary.Tolerable + summary.Trivial}
            </Text>
            <Text style={styles.kpiLbl}>Toler./Triv.</Text>
          </View>
        </View>

        {activeTab === 'matriz' && (
          <>
            {/* Search Box */}
            <View style={styles.searchBox}>
              <MaterialIcons name="search" size={19} color={COLORS.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Buscar actividad, peligro, tipo..."
                placeholderTextColor={COLORS.textMuted}
                style={styles.searchInput}
              />
            </View>

            {/* Filter Chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = riskFilter === opt;
                return (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                    onPress={() => setRiskFilter(opt)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        active && styles.filterChipTextActive,
                      ]}
                    >
                      {opt}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Rows */}
            {filteredRows.length === 0 ? (
              <View style={styles.emptyBox}>
                <MaterialIcons name="playlist-add" size={38} color={COLORS.textMuted} />
                <Text style={styles.emptyTitle}>No hay peligros en esta vista</Text>
                <Text style={styles.emptySubtitle}>
                  Usa el botón &quot;+ Agregar Peligro&quot; para registrar riesgos en esta área.
                </Text>
              </View>
            ) : (
              filteredRows.map((row) => {
                const actual = evaluateRisk(row.evaluacionActual);
                const residual = evaluateRisk(row.evaluacionResidual);
                const activeControls = [
                  row.controles.eliminacion && 'Elim.',
                  row.controles.sustitucion && 'Sust.',
                  row.controles.ingenieria && 'Ing.',
                  row.controles.administrativos && 'Admin.',
                  row.controles.epp && 'EPP',
                ].filter(Boolean) as string[];

                return (
                  <View key={row.id} style={styles.rowCard}>
                    <View style={styles.rowTop}>
                      <View style={{ flex: 1, gap: 4 }}>
                        <Text style={styles.procesoTag}>{row.proceso.toUpperCase()}</Text>
                        <Text style={styles.actividadTitle}>{row.actividad}</Text>
                      </View>
                      <HazardTypeChip type={row.tipoPeligro} />
                    </View>

                    <View style={styles.infoBlock}>
                      <Text style={styles.infoLabel}>Peligro:</Text>
                      <Text style={styles.infoText}>{row.peligro}</Text>
                    </View>
                    <View style={styles.infoBlock}>
                      <Text style={styles.infoLabel}>Riesgo:</Text>
                      <Text style={styles.infoText}>{row.riesgo}</Text>
                    </View>
                    <View style={styles.infoBlock}>
                      <Text style={styles.infoLabel}>Consecuencia:</Text>
                      <Text style={styles.infoText}>{row.consecuencia || 'Pendiente de separar'}</Text>
                    </View>

                    {/* Actual -> Residual Comparison */}
                    <View style={styles.riskCompare}>
                      <View style={styles.riskCol}>
                        <Text style={styles.riskColTitle}>{matrix.origenDatos === 'Registro del evaluador' ? 'Actual' : 'Actual referencial'}</Text>
                        <RiskBadge level={actual.level} score={actual.ir} compact />
                      </View>
                      <MaterialIcons name="arrow-forward" size={18} color={COLORS.textMuted} />
                      <View style={styles.riskCol}>
                        <Text style={styles.riskColTitle}>{row.residualEvaluado ? `Residual ${row.residualVerificado ? 'verificado' : 'estimado'}` : 'Residual pendiente'}</Text>
                        {row.residualEvaluado && <RiskBadge level={residual.level} score={residual.ir} compact />}
                      </View>
                    </View>

                    {/* Controls */}
                    <View style={styles.controlsBox}>
                      <Text style={styles.infoLabel}>Controles propuestos:</Text>
                      <View style={styles.controlChips}>
                        {activeControls.map((c) => (
                          <View key={c} style={styles.ctrlPill}>
                            <Text style={styles.ctrlPillText}>{c}</Text>
                          </View>
                        ))}
                      </View>
                      <Text style={styles.controlDesc} numberOfLines={3}>
                        {row.medidaControlPropuesta}
                      </Text>
                      <Text style={styles.infoLabel}>Existentes: {Object.values(row.controlesExistentes ?? {}).some(Boolean) ? Object.values(row.controlesExistentes ?? {}).filter(Boolean).length : 'sin información verificada'} · Implementados: {Object.values(row.controlesImplementados ?? {}).filter(Boolean).length} · Verificados: {Object.values(row.controlesVerificados ?? {}).filter(Boolean).length}</Text>
                      <Text style={styles.infoLabel}>Sustento actual: {row.justificacionActual || 'Pendiente'}</Text>
                      {row.justificacionResidual ? <Text style={styles.infoLabel}>Cambio residual: {row.justificacionResidual}</Text> : null}
                    </View>

                    {/* Row Actions (role-aware) */}
                    {permissions.canEditRows && (
                      <View style={styles.rowActions}>
                        <TouchableOpacity
                          style={styles.rowActionBtn}
                          onPress={() =>
                            router.push({
                              pathname: '/evaluate',
                              params: { matrixId: matrix.id, rowId: row.id },
                            })
                          }
                        >
                          <MaterialIcons name="edit" size={16} color={COLORS.primary} />
                          <Text style={styles.rowActionText}>Editar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.rowActionBtn}
                          onPress={() => handleDeleteRow(row.id, row.peligro)}
                        >
                          <MaterialIcons name="delete-outline" size={16} color={COLORS.danger} />
                          <Text style={[styles.rowActionText, { color: COLORS.danger }]}>
                            Eliminar
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </>
        )}

        {activeTab === 'resumen' && (
          <View style={styles.detailCard}>
            <Text style={styles.detailCardTitle}>Datos Generales del Formato UNAJ</Text>
            <InfoRow label="Código Formato" value={matrix.codigoFormato} />
            <InfoRow label="Código Protocolo" value={matrix.codigoProtocolo || '—'} />
            <InfoRow label="Versión / Fecha" value={`v${matrix.version} • ${matrix.fecha}`} />
            <InfoRow label="N° Registro" value={matrix.numeroRegistro || '—'} />
            <InfoRow label="Departamento / E.P." value={matrix.departamento} />
            <InfoRow label="Área Evaluada" value={`${matrix.areaNombre} (${matrix.areaCodigo})`} />
            <InfoRow label="Responsable General" value={matrix.responsableGeneral} />
            <InfoRow label="Origen de datos" value={matrix.origenDatos || 'Pendiente de identificar'} />
            <InfoRow label="Validación" value={matrix.notaValidacion || 'Pendiente'} />
            <InfoRow label="Aprobación" value={matrix.aprobadoPor ? `${matrix.aprobadoPor} · ${matrix.fechaAprobacion ?? ''}` : 'Sin aprobación documentada'} />
            <InfoRow label="Razón Social" value={matrix.empleador.razonSocial} />
            <InfoRow label="RUC" value={matrix.empleador.ruc} />
            <InfoRow label="Domicilio" value={matrix.empleador.domicilio} />
            <InfoRow label="Actividad Económica" value={matrix.empleador.actividadEconomica} />

            {(permissions.canApproveMatrix ||
              (permissions.canSubmitReview && matrix.estado === 'Borrador') ||
              permissions.canDeleteArea) && (
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
                {(permissions.canApproveMatrix ||
                  (permissions.canSubmitReview && matrix.estado === 'Borrador')) && (
                  <TouchableOpacity
                    style={[styles.primaryBtn, { flex: 1 }]}
                    onPress={handleStatusAction}
                  >
                    <MaterialIcons
                      name={permissions.canApproveMatrix ? 'verified' : 'send'}
                      size={18}
                      color={COLORS.white}
                    />
                    <Text style={styles.primaryBtnText}>
                      {permissions.canApproveMatrix
                        ? `Estado: ${matrix.estado} (Cambiar)`
                        : 'Enviar a Revisión SST'}
                    </Text>
                  </TouchableOpacity>
                )}
                {permissions.canDeleteArea && (
                  <TouchableOpacity style={styles.deleteMatrixBtn} onPress={handleDeleteMatrix}>
                    <MaterialIcons name="delete" size={20} color={COLORS.danger} />
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        )}

        {activeTab === 'excel' && (
          <View style={styles.detailCard}>
            <View style={styles.excelPreviewBanner}>
              <Text style={styles.excelBannerTitle}>UNIVERSIDAD NACIONAL DE JULIACA</Text>
              <Text style={styles.excelBannerSub}>
                IDENTIFICACIÓN DE PELIGROS, EVALUACIÓN DE RIESGOS Y MEDIDAS DE CONTROL
              </Text>
              <View style={styles.excelMetaStrip}>
                <Text style={styles.excelMetaText}>CÓDIGO: {matrix.codigoFormato}</Text>
                <Text style={styles.excelMetaText}>RUC: {matrix.empleador.ruc}</Text>
              </View>
              <View style={styles.excelAreaBar}>
                <Text style={styles.excelAreaBarText}>
                  MATRIZ IPERC - {matrix.areaNombre.toUpperCase()} ({matrix.areaCodigo})
                </Text>
              </View>
            </View>

            <Text style={styles.excelSpecTitle}>Estructura incluida en el archivo .xlsx:</Text>
            <View style={styles.specList}>
              <SpecItem text="Encabezado oficial UNAJ + Datos del Empleador Principal" />
              <SpecItem text="28 columnas IPERC y hoja adicional de seguimiento y validación" />
              <SpecItem text="Encabezados verticales rotados (90°) y celdas combinadas por Proceso y Actividad" />
              <SpecItem text="Fórmulas Excel activas: IP = SUM(A:D) e IR = IP * IS" />
              <SpecItem text="Colores oficiales por Nivel de Riesgo (Verde, Amarillo, Rojo)" />
              <SpecItem text={`Archivo: ${buildExcelFilename(matrix)} (${matrix.rows.length} filas)`} />
            </View>

            <TouchableOpacity
              style={styles.excelPrimaryBtn}
              onPress={handleExport}
              disabled={exporting}
              activeOpacity={0.85}
            >
              {exporting ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <MaterialIcons name="file-download" size={22} color={COLORS.white} />
              )}
              <Text style={styles.excelPrimaryBtnText}>
                {exporting ? 'Generando archivo Excel...' : 'Generar y Compartir Excel (.xlsx)'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Floating Add Hazard Button (only for roles that can edit) */}
      {activeTab === 'matriz' && permissions.canEditRows && (
        <TouchableOpacity
          style={[styles.fab, { bottom: Math.max(insets.bottom, 16) + 12 }]}
          activeOpacity={0.88}
          onPress={() =>
            router.push({ pathname: '/evaluate', params: { matrixId: matrix.id } })
          }
        >
          <MaterialIcons name="add" size={22} color={COLORS.white} />
          <Text style={styles.fabText}>Agregar Peligro</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoRowLabel}>{label}</Text>
      <Text style={styles.infoRowValue}>{value}</Text>
    </View>
  );
}

function SpecItem({ text }: { text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
      <MaterialIcons name="check-circle" size={16} color={COLORS.success} style={{ marginTop: 2 }} />
      <Text style={{ flex: 1, fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 }}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCode: {
    color: '#FDE68A',
    fontSize: 11.5,
    fontWeight: '700',
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },
  exportHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  tabPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  tabPillActive: {
    backgroundColor: COLORS.white,
  },
  tabPillText: {
    color: '#DBEAFE',
    fontSize: 12.5,
    fontWeight: '700',
  },
  tabPillTextActive: {
    color: COLORS.primary,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  kpiStrip: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  kpiItem: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  kpiNum: {
    fontSize: 17,
    fontWeight: '800',
  },
  kpiLbl: {
    fontSize: 10.5,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.text,
  },
  filterRow: {
    gap: 8,
    paddingBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: COLORS.white,
  },
  rowCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  procesoTag: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: 0.4,
  },
  actividadTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.text,
  },
  infoBlock: {
    marginBottom: 5,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  infoText: {
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 18,
  },
  riskCompare: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 12,
    padding: 10,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  riskCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  riskColTitle: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  formulaText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  controlsBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  controlChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginBottom: 6,
  },
  ctrlPill: {
    backgroundColor: '#FDE68A',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ctrlPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#92400E',
  },
  controlDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  rowActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  rowActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rowActionText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  detailCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  detailCardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },
  infoRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  infoRowLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  infoRowValue: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 2,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  primaryBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 13.5,
  },
  deleteMatrixBtn: {
    width: 48,
    backgroundColor: COLORS.dangerSoft,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  excelPreviewBanner: {
    backgroundColor: '#002060',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  excelBannerTitle: {
    color: COLORS.white,
    fontWeight: '900',
    fontSize: 13,
    textAlign: 'center',
  },
  excelBannerSub: {
    color: '#DBEAFE',
    fontSize: 10.5,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 3,
  },
  excelMetaStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  excelMetaText: {
    color: '#FEF3C7',
    fontSize: 11,
    fontWeight: '700',
  },
  excelAreaBar: {
    marginTop: 8,
    backgroundColor: '#BF8F00',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  excelAreaBarText: {
    color: '#0F172A',
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'center',
  },
  excelSpecTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 10,
  },
  specList: {
    gap: 8,
    marginBottom: 18,
  },
  excelPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.success,
    paddingVertical: 15,
    borderRadius: 14,
    ...SHADOWS.card,
  },
  excelPrimaryBtnText: {
    color: COLORS.white,
    fontSize: 14.5,
    fontWeight: '800',
  },
  fab: {
    position: 'absolute',
    right: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 999,
    ...SHADOWS.floatingBar,
  },
  fabText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 13.5,
  },
  emptyBox: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptySubtitle: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
