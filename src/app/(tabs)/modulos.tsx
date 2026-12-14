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
import { useIperc } from '../../context/IpercContext';

interface ModuleItem {
  id: string;
  title: string;
  subtitle: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  iconBg: string;
  iconColor: string;
  onPress: () => void;
}

export default function ModulosScreen() {
  const insets = useSafeAreaInsets();
  const { matrices, stats } = useIperc();
  const [query, setQuery] = useState('');

  const modules = useMemo<ModuleItem[]>(
    () => [
      {
        id: 'nueva-area',
        title: 'Nueva Área UNAJ',
        subtitle: 'Crear matriz por laboratorio o oficina',
        icon: 'add-business',
        iconBg: '#E0E7FF',
        iconColor: '#3730A3',
        onPress: () => router.push('/new-area'),
      },
      {
        id: 'evaluar',
        title: 'Evaluar Peligro',
        subtitle: 'Cálculo IP, IS, IR actual y residual',
        icon: 'playlist-add-check',
        iconBg: '#DCFCE7',
        iconColor: '#15803D',
        onPress: () => router.push('/evaluate'),
      },
      {
        id: 'exportar',
        title: 'Exportar Excel',
        subtitle: 'Formato oficial SST-FT-003 (.xlsx)',
        icon: 'table-view',
        iconBg: '#E6F7EE',
        iconColor: '#008740',
        onPress: () => router.push('/export'),
      },
      {
        id: 'catalogo',
        title: 'Catálogo de Peligros',
        subtitle: '8 categorías estándar UNAJ',
        icon: 'library-books',
        iconBg: '#FEF3C7',
        iconColor: '#B45309',
        onPress: () => router.push('/catalog'),
      },
      {
        id: 'rm050',
        title: 'Criterios RM 050',
        subtitle: 'Escalas A, B, C, D e IS',
        icon: 'rule',
        iconBg: '#FCE7F3',
        iconColor: '#BE185D',
        onPress: () => router.push('/rm050'),
      },
      {
        id: 'matrices',
        title: 'Matrices Activas',
        subtitle: `${stats.totalMatrices} áreas • ${stats.totalRows} peligros`,
        icon: 'assignment',
        iconBg: '#E0F2FE',
        iconColor: '#0369A1',
        onPress: () => {
          if (matrices.length > 0) {
            router.push(`/matrix/${matrices[0].id}`);
          } else {
            router.push('/new-area');
          }
        },
      },
    ],
    [matrices, stats]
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
          <View>
            <Text style={styles.headerEyebrow}>Explorar SGSST - UNAJ</Text>
            <Text style={styles.headerTitle}>Módulos IPERC</Text>
          </View>
          <View style={styles.badgeCircle}>
            <MaterialIcons name="verified-user" size={22} color="#FDE68A" />
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 108 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={20} color={COLORS.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar módulo IPERC..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <MaterialIcons name="close" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* 2-Column Grid */}
        <View style={styles.grid}>
          {filtered.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.moduleCard}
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

        {/* Direct Access to Areas */}
        <Text style={styles.sectionTitle}>Acceso rápido por Área evaluada</Text>
        {matrices.map((m) => (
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
                {m.areaCodigo} • {m.rows.length} peligros registrados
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
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerEyebrow: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
  },
  badgeCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
  },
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
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
  },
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
  moduleTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  moduleSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 10,
  },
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
  areaName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  areaMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
