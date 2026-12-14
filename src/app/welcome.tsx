import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';
import { useIperc } from '../context/IpercContext';

export default function WelcomeScreen() {
  const { markWelcomeSeen } = useIperc();

  const handleStart = async () => {
    await markWelcomeSeen();
    router.replace('/(tabs)');
  };

  return (
    <LinearGradient
      colors={[COLORS.primaryDark, COLORS.primary, COLORS.primaryLight]}
      start={{ x: 0.1, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        {/* Decorative subtle circles */}
        <View style={styles.circleTop} />
        <View style={styles.circleBottom} />

        <View style={styles.centerContent}>
          <View style={styles.emblemOuter}>
            <View style={styles.emblemInner}>
              <MaterialIcons name="verified-user" size={50} color={COLORS.accent} />
            </View>
          </View>

          <View style={styles.unajPill}>
            <Text style={styles.unajPillText}>UNIVERSIDAD NACIONAL DE JULIACA</Text>
          </View>

          <Text style={styles.title}>UNAJ IPERC</Text>
          <Text style={styles.subtitle}>
            Sistema de Gestión de Seguridad y Salud en el Trabajo. Identificación de Peligros, Evaluación de Riesgos y Controles (Formato SST-FT-003).
          </Text>

          <View style={styles.featureRow}>
            <View style={styles.featureChip}>
              <MaterialIcons name="calculate" size={15} color="#DBEAFE" />
              <Text style={styles.featureText}>RM 050-2013-TR</Text>
            </View>
            <View style={styles.featureChip}>
              <MaterialIcons name="table-chart" size={15} color="#DBEAFE" />
              <Text style={styles.featureText}>Excel SST-FT-003</Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryButton}
            activeOpacity={0.85}
            onPress={handleStart}
          >
            <Text style={styles.primaryButtonText}>Comenzar Evaluación</Text>
            <MaterialIcons name="arrow-forward" size={20} color={COLORS.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            activeOpacity={0.8}
            onPress={() => router.push('/rm050')}
          >
            <MaterialIcons name="menu-book" size={18} color={COLORS.white} />
            <Text style={styles.secondaryButtonText}>Ver criterios RM 050-2013-TR</Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            SGSST • RUC 20448261272 • Av. Nueva Zelandia Nro. 631
          </Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  circleTop: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -70,
    right: -60,
  },
  circleBottom: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(198,146,20,0.12)',
    bottom: 120,
    left: -80,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  emblemOuter: {
    width: 108,
    height: 108,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  emblemInner: {
    width: 82,
    height: 82,
    borderRadius: 24,
    backgroundColor: 'rgba(10,37,92,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unajPill: {
    backgroundColor: 'rgba(198,146,20,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(254,247,224,0.35)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 14,
  },
  unajPillText: {
    color: '#FEF3C7',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  title: {
    fontSize: 34,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: '#DCE7FF',
    textAlign: 'center',
    marginBottom: 22,
  },
  featureRow: {
    flexDirection: 'row',
    gap: 10,
  },
  featureChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  featureText: {
    color: '#EFF6FF',
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    gap: 12,
  },
  primaryButton: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryButton: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  footerText: {
    textAlign: 'center',
    color: 'rgba(220,231,255,0.75)',
    fontSize: 11,
    marginTop: 4,
  },
});
