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
import { useIperc } from '../../context/IpercContext';

export default function PerfilScreen() {
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, resetDemoData } = useIperc();

  const [nombre, setNombre] = useState(profile.nombre);
  const [cargo, setCargo] = useState(profile.cargo);
  const [dependencia, setDependencia] = useState(profile.dependencia);
  const [correo, setCorreo] = useState(profile.correo);
  const [codigoFormato, setCodigoFormato] = useState(profile.codigoFormatoDefault);
  const [razonSocial, setRazonSocial] = useState(profile.empleadorDefault.razonSocial);
  const [ruc, setRuc] = useState(profile.empleadorDefault.ruc);
  const [domicilio, setDomicilio] = useState(profile.empleadorDefault.domicilio);
  const [actividadEconomica, setActividadEconomica] = useState(
    profile.empleadorDefault.actividadEconomica
  );

  const handleSave = async () => {
    await updateProfile({
      nombre: nombre.trim() || 'Responsable SST - UNAJ',
      cargo: cargo.trim(),
      dependencia: dependencia.trim(),
      correo: correo.trim(),
      codigoFormatoDefault: codigoFormato.trim() || 'SST-FT-003',
      empleadorDefault: {
        razonSocial: razonSocial.trim() || 'Universidad Nacional de Juliaca',
        ruc: ruc.trim() || '20448261272',
        domicilio: domicilio.trim() || 'Av. Nueva Zelandia Nro. 631 Urb. La Capilla',
        actividadEconomica: actividadEconomica.trim() || 'Enseñanza Superior',
      },
    });
    Alert.alert('Perfil guardado', 'Los datos del evaluador y del formato UNAJ fueron actualizados.');
  };

  const handleReset = () => {
    Alert.alert(
      'Restaurar matrices de ejemplo',
      'Esto restaurará las matrices base de Laboratorio de Química II (SL01LA08) y Laboratorio de Cómputo (SL01LA03).',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restaurar',
          style: 'destructive',
          onPress: async () => {
            await resetDemoData();
            Alert.alert('Listo', 'Se restauraron las matrices institucionales UNAJ.');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 14 }]}
      >
        <Text style={styles.headerEyebrow}>Configuración Institucional</Text>
        <Text style={styles.headerTitle}>Perfil y Datos UNAJ</Text>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 110 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="badge" size={20} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Datos del Evaluador</Text>
          </View>

          <Text style={styles.label}>Nombre completo</Text>
          <TextInput style={styles.input} value={nombre} onChangeText={setNombre} />

          <Text style={styles.label}>Cargo / Rol SST</Text>
          <TextInput style={styles.input} value={cargo} onChangeText={setCargo} />

          <Text style={styles.label}>Departamento / Escuela Profesional</Text>
          <TextInput style={styles.input} value={dependencia} onChangeText={setDependencia} />

          <Text style={styles.label}>Correo institucional</Text>
          <TextInput
            style={styles.input}
            value={correo}
            onChangeText={setCorreo}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="account-balance" size={20} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Encabezado Excel (Empleador Principal)</Text>
          </View>

          <Text style={styles.label}>Código de Formato</Text>
          <TextInput style={styles.input} value={codigoFormato} onChangeText={setCodigoFormato} />

          <Text style={styles.label}>Razón Social</Text>
          <TextInput style={styles.input} value={razonSocial} onChangeText={setRazonSocial} />

          <Text style={styles.label}>RUC</Text>
          <TextInput style={styles.input} value={ruc} onChangeText={setRuc} keyboardType="number-pad" />

          <Text style={styles.label}>Domicilio</Text>
          <TextInput style={styles.input} value={domicilio} onChangeText={setDomicilio} />

          <Text style={styles.label}>Tipo de actividad económica</Text>
          <TextInput
            style={styles.input}
            value={actividadEconomica}
            onChangeText={setActividadEconomica}
          />
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
          <MaterialIcons name="save" size={20} color={COLORS.white} />
          <Text style={styles.saveBtnText}>Guardar Configuración</Text>
        </TouchableOpacity>

        <View style={styles.secondaryActions}>
          <TouchableOpacity style={styles.outlineBtn} onPress={() => router.push('/welcome')}>
            <MaterialIcons name="info-outline" size={18} color={COLORS.primary} />
            <Text style={styles.outlineBtnText}>Ver pantalla de bienvenida</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.dangerBtn} onPress={handleReset}>
            <MaterialIcons name="restart-alt" size={18} color={COLORS.danger} />
            <Text style={styles.dangerBtnText}>Restaurar matrices de ejemplo UNAJ</Text>
          </TouchableOpacity>
        </View>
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
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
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
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: 14,
    marginBottom: 12,
    ...SHADOWS.card,
  },
  saveBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryActions: {
    gap: 10,
  },
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 13,
    borderRadius: 14,
  },
  outlineBtnText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13.5,
  },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerSoft,
    paddingVertical: 13,
    borderRadius: 14,
  },
  dangerBtnText: {
    color: COLORS.danger,
    fontWeight: '700',
    fontSize: 13.5,
  },
});
