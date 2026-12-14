import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { evaluateRisk } from '../../constants/rm050';
import { COLORS, SHADOWS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { getMatrixRiskSummary, useIperc } from '../../context/IpercContext';
import { ROLE_META } from '../../data/users';
import { useResponsive } from '../../hooks/useResponsive';
import { IpercMatrix } from '../../types/iperc';
import { exportMatrixToExcel } from '../../utils/exportExcel';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'UN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { matrices, profile } = useIperc();
  const { user, permissions, canAccessMatrix } = useAuth();
  const { isCompact, isTablet, horizontalPadding, contentMaxWidth } = useResponsive();
  const [exportingId, setExportingId] = useState<string | null>(null);

  const displayName = user?.nombre ?? profile.nombre;
  const roleMeta = user ? ROLE_META[user.role] : ROLE_META.admin;

  const visibleMatrices = useMemo(
    () => matrices.filter((m) => canAccessMatrix(m.id)),
    [matrices, canAccessMatrix]
  );

  const visibleStats = useMemo(() => {
    let totalRows = 0;
    let criticalCount = 0;
    let residualReducedCount = 0;
    for (const m of visibleMatrices) {
      for (const r of m.rows) {
        totalRows++;
        const actual = evaluateRisk(r.evaluacionActual);
        const residual = evaluateRisk(r.evaluacionResidual);
        if (actual.level === 'Importante' || actual.level === 'Intolerable') {
          criticalCount++;
        }
        if (r.residualEvaluado && r.residualVerificado && residual.ir < actual.ir) {
          residualReducedCount++;
        }
      }
    }
    return {
      totalMatrices: visibleMatrices.length,
      totalRows,
      criticalCount,
      residualReducedCount,
    };
  }, [visibleMatrices]);

  const handleQuickExport = async (matrix: IpercMatrix) => {
    try {
      setExportingId(matrix.id);
      const res = await exportMatrixToExcel(matrix);
      Alert.alert('Excel generado', `${res.filename} listo para compartir.`);
    } catch (e) {
      Alert.alert('Error al exportar', String(e));
    } finally {
      setExportingId(null);
    }
  };

  return (
    <View style={styles.root}>
      {/* Compact Institutional Header */}
      <LinearGradient
        colors={['#071A40', COLORS.primaryDark, COLORS.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 14 }]}
      >
        <View style={styles.headerRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(displayName)}</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName} numberOfLines={1}>
              {displayName}
            </Text>
          </View>
          <View style={[styles.rolePill, { backgroundColor: roleMeta.bg }]}>
            <Text style={[styles.rolePillText, { color: roleMeta.color }]}>
              {roleMeta.shortLabel}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom: insets.bottom + 108,
            paddingHorizontal: horizontalPadding,
            maxWidth: contentMaxWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {user?.role === 'visor' && (
          <View style={styles.readOnlyBanner}>
            <MaterialIcons name="visibility" size={16} color="#334155" />
            <Text style={styles.readOnlyText}>Modo solo lectura</Text>
          </View>
        )}

        {/* KPI Cards */}
        <View style={[styles.kpiRow, isCompact && styles.kpiRowWrap]}>
          <View style={[styles.kpiCard, isCompact && styles.kpiCardCompact]}>
            <Text style={[styles.kpiValue, { color: COLORS.primary }]}>
              {visibleStats.totalMatrices}
            </Text>
            <Text style={styles.kpiLabel}>
              {visibleStats.totalMatrices === 1 ? 'Área' : 'Áreas'}
            </Text>
          </View>
          <View style={[styles.kpiCard, isCompact && styles.kpiCardCompact]}>
            <Text style={[styles.kpiValue, { color: COLORS.text }]}>
              {visibleStats.totalRows}
            </Text>
            <Text style={styles.kpiLabel}>Registros</Text>
          </View>
          <View style={[styles.kpiCard, isCompact && styles.kpiCardCompact]}>
            <Text style={[styles.kpiValue, { color: COLORS.danger }]}>
              {visibleStats.criticalCount}
            </Text>
            <Text style={styles.kpiLabel}>Import./Intol.</Text>
          </View>
          <View style={[styles.kpiCard, isCompact && styles.kpiCardCompact]}>
            <Text style={[styles.kpiValue, { color: COLORS.success }]}>
              {visibleStats.residualReducedCount}
            </Text>
            <Text style={styles.kpiLabel}>Reducción verificada</Text>
          </View>
        </View>

        {visibleMatrices.some((matrix) => matrix.origenDatos && matrix.origenDatos !== 'Registro del evaluador') && (
          <Text style={{ color: COLORS.textMuted, fontSize: 12, marginTop: 8 }}>
            Los indicadores incluyen ejemplos pendientes de validación. Una reducción cuenta solo cuando se verificó.
          </Text>
        )}

        {/* Quick Actions */}
        {(permissions.canCreateArea || permissions.canEditRows) && (
          <View style={styles.quickActions}>
            {permissions.canCreateArea && (
              <TouchableOpacity
                style={styles.quickBtnPrimary}
                activeOpacity={0.85}
                onPress={() => router.push('/new-area')}
              >
                <MaterialIcons name="add-business" size={19} color={COLORS.white} />
                <Text style={styles.quickBtnPrimaryText}>Nueva Área</Text>
              </TouchableOpacity>
            )}
            {permissions.canEditRows && (
              <TouchableOpacity
                style={styles.quickBtnSecondary}
                activeOpacity={0.85}
                onPress={() => router.push('/evaluate')}
              >
                <MaterialIcons name="playlist-add-check" size={19} color={COLORS.primary} />
                <Text style={styles.quickBtnSecondaryText}>Evaluar Peligro</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Matrices List */}
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>
            {user?.role === 'evaluador' ? 'Mis Áreas' : 'Matrices IPERC'}
          </Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/modulos')}>
            <Text style={styles.seeAllText}>Módulos</Text>
          </TouchableOpacity>
        </View>

        {visibleMatrices.length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialIcons name="folder-open" size={38} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>Sin matrices registradas</Text>
          </View>
        ) : (
          <View style={isTablet ? styles.tabletGrid : undefined}>
          {visibleMatrices.map((matrix) => {
            const summary = getMatrixRiskSummary(matrix);
            const highCount = summary.Importante + summary.Intolerable;
            const isExporting = exportingId === matrix.id;

            return (
              <TouchableOpacity
                key={matrix.id}
                style={[styles.matrixCard, isTablet && styles.matrixCardTablet]}
                activeOpacity={0.88}
                onPress={() => router.push(`/matrix/${matrix.id}`)}
              >
                <View style={styles.matrixTopRow}>
                  <View style={styles.codeBadge}>
                    <Text style={styles.codeBadgeText}>
                      {matrix.areaCodigo || matrix.codigoFormato}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusPill,
                      matrix.estado === 'Aprobada'
                        ? styles.statusApproved
                        : matrix.estado === 'En revisión'
                        ? styles.statusReview
                        : styles.statusDraft,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        matrix.estado === 'Aprobada'
                          ? { color: '#15803D' }
                          : matrix.estado === 'En revisión'
                          ? { color: '#B45309' }
                          : { color: COLORS.textSecondary },
                      ]}
                    >
                      {matrix.estado}
                    </Text>
                  </View>
                </View>

                <Text style={styles.matrixTitle} numberOfLines={2}>
                  {matrix.areaNombre}
                </Text>
                <Text style={styles.matrixDept} numberOfLines={1}>
                  {matrix.departamento}
                </Text>

                <View style={styles.matrixMetaRow}>
                  <View style={styles.metaChip}>
                    <MaterialIcons name="warning-amber" size={13} color={COLORS.textSecondary} />
                    <Text style={styles.metaChipText}>{matrix.rows.length} peligros</Text>
                  </View>
                  {highCount > 0 && (
                    <View style={[styles.metaChip, { backgroundColor: COLORS.dangerSoft }]}>
                      <MaterialIcons name="priority-high" size={13} color={COLORS.danger} />
                      <Text style={[styles.metaChipText, { color: COLORS.danger }]}>
                        {highCount} prioritarios
                      </Text>
                    </View>
                  )}
                  <View style={styles.metaChip}>
                    <MaterialIcons name="calendar-today" size={12} color={COLORS.textMuted} />
                    <Text style={styles.metaChipText}>{matrix.fecha}</Text>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <TouchableOpacity
                    style={styles.excelMiniBtn}
                    onPress={() => handleQuickExport(matrix)}
                    disabled={isExporting}
                  >
                    {isExporting ? (
                      <ActivityIndicator size="small" color={COLORS.success} />
                    ) : (
                      <MaterialIcons name="table-view" size={15} color={COLORS.success} />
                    )}
                    <Text style={styles.excelMiniBtnText}>
                      {isExporting ? 'Generando...' : 'Excel'}
                    </Text>
                  </TouchableOpacity>

                  <View style={styles.openLink}>
                    <Text style={styles.openLinkText}>Ver detalle</Text>
                    <MaterialIcons name="chevron-right" size={18} color={COLORS.primary} />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: COLORS.white, fontWeight: '800', fontSize: 15 },
  headerInfo: { flex: 1 },
  greeting: { color: '#CBD5E1', fontSize: 11.5, fontWeight: '600' },
  userName: { color: COLORS.white, fontSize: 16, fontWeight: '800' },
  rolePill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  rolePillText: { fontSize: 11, fontWeight: '800' },
  scrollContent: { paddingHorizontal: 18, paddingTop: 16 },
  readOnlyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 12,
    alignSelf: 'flex-start',
  },
  readOnlyText: { fontSize: 12, color: '#334155', fontWeight: '700' },
  kpiRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  kpiRowWrap: { flexWrap: 'wrap' },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  kpiCardCompact: {
    flex: 0,
    width: '48%',
  },
  tabletGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  matrixCardTablet: {
    width: '48.5%',
  },
  kpiValue: { fontSize: 20, fontWeight: '900' },
  kpiLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 2, fontWeight: '600' },
  quickActions: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  quickBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 14,
    ...SHADOWS.card,
  },
  quickBtnPrimaryText: { color: COLORS.white, fontWeight: '700', fontSize: 13.5 },
  quickBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primarySoft,
    paddingVertical: 13,
    borderRadius: 14,
    ...SHADOWS.card,
  },
  quickBtnSecondaryText: { color: COLORS.primary, fontWeight: '700', fontSize: 13.5 },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  listTitle: { fontSize: 16.5, fontWeight: '800', color: COLORS.text },
  seeAllText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  matrixCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  matrixTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  codeBadge: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  codeBadgeText: { color: COLORS.primary, fontWeight: '800', fontSize: 12 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  statusApproved: { backgroundColor: '#DCFCE7' },
  statusReview: { backgroundColor: '#FEF3C7' },
  statusDraft: { backgroundColor: '#F1F5F9' },
  statusText: { fontSize: 11, fontWeight: '700' },
  matrixTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginBottom: 3 },
  matrixDept: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 10 },
  matrixMetaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  metaChipText: { fontSize: 11.5, fontWeight: '600', color: COLORS.textSecondary },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingTop: 10,
  },
  excelMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
  },
  excelMiniBtnText: { color: '#008740', fontSize: 12, fontWeight: '700' },
  openLink: { flexDirection: 'row', alignItems: 'center' },
  openLinkText: { color: COLORS.primary, fontSize: 12.5, fontWeight: '700' },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
});
