import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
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
import { useIperc } from '../context/IpercContext';
import { useResponsive } from '../hooks/useResponsive';
import { AreaCategory } from '../types/iperc';

const AREA_CATEGORIES: AreaCategory[] = [
  'Laboratorio',
  'Cómputo',
  'Comedor',
  'Gimnasio',
  'Taller',
  'Oficina',
  'Almacén',
  'Otro',
];

function todayFormatted(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export default function NewAreaScreen() {
  const insets = useSafeAreaInsets();
  const { horizontalPadding, formMaxWidth } = useResponsive();
  const { profile, createMatrix } = useIperc();
  const { grantMatrixAccess, permissions } = useAuth();

  const [areaNombre, setAreaNombre] = useState('');
  const [areaCodigo, setAreaCodigo] = useState('');
  const [departamento, setDepartamento] = useState(
    'Departamento Académico de Ciencias Básicas'
  );
  const [areaTipo, setAreaTipo] = useState<AreaCategory>('Laboratorio');
  const [codigoFormato, setCodigoFormato] = useState(profile.codigoFormatoDefault);
  const [codigoProtocolo, setCodigoProtocolo] = useState('');
  const [version, setVersion] = useState('01');
  const [fecha, setFecha] = useState(todayFormatted());
  const [numeroRegistro, setNumeroRegistro] = useState('');
  const [responsableGeneral, setResponsableGeneral] = useState(
    'Jefe de laboratorio, laboratorista, docente'
  );

  const handleCreate = async () => {
    if (!permissions.canCreateArea) {
      Alert.alert('Sin permiso', 'No puedes crear áreas con este rol.');
      return;
    }
    if (!areaNombre.trim()) {
      Alert.alert('Campo requerido', 'Ingresa el nombre del área o laboratorio a evaluar.');
      return;
    }

    const created = await createMatrix({
      codigoFormato: codigoFormato.trim() || 'SST-FT-003',
      codigoProtocolo: codigoProtocolo.trim(),
      version: version.trim() || '01',
      fecha: fecha.trim() || todayFormatted(),
      numeroRegistro: numeroRegistro.trim(),
      departamento: departamento.trim() || 'Universidad Nacional de Juliaca',
      areaNombre: areaNombre.trim(),
      areaCodigo: areaCodigo.trim().toUpperCase(),
      areaTipo,
      estado: 'Borrador',
      origenDatos: 'Registro del evaluador',
      notaValidacion: 'Pendiente de validación por el responsable SST.',
      empleador: profile.empleadorDefault,
      responsableGeneral: responsableGeneral.trim() || profile.nombre,
      rows: [],
    });

    await grantMatrixAccess(created.id);
    router.replace(`/matrix/${created.id}`);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 12 }]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <MaterialIcons name="close" size={22} color={COLORS.white} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerEyebrow}>Formato UNAJ SST-FT-003</Text>
            <Text style={styles.headerTitle}>Nueva Área a Evaluar</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: insets.bottom + 36,
            paddingHorizontal: horizontalPadding,
            maxWidth: formMaxWidth ?? 640,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Identificación del Área UNAJ</Text>

          <Text style={styles.label}>Nombre del Área / Laboratorio *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Laboratorio de Física General"
            placeholderTextColor={COLORS.textMuted}
            value={areaNombre}
            onChangeText={setAreaNombre}
          />

          <Text style={styles.label}>Código de Ambiente / Laboratorio</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. SL01LA09"
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="characters"
            value={areaCodigo}
            onChangeText={setAreaCodigo}
          />

          <Text style={styles.label}>Tipo de Área</Text>
          <View style={styles.chipWrap}>
            {AREA_CATEGORIES.map((cat) => {
              const active = areaTipo === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setAreaTipo(cat)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Departamento Académico / Escuela Profesional</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Escuela Profesional de Ingeniería Industrial"
            placeholderTextColor={COLORS.textMuted}
            value={departamento}
            onChangeText={setDepartamento}
          />

          <Text style={styles.label}>Responsables por defecto</Text>
          <TextInput
            style={styles.input}
            value={responsableGeneral}
            onChangeText={setResponsableGeneral}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Metadatos del Encabezado Excel</Text>

          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Código Formato</Text>
              <TextInput
                style={styles.input}
                value={codigoFormato}
                onChangeText={setCodigoFormato}
              />
            </View>
            <View style={{ width: 90 }}>
              <Text style={styles.label}>Versión</Text>
              <TextInput
                style={styles.input}
                value={version}
                onChangeText={setVersion}
              />
            </View>
          </View>

          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Fecha</Text>
              <TextInput style={styles.input} value={fecha} onChangeText={setFecha} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>N° Registro</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej. REG-2026-004"
                placeholderTextColor={COLORS.textMuted}
                value={numeroRegistro}
                onChangeText={setNumeroRegistro}
              />
            </View>
          </View>

          <Text style={styles.label}>Código de Protocolo (Opcional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. PS-DACB-LF-SL01LA09"
            placeholderTextColor={COLORS.textMuted}
            value={codigoProtocolo}
            onChangeText={setCodigoProtocolo}
          />
        </View>

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleCreate}
          activeOpacity={0.85}
        >
          <MaterialIcons name="check-circle" size={20} color={COLORS.white} />
          <Text style={styles.submitBtnText}>Crear Matriz IPERC</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 18,
    paddingBottom: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerEyebrow: {
    color: '#FDE68A',
    fontSize: 11.5,
    fontWeight: '700',
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: '800',
  },
  content: {
    padding: 16,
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
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 10,
    marginBottom: 5,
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
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: 14,
    ...SHADOWS.card,
  },
  submitBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
});
