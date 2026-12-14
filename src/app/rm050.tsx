import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RiskBadge } from '../components/RiskBadge';
import { RISK_LEVEL_GUIDE, RM050_CRITERIA } from '../constants/rm050';
import { COLORS, SHADOWS } from '../constants/theme';
import { useResponsive } from '../hooks/useResponsive';

export default function Rm050Screen() {
  const insets = useSafeAreaInsets();
  const { horizontalPadding, contentMaxWidth } = useResponsive();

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
            <Text style={styles.eyebrow}>Metodología Oficial SGSST - UNAJ</Text>
            <Text style={styles.title}>Criterios RM 050-2013-TR</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: insets.bottom + 32,
            paddingHorizontal: horizontalPadding,
            maxWidth: contentMaxWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formulaCard}>
          <Text style={styles.formulaTitle}>Fórmula de Cálculo IPERC (Método 2)</Text>
          <Text style={styles.formulaLine}>IP (Probabilidad) = A + B + C + D  (4 a 12)</Text>
          <Text style={styles.formulaLine}>IR (Índice de Riesgo) = IP × IS  (4 a 36)</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Niveles de Riesgo y Criterios de Acción</Text>
          {RISK_LEVEL_GUIDE.map((item) => (
            <View key={item.level} style={styles.levelRow}>
              <View style={styles.levelHeader}>
                <RiskBadge level={item.level} />
                <Text style={styles.rangeText}>IR: {item.range}</Text>
              </View>
              <Text style={styles.actionText}>{item.action}</Text>
            </View>
          ))}
        </View>

        {RM050_CRITERIA.map((crit) => (
          <View key={crit.key} style={styles.card}>
            <View style={styles.critHeader}>
              <View style={styles.codePill}>
                <Text style={styles.codeText}>{crit.code}</Text>
              </View>
              <Text style={styles.critTitle}>{crit.title}</Text>
            </View>
            {crit.options.map((opt) => (
              <View key={opt.value} style={styles.optRow}>
                <View style={styles.optNum}>
                  <Text style={styles.optNumText}>{opt.value}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.optLabel}>{opt.label}</Text>
                  <Text style={styles.optDetail}>{opt.detail}</Text>
                </View>
              </View>
            ))}
          </View>
        ))}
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
  formulaCard: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: 16,
    padding: 15,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  formulaTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 6,
  },
  formulaLine: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 2,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 15,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  levelRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  rangeText: { fontSize: 12.5, fontWeight: '800', color: COLORS.text },
  actionText: { fontSize: 12.5, color: COLORS.textSecondary, lineHeight: 18 },
  critHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  codePill: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
  },
  codeText: { color: COLORS.white, fontWeight: '800', fontSize: 12 },
  critTitle: { fontSize: 14, fontWeight: '800', color: COLORS.text, flex: 1 },
  optRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 6,
  },
  optNum: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optNumText: { fontWeight: '800', color: COLORS.primary, fontSize: 13 },
  optLabel: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  optDetail: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
});
