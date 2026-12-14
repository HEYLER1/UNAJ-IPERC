import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HazardTypeChip } from '../components/RiskBadge';
import { COLORS, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { HAZARD_CATALOG } from '../data/seedMatrices';
import { useResponsive } from '../hooks/useResponsive';

export default function CatalogScreen() {
  const insets = useSafeAreaInsets();
  const { permissions } = useAuth();
  const { horizontalPadding, contentMaxWidth } = useResponsive();
  const [query, setQuery] = useState('');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HAZARD_CATALOG;
    return HAZARD_CATALOG.filter(
      (i) =>
        i.tipoPeligro.toLowerCase().includes(q) ||
        i.peligro.toLowerCase().includes(q) ||
        i.riesgo.toLowerCase().includes(q)
    );
  }, [query]);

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
            <Text style={styles.eyebrow}>Ejemplos para evaluación</Text>
            <Text style={styles.title}>Catálogo de Peligros</Text>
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
        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={20} color={COLORS.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Filtrar por químico, locativo, eléctrico..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
        </View>

        {items.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardTop}>
              <HazardTypeChip type={item.tipoPeligro} />
            </View>
            <Text style={styles.peligroTitle}>{item.peligro}</Text>
            <Text style={styles.riesgoText}>
              <Text style={styles.bold}>Riesgo: </Text>
              {item.riesgo}
            </Text>
            <Text style={styles.riesgoText}>
              <Text style={styles.bold}>Consecuencia posible: </Text>
              {item.consecuencia}
            </Text>
            <Text style={styles.controlText}>
              <Text style={styles.bold}>Controles propuestos: </Text>
              {item.medidaSugerida}
            </Text>

            {permissions.canEditRows && (
              <TouchableOpacity
                style={styles.useBtn}
                onPress={() =>
                  router.push({
                    pathname: '/evaluate',
                    params: { catalogId: item.id },
                  })
                }
              >
                <MaterialIcons name="add-task" size={17} color={COLORS.primary} />
                <Text style={styles.useBtnText}>Usar en Evaluación IPERC</Text>
              </TouchableOpacity>
            )}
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  cardTop: { marginBottom: 8 },
  peligroTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 6,
  },
  riesgoText: { fontSize: 12.5, color: COLORS.textSecondary, lineHeight: 18, marginBottom: 4 },
  controlText: { fontSize: 12.5, color: COLORS.textSecondary, lineHeight: 18, marginBottom: 10 },
  bold: { fontWeight: '700', color: COLORS.text },
  useBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    paddingVertical: 10,
    borderRadius: 10,
  },
  useBtnText: { color: COLORS.primary, fontWeight: '800', fontSize: 13 },
});
