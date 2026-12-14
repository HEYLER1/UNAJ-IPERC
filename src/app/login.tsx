import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { ROLE_META, UNAJ_DEMO_USERS } from '../data/users';
import { useResponsive } from '../hooks/useResponsive';

const SAFEUNAJ_LOGO = require('../../assets/safeunaj-logo.png');

const USER_AREA_TAG: Record<string, string> = {
  'usr-admin-sst': 'TODAS LAS ÁREAS',
  'usr-eval-quimica': 'SL01LA08',
  'usr-eval-computo': 'SL01LA03',
  'usr-eval-comedor': 'DBU-COM01',
  'usr-eval-gimnasio': 'DBU-GYM01',
  'usr-visor-comite': 'SOLO LECTURA',
};

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { login, loginAsUser } = useAuth();
  const { isCompact, isLandscape, formMaxWidth, horizontalPadding } = useResponsive();

  const [correo, setCorreo] = useState('sst@unaj.edu.pe');
  const [password, setPassword] = useState('unaj2026');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'pass' | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!correo.trim() || !password) {
      Alert.alert('Campos requeridos', 'Ingresa tu correo institucional y contraseña.');
      return;
    }
    setSubmitting(true);
    const res = await login(correo, password);
    setSubmitting(false);
    if (!res.ok) {
      Alert.alert('Acceso denegado', res.error);
      return;
    }
    router.replace('/(tabs)');
  };

  const handleQuickUser = async (userId: string) => {
    await loginAsUser(userId);
    router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Institutional Hero Header */}
        <LinearGradient
          colors={['#071A40', COLORS.primaryDark, COLORS.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + 18 }]}
        >
          <View style={styles.glowOrbTop} />
          <View style={styles.glowOrbBottom} />

          <View
            style={[
              styles.logoRing,
              (isCompact || isLandscape) && { width: 66, height: 66, borderRadius: 20 },
            ]}
          >
            <Image source={SAFEUNAJ_LOGO} style={styles.logoImg} resizeMode="cover" />
          </View>

          <Text style={styles.brandTitle}>
            Safe<Text style={styles.brandAccent}>UNAJ</Text>
          </Text>

          <View style={styles.heroPill}>
            <MaterialIcons name="school" size={13} color="#FDE68A" />
            <Text style={styles.heroPillText}>
              UNIVERSIDAD NACIONAL DE JULIACA • SST-FT-003
            </Text>
          </View>
        </LinearGradient>

        <View
          style={[
            styles.body,
            {
              paddingHorizontal: horizontalPadding,
              maxWidth: formMaxWidth ?? 520,
              width: '100%',
              alignSelf: 'center',
            },
          ]}
        >
          {/* Elevated Login Card */}
          <View style={styles.loginCard}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardTitle}>Iniciar Sesión</Text>
              <View style={styles.lockBadge}>
                <MaterialIcons name="shield" size={18} color={COLORS.primary} />
              </View>
            </View>

            <Text style={styles.label}>Correo institucional</Text>
            <View
              style={[
                styles.inputWrap,
                focusedField === 'email' && styles.inputWrapFocused,
              ]}
            >
              <MaterialIcons
                name="mail-outline"
                size={19}
                color={focusedField === 'email' ? COLORS.primary : COLORS.textMuted}
              />
              <TextInput
                style={styles.input}
                value={correo}
                onChangeText={setCorreo}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                placeholder="usuario@unaj.edu.pe"
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <Text style={styles.label}>Contraseña</Text>
            <View
              style={[
                styles.inputWrap,
                focusedField === 'pass' && styles.inputWrapFocused,
              ]}
            >
              <MaterialIcons
                name="lock-outline"
                size={19}
                color={focusedField === 'pass' ? COLORS.primary : COLORS.textMuted}
              />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedField('pass')}
                onBlur={() => setFocusedField(null)}
                placeholder="••••••••"
                placeholderTextColor={COLORS.textMuted}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword((v) => !v)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialIcons
                  name={showPassword ? 'visibility-off' : 'visibility'}
                  size={19}
                  color={COLORS.textMuted}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleLogin}
              disabled={submitting}
              style={styles.loginBtnOuter}
            >
              <LinearGradient
                colors={[COLORS.primary, COLORS.primaryLight]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.loginBtn}
              >
                <Text style={styles.loginBtnText}>
                  {submitting ? 'Verificando acceso...' : 'Ingresar a SafeUNAJ'}
                </Text>
                <MaterialIcons name="arrow-forward" size={19} color={COLORS.white} />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>ACCESO DE DEMOSTRACIÓN POR ROL</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Quick Role Access Cards */}
          <View style={styles.quickList}>
            {UNAJ_DEMO_USERS.map((u) => {
              const meta = ROLE_META[u.role];
              const areaTag = USER_AREA_TAG[u.id] ?? meta.shortLabel;
              return (
                <TouchableOpacity
                  key={u.id}
                  style={styles.roleCard}
                  activeOpacity={0.85}
                  onPress={() => handleQuickUser(u.id)}
                >
                  <View style={[styles.roleAccentBar, { backgroundColor: meta.color }]} />
                  <View style={[styles.roleIconBox, { backgroundColor: meta.bg }]}>
                    <MaterialIcons
                      name={meta.icon as keyof typeof MaterialIcons.glyphMap}
                      size={21}
                      color={meta.color}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.roleTopRow}>
                      <Text style={styles.roleName} numberOfLines={1}>
                        {u.roleLabel}
                      </Text>
                      <View style={[styles.areaBadge, { backgroundColor: meta.bg }]}>
                        <Text style={[styles.areaBadgeText, { color: meta.color }]}>
                          {areaTag}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.roleDept} numberOfLines={1}>
                      {u.dependencia}
                    </Text>
                    <Text style={styles.roleCreds}>{u.correo}</Text>
                  </View>
                  <MaterialIcons name="chevron-right" size={20} color={COLORS.textMuted} />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Secondary Utility Link */}
          <TouchableOpacity
            style={styles.guideBtn}
            activeOpacity={0.8}
            onPress={() => router.push('/rm050')}
          >
            <MaterialIcons name="menu-book" size={17} color={COLORS.primary} />
            <Text style={styles.guideBtnText}>Consultar Guía RM 050-2013-TR</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  hero: {
    paddingHorizontal: 22,
    paddingBottom: 46,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    alignItems: 'center',
    overflow: 'hidden',
  },
  glowOrbTop: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -60,
    right: -50,
  },
  glowOrbBottom: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(212,160,23,0.14)',
    bottom: -40,
    left: -40,
  },
  logoRing: {
    width: 82,
    height: 82,
    borderRadius: 24,
    padding: 3,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1.5,
    borderColor: 'rgba(253,230,138,0.5)',
    marginBottom: 10,
    overflow: 'hidden',
    ...SHADOWS.floatingBar,
  },
  logoImg: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 0.4,
  },
  brandAccent: {
    color: '#FACC15',
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  heroPillText: {
    color: '#FEF3C7',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  body: {
    paddingHorizontal: 18,
    marginTop: -28,
  },
  loginCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.floatingBar,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.text,
  },
  cardSubtitle: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  lockBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 12,
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  inputWrapFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    color: COLORS.text,
    fontWeight: '500',
  },
  loginBtnOuter: {
    marginTop: 18,
    borderRadius: 14,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
  },
  loginBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 22,
    marginBottom: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.7,
  },
  quickList: {
    gap: 9,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 12,
    paddingRight: 12,
    paddingLeft: 0,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  roleAccentBar: {
    width: 4,
    alignSelf: 'stretch',
  },
  roleIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 2,
  },
  roleName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.text,
    flex: 1,
  },
  areaBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  areaBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  roleDept: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
  },
  roleCreds: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    fontWeight: '600',
  },
  guideBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.primarySoft,
    borderRadius: 13,
  },
  guideBtnText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '800',
  },
});
