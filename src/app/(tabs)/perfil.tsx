import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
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
import { ROLE_META } from '../../data/users';
import { useResponsive } from '../../hooks/useResponsive';

export default function PerfilScreen() {
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, resetDemoData } = useIperc();
  const { user, permissions, logout } = useAuth();
  const { horizontalPadding, formMaxWidth } = useResponsive();

  const roleMeta = user ? ROLE_META[user.role] : ROLE_META.admin;

  const [codigoFormato, setCodigoFormato] = useState(profile.codigoFormatoDefault);
  const [razonSocial, setRazonSocial] = useState(profile.empleadorDefault.razonSocial);
  const [ruc, setRuc] = useState(profile.empleadorDefault.ruc);
  const [domicilio, setDomicilio] = useState(profile.empleadorDefault.domicilio);
  const [actividadEconomica, setActividadEconomica] = useState(
    profile.empleadorDefault.actividadEconomica
  );

  const handleSave = async () => {
    if (!permissions.canEditInstitution) return;
    await updateProfile({
      codigoFormatoDefault: codigoFormato.trim() || 'SST-FT-003',
      empleadorDefault: {
        razonSocial: razonSocial.trim() || 'Universidad Nacional de Juliaca',
        ruc: ruc.trim() || '20448261272',
        domicilio: domicilio.trim() || 'Av. Nueva Zelandia Nro. 631 Urb. La Capilla',
        actividadEconomica: actividadEconomica.trim() || 'Enseñanza Superior',
      },
    });
    Alert.alert('Guardado', 'Los datos institucionales del formato UNAJ fueron actualizados.');
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const handleReset = () => {
    Alert.alert(
      'Restaurar matrices de ejemplo',
      'Esto reemplazará los datos locales por los cuatro ejemplos revisados: Química II, Cómputo, Comedor y Gimnasio.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restaurar',
          style: 'destructive',
          onPress: async () => {
            await resetDemoData();
            Alert.alert('Listo', 'Se restauraron los ejemplos IPERC. Sus puntajes requieren validación.');
          },
        },
      ]
    );
  };

  const activePerms = [
    permissions.canCreateArea && 'Crear áreas',
    permissions.canEditRows && 'Evaluar peligros',
    permissions.canApproveMatrix && 'Aprobar matrices',
    permissions.canDeleteArea && 'Eliminar áreas',
    permissions.canEditInstitution && 'Editar SST-FT-003',
    permissions.canExportExcel && 'Exportar Excel',
  ].filter(Boolean) as string[];

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 14 }]}
      >
        <Text style={styles.headerTitle}>Perfil</Text>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom: insets.bottom + 110,
            paddingHorizontal: horizontalPadding,
            maxWidth: formMaxWidth ?? 640,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Active Session & Role Card */}
        <View style={styles.card}>
          <View style={styles.sessionTop}>
            <View style={[styles.roleIconBox, { backgroundColor: roleMeta.bg }]}>
              <MaterialIcons
                name={roleMeta.icon as keyof typeof MaterialIcons.glyphMap}
                size={24}
                color={roleMeta.color}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{user?.nombre ?? profile.nombre}</Text>
              <Text style={styles.userEmail}>{user?.correo ?? profile.correo}</Text>
              <View style={[styles.roleTag, { backgroundColor: roleMeta.bg }]}>
                <Text style={[styles.roleTagText, { color: roleMeta.color }]}>
                  {roleMeta.label}
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.metaLine}>
            <Text style={styles.metaBold}>Cargo: </Text>
            {user?.cargo ?? profile.cargo}
          </Text>
          <Text style={styles.metaLine}>
            <Text style={styles.metaBold}>Dependencia: </Text>
            {user?.dependencia ?? profile.dependencia}
          </Text>

          <Text style={[styles.label, { marginTop: 10 }]}>Permisos</Text>
          <View style={styles.permWrap}>
            {activePerms.map((p) => (
              <View key={p} style={styles.permChip}>
                <MaterialIcons name="check" size={13} color={COLORS.primary} />
                <Text style={styles.permText}>{p}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={styles.switchRoleBtn}
            onPress={handleLogout}
            activeOpacity={0.85}
          >
            <MaterialIcons name="switch-account" size={19} color={COLORS.primary} />
            <Text style={styles.switchRoleText}>Cambiar de Rol / Cerrar Sesión</Text>
          </TouchableOpacity>
        </View>

        {/* Institutional Employer Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="account-balance" size={20} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Datos Institucionales (SST-FT-003)</Text>
          </View>
          {!permissions.canEditInstitution && (
            <Text style={styles.lockHint}>Editable solo por Admin SST.</Text>
          )}

          <Text style={styles.label}>Código de Formato</Text>
          <TextInput
            style={[styles.input, !permissions.canEditInstitution && styles.inputDisabled]}
            editable={permissions.canEditInstitution}
            value={codigoFormato}
            onChangeText={setCodigoFormato}
          />

          <Text style={styles.label}>Razón Social</Text>
          <TextInput
            style={[styles.input, !permissions.canEditInstitution && styles.inputDisabled]}
            editable={permissions.canEditInstitution}
            value={razonSocial}
            onChangeText={setRazonSocial}
          />

          <Text style={styles.label}>RUC</Text>
          <TextInput
            style={[styles.input, !permissions.canEditInstitution && styles.inputDisabled]}
            editable={permissions.canEditInstitution}
            value={ruc}
            onChangeText={setRuc}
            keyboardType="number-pad"
          />

          <Text style={styles.label}>Domicilio</Text>
          <TextInput
            style={[styles.input, !permissions.canEditInstitution && styles.inputDisabled]}
            editable={permissions.canEditInstitution}
            value={domicilio}
            onChangeText={setDomicilio}
          />

          <Text style={styles.label}>Tipo de actividad económica</Text>
          <TextInput
            style={[styles.input, !permissions.canEditInstitution && styles.inputDisabled]}
            editable={permissions.canEditInstitution}
            value={actividadEconomica}
            onChangeText={setActividadEconomica}
          />

          {permissions.canEditInstitution && (
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
              <MaterialIcons name="save" size={20} color={COLORS.white} />
              <Text style={styles.saveBtnText}>Guardar Datos Institucionales</Text>
            </TouchableOpacity>
          )}
        </View>

        {permissions.canDeleteArea && (
          <TouchableOpacity style={styles.dangerBtn} onPress={handleReset}>
            <MaterialIcons name="restart-alt" size={18} color={COLORS.danger} />
            <Text style={styles.dangerBtnText}>Restaurar matrices de ejemplo UNAJ</Text>
          </TouchableOpacity>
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
  headerEyebrow: { color: '#CBD5E1', fontSize: 12, fontWeight: '600' },
  headerTitle: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginTop: 2 },
  scrollContent: { paddingHorizontal: 18, paddingTop: 16 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  sessionTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  roleIconBox: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: { fontSize: 15.5, fontWeight: '800', color: COLORS.text },
  userEmail: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 1 },
  roleTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    marginTop: 5,
  },
  roleTagText: { fontSize: 11, fontWeight: '800' },
  metaLine: { fontSize: 12.5, color: COLORS.textSecondary, marginBottom: 3 },
  metaBold: { fontWeight: '700', color: COLORS.text },
  permWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  permChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  permText: { fontSize: 11.5, fontWeight: '700', color: COLORS.primary },
  switchRoleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primarySoft,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 14,
  },
  switchRoleText: { color: COLORS.primary, fontWeight: '800', fontSize: 13.5 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  lockHint: {
    fontSize: 12,
    color: COLORS.textMuted,
    backgroundColor: COLORS.surfaceMuted,
    padding: 8,
    borderRadius: 8,
    marginBottom: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 5,
    marginTop: 8,
  },
  input: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  inputDisabled: {
    opacity: 0.65,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 16,
  },
  saveBtnText: { color: COLORS.white, fontSize: 14.5, fontWeight: '800' },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerSoft,
    paddingVertical: 13,
    borderRadius: 14,
  },
  dangerBtnText: { color: COLORS.danger, fontWeight: '700', fontSize: 13.5 },
});
