import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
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
import { COLORS, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useIperc } from '../context/IpercContext';
import { useResponsive } from '../hooks/useResponsive';
import { IpercMatrix } from '../types/iperc';
import { buildExcelFilename } from '../utils/excelGenerator';
import { exportMatrixToExcel } from '../utils/exportExcel';

export default function ExportHubScreen() {
  const insets = useSafeAreaInsets();
  const { horizontalPadding, contentMaxWidth } = useResponsive();
  const { matrices } = useIperc();
  const { canAccessMatrix } = useAuth();
  const [exportingId, setExportingId] = useState<string | null>(null);
  const visibleMatrices = matrices.filter((m) => canAccessMatrix(m.id));

  const handleExport = async (matrix: IpercMatrix) => {
    try {
      setExportingId(matrix.id);
      const res = await exportMatrixToExcel(matrix);
      Alert.alert(
        'Excel Generado',
        `Archivo: ${res.filename}\nSe generó con el diseño oficial UNAJ (${matrix.codigoFormato}) para ${matrix.areaNombre}.`
      );
    } catch (e) {
      Alert.alert('Error al exportar', String(e));
    } finally {
      setExportingId(null);
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={22} color={COLORS.white} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>Formato Oficial UNAJ SST-FT-003</Text>
            <Text style={styles.title}>Exportar Matriz a Excel</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: insets.bottom + 30,
            paddingHorizontal: horizontalPadding,
            maxWidth: contentMaxWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.infoBanner}>
          <MaterialIcons name="table-chart" size={22} color={COLORS.success} />
          <Text style={styles.infoBannerText}>
            Selecciona el área evaluada para generar su archivo .xlsx con el encabezado institucional UNAJ, colores de riesgo y fórmulas automáticas.
          </Text>
        </View>

        {visibleMatrices.map((m) => {
          const busy = exportingId === m.id;
          return (
            <View key={m.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.codePill}>
                  <Text style={styles.codeText}>{m.areaCodigo || m.codigoFormato}</Text>
                </View>
                <Text style={styles.rowsCount}>{m.rows.length} peligros</Text>
              </View>

              <Text style={styles.areaTitle}>{m.areaNombre}</Text>
              <Text style={styles.deptText}>{m.departamento}</Text>
              <Text style={styles.filePreview}>{buildExcelFilename(m)}</Text>

              <TouchableOpacity
                style={styles.exportBtn}
                onPress={() => handleExport(m)}
                disabled={busy}
                activeOpacity={0.85}
              >
                {busy ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <MaterialIcons name="file-download" size={20} color={COLORS.white} />
                )}
                <Text style={styles.exportBtnText}>
                  {busy ? 'Generando .xlsx...' : 'Generar y Compartir Excel'}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: { color: '#FDE68A', fontSize: 11.5, fontWeight: '700' },
  title: { color: COLORS.white, fontSize: 19, fontWeight: '800' },
  content: { padding: 16 },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.successSoft,
    padding: 13,
    borderRadius: 14,
    marginBottom: 14,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12.5,
    color: '#065F46',
    lineHeight: 18,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  codePill: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  codeText: { color: COLORS.primary, fontWeight: '800', fontSize: 12 },
  rowsCount: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  areaTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginBottom: 2 },
  deptText: { fontSize: 12.5, color: COLORS.textSecondary, marginBottom: 6 },
  filePreview: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    fontFamily: 'Courier',
    marginBottom: 12,
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.success,
    paddingVertical: 13,
    borderRadius: 12,
  },
  exportBtnText: { color: COLORS.white, fontWeight: '800', fontSize: 14 },
});
