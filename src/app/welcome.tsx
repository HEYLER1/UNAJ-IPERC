import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useIperc } from '../context/IpercContext';
import { useResponsive } from '../hooks/useResponsive';

const SAFEUNAJ_LOGO = require('../../assets/safeunaj-logo.png');

export default function WelcomeScreen() {
  const { markWelcomeSeen } = useIperc();
  const { user } = useAuth();
  const { isCompact, isLandscape, formMaxWidth } = useResponsive();

  const handleStart = async () => {
    await markWelcomeSeen();
    router.replace(user ? '/(tabs)' : '/login');
  };

  return (
    <LinearGradient
      colors={['#071A40', COLORS.primaryDark, COLORS.primary]}
      start={{ x: 0.1, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.circleTop} />
        <View style={styles.circleBottom} />

        <ScrollView
          contentContainerStyle={[
            styles.scrollContainer,
            {
              paddingHorizontal: isCompact ? 18 : 24,
              maxWidth: formMaxWidth ?? 480,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.centerContent, isLandscape && { paddingVertical: 16 }]}>
            <View
              style={[
                styles.logoFrame,
                (isCompact || isLandscape) && { width: 92, height: 92, borderRadius: 26 },
              ]}
            >
              <Image source={SAFEUNAJ_LOGO} style={styles.logoImg} resizeMode="cover" />
            </View>

          <View style={styles.unajPill}>
            <Text style={styles.unajPillText}>UNIVERSIDAD NACIONAL DE JULIACA</Text>
          </View>

          <Text style={styles.title}>
            Safe<Text style={styles.titleAccent}>UNAJ</Text>
          </Text>
          <Text style={styles.tagline}>Gestión IPERC • Formato SST-FT-003</Text>

          <Text style={styles.subtitle}>
            Identificación de Peligros, Evaluación de Riesgos y Controles para laboratorios, comedores y áreas universitarias bajo la RM 050-2013-TR.
          </Text>

          <View style={styles.featureRow}>
            <View style={styles.featureChip}>
              <MaterialIcons name="verified-user" size={14} color="#FDE68A" />
              <Text style={styles.featureText}>Roles SST</Text>
            </View>
            <View style={styles.featureChip}>
              <MaterialIcons name="calculate" size={14} color="#FDE68A" />
              <Text style={styles.featureText}>RM 050-2013-TR</Text>
            </View>
            <View style={styles.featureChip}>
              <MaterialIcons name="table-chart" size={14} color="#FDE68A" />
              <Text style={styles.featureText}>Excel .xlsx</Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryButton}
            activeOpacity={0.85}
            onPress={handleStart}
          >
            <Text style={styles.primaryButtonText}>Comenzar</Text>
            <MaterialIcons name="arrow-forward" size={20} color={COLORS.primaryDark} />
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
            SGSST - UNAJ • RUC 20448261272 • Av. Nueva Zelandia Nro. 631
          </Text>
        </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'space-between',
    width: '100%',
    alignSelf: 'center',
    paddingBottom: 20,
    paddingTop: 12,
  },
  circleTop: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255,255,255,0.05)',
    top: -80,
    right: -70,
  },
  circleBottom: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(212,160,23,0.12)',
    bottom: 130,
    left: -90,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  logoFrame: {
    width: 120,
    height: 120,
    borderRadius: 32,
    padding: 4,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(253,230,138,0.45)',
    marginBottom: 20,
    overflow: 'hidden',
    ...SHADOWS.floatingBar,
  },
  logoImg: {
    width: '100%',
    height: '100%',
    borderRadius: 27,
  },
  unajPill: {
    backgroundColor: 'rgba(212,160,23,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(253,230,138,0.4)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 12,
  },
  unajPillText: {
    color: '#FEF3C7',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    fontSize: 38,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 0.4,
  },
  titleAccent: {
    color: '#FACC15',
  },
  tagline: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#BFDBFE',
    marginTop: 2,
    marginBottom: 14,
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    color: '#DCE7FF',
    textAlign: 'center',
    marginBottom: 22,
  },
  featureRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  featureChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  featureText: {
    color: '#EFF6FF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  actions: { gap: 12 },
  primaryButton: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...SHADOWS.card,
  },
  primaryButtonText: {
    color: COLORS.primaryDark,
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryButton: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.32)',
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
    color: 'rgba(220,231,255,0.72)',
    fontSize: 11,
    marginTop: 4,
  },
});
