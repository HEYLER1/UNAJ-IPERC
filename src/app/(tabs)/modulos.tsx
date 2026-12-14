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
import { COLORS, SHADOWS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useIperc } from '../../context/IpercContext';
import { useResponsive } from '../../hooks/useResponsive';

interface ModuleItem {
  id: string;
  title: string;
  subtitle: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  iconBg: string;
  iconColor: string;
  visible: boolean;
  onPress: () => void;
}

export default function ModulosScreen() {
  const insets = useSafeAreaInsets();
  const { matrices } = useIperc();
  const { permissions, canAccessMatrix } = useAuth();
  const { isTablet, horizontalPadding, contentMaxWidth } = useResponsive();
  const [query, setQuery] = useState('');

  const visibleMatrices = useMemo(
    () => matrices.filter((m) => canAccessMatrix(m.id)),
    [matrices, canAccessMatrix]
  );

  const totalVisibleRows = useMemo(
    () => visibleMatrices.reduce((acc, m) => acc + m.rows.length, 0),
    [visibleMatrices]
  );

  const modules = useMemo<ModuleItem[]>(
    () =>
      [
        {
          id: 'nueva-area',
          title: 'Nueva Área',
          subtitle: 'Registrar laboratorio o ambiente',
          icon: 'add-business' as const,
          iconBg: '#E0E7FF',
          iconColor: '#3730A3',
          visible: permissions.canCreateArea,
          onPress: () => router.push('/new-area'),
        },
        {
          id: 'evaluar',
          title: 'Evaluar Peligro',
          subtitle: 'Calcular IP, IS e IR',
          icon: 'playlist-add-check' as const,
          iconBg: '#DCFCE7',
          iconColor: '#15803D',
          visible: permissions.canEditRows,
          onPress: () => router.push('/evaluate'),
        },
        {
          id: 'exportar',
          title: 'Exportar Excel',
          subtitle: 'Formato SST-FT-003',
          icon: 'table-view' as const,
          iconBg: '#E6F7EE',
          iconColor: '#008740',
          visible: permissions.canExportExcel,
          onPress: () => router.push('/export'),
        },
        {
          id: 'catalogo',
          title: 'Catálogo',
          subtitle: '8 tipos de peligro',
          icon: 'library-books' as const,
          iconBg: '#FEF3C7',
          iconColor: '#B45309',
          visible: true,
          onPress: () => router.push('/catalog'),
        },
        {
          id: 'rm050',
          title: 'Guía RM 050',
          subtitle: 'Escalas A, B, C, D e IS',
          icon: 'rule' as const,
          iconBg: '#FCE7F3',
          iconColor: '#BE185D',
          visible: true,
          onPress: () => router.push('/rm050'),
        },
        {
          id: 'matrices',
          title: 'Matrices',
          subtitle: `${visibleMatrices.length} ${visibleMatrices.length === 1 ? 'área' : 'áreas'} • ${totalVisibleRows} peligros`,
          icon: 'assignment' as const,
          iconBg: '#E0F2FE',
          iconColor: '#0369A1',
          visible: true,
          onPress: () => {
            if (visibleMatrices.length > 0) {
              router.push(`/matrix/${visibleMatrices[0].id}`);
            } else if (permissions.canCreateArea) {
              router.push('/new-area');
            }
          },
        },
      ].filter((m) => m.visible),
    [visibleMatrices, totalVisibleRows, permissions]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return modules;
    return modules.filter(
      (m) =>
        m.title.toLowerCase().includes(q) || m.subtitle.toLowerCase().includes(q)
    );
  }, [modules, query]);

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 14 }]}
      >
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Módulos</Text>
          <View style={styles.badgeCircle}>
            <MaterialIcons name="verified-user" size={20} color="#FDE68A" />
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
        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={20} color={COLORS.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar módulo..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <MaterialIcons name="close" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.grid}>
          {filtered.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.moduleCard, isTablet && { width: '31.5%' }]}
              activeOpacity={0.85}
              onPress={item.onPress}
            >
              <View style={[styles.iconBox, { backgroundColor: item.iconBg }]}>
                <MaterialIcons name={item.icon} size={24} color={item.iconColor} />
              </View>
              <Text style={styles.moduleTitle}>{item.title}</Text>
              <Text style={styles.moduleSubtitle}>{item.subtitle}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Áreas</Text>
        {visibleMatrices.map((m) => (
          <TouchableOpacity
            key={m.id}
            style={styles.areaRow}
            activeOpacity={0.85}
            onPress={() => router.push(`/matrix/${m.id}`)}
          >
            <View style={styles.areaIcon}>
              <MaterialIcons name="science" size={20} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.areaName} numberOfLines={1}>
                {m.areaNombre}
              </Text>
              <Text style={styles.areaMeta}>
                {m.areaCodigo} • {m.rows.length} peligros
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color={COLORS.textMuted} />
          </TouchableOpacity>
        ))}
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
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerEyebrow: { color: '#CBD5E1', fontSize: 12, fontWeight: '600' },
  headerTitle: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginTop: 2 },
  badgeCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: { paddingHorizontal: 18, paddingTop: 16 },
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
    marginBottom: 16,
    ...SHADOWS.card,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 22,
  },
  moduleCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  moduleTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  moduleSubtitle: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  areaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 13,
    marginBottom: 9,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  areaIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  areaName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  areaMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});
