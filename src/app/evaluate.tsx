import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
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
import { RiskBadge } from '../components/RiskBadge';
import { ScoreSelector } from '../components/ScoreSelector';
import { evaluateRisk, RM050_CRITERIA } from '../constants/rm050';
import { COLORS, SHADOWS } from '../constants/theme';
import { useIperc } from '../context/IpercContext';
import { HAZARD_CATALOG } from '../data/seedMatrices';
import { useResponsive } from '../hooks/useResponsive';
import { ControlHierarchy, HazardType, RiskScore } from '../types/iperc';

const HAZARD_TYPES: HazardType[] = [
  'Locativo',
  'Químico',
  'Ergonómico',
  'Eléctrico',
  'Mecánico',
  'Físico',
  'Biológico',
  'Psicosocial',
];

const CONTROL_ITEMS: { key: keyof ControlHierarchy; label: string }[] = [
  { key: 'eliminacion', label: 'Eliminación' },
  { key: 'sustitucion', label: 'Sustitución' },
  { key: 'ingenieria', label: 'Controles de Ingeniería' },
  { key: 'administrativos', label: 'Controles Administrativos' },
  { key: 'epp', label: 'EPP' },
];

export default function EvaluateScreen() {
  const insets = useSafeAreaInsets();
  const { horizontalPadding, contentMaxWidth } = useResponsive();
  const params = useLocalSearchParams<{
    matrixId?: string;
    rowId?: string;
    catalogId?: string;
  }>();
  const { matrices, addRow, updateRow } = useIperc();

  const initialMatrixId =
    params.matrixId && matrices.some((m) => m.id === params.matrixId)
      ? params.matrixId
      : matrices[0]?.id ?? '';

  const targetMatrix = matrices.find((m) => m.id === initialMatrixId);
  const existingRow = targetMatrix?.rows.find((r) => r.id === params.rowId);
  const catalogPreset = HAZARD_CATALOG.find((c) => c.id === params.catalogId);

  const [selectedMatrixId, setSelectedMatrixId] = useState(initialMatrixId);
  const [proceso, setProceso] = useState(
    existingRow?.proceso ?? 'Operaciones del Área'
  );
  const [actividad, setActividad] = useState(existingRow?.actividad ?? '');
  const [peligro, setPeligro] = useState(
    existingRow?.peligro ?? catalogPreset?.peligro ?? ''
  );
  const [tipoPeligro, setTipoPeligro] = useState<HazardType>(
    existingRow?.tipoPeligro ?? catalogPreset?.tipoPeligro ?? 'Locativo'
  );
  const [riesgo, setRiesgo] = useState(
    existingRow?.riesgo ?? catalogPreset?.riesgo ?? ''
  );

  const [actualScore, setActualScore] = useState<RiskScore>(
    existingRow?.evaluacionActual ??
      catalogPreset?.defaultActual ?? {
        personasExpuestas: 1,
        procedimientos: 2,
        capacitacion: 2,
        exposicion: 2,
        severidad: 2,
      }
  );

  const [controles, setControles] = useState<ControlHierarchy>(
    existingRow?.controles ??
      catalogPreset?.controlesSugeridos ?? {
        eliminacion: false,
        sustitucion: false,
        ingenieria: false,
        administrativos: true,
        epp: true,
      }
  );

  const [medidaControl, setMedidaControl] = useState(
    existingRow?.medidaControlPropuesta ?? catalogPreset?.medidaSugerida ?? ''
  );

  const [residualScore, setResidualScore] = useState<RiskScore>(
    existingRow?.evaluacionResidual ??
      catalogPreset?.defaultResidual ?? {
        personasExpuestas: 1,
        procedimientos: 1,
        capacitacion: 1,
        exposicion: 1,
        severidad: 1,
      }
  );

  const [responsable, setResponsable] = useState(
    existingRow?.responsable ??
      targetMatrix?.responsableGeneral ??
      'jefe de laboratorio, laboratorista, jefe de práctica, docente'
  );

  const actualEval = useMemo(() => evaluateRisk(actualScore), [actualScore]);
  const residualEval = useMemo(() => evaluateRisk(residualScore), [residualScore]);

  const toggleControl = (key: keyof ControlHierarchy) => {
    setControles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    if (!selectedMatrixId) {
      Alert.alert('Sin área', 'Primero debes crear un área UNAJ para guardar esta evaluación.');
      return;
    }
    if (!actividad.trim() || !peligro.trim() || !riesgo.trim()) {
      Alert.alert(
        'Campos incompletos',
        'Completa Actividad, Peligro y Riesgo antes de guardar.'
      );
      return;
    }

    const payload = {
      proceso: proceso.trim() || 'General',
      actividad: actividad.trim(),
      peligro: peligro.trim(),
      tipoPeligro,
      riesgo: riesgo.trim(),
      evaluacionActual: actualScore,
      controles,
      medidaControlPropuesta:
        medidaControl.trim() || 'Aplicar controles administrativos y uso de EPPs.',
      evaluacionResidual: residualScore,
      responsable: responsable.trim() || 'Responsable de Área',
    };

    if (existingRow) {
      await updateRow(selectedMatrixId, existingRow.id, payload);
    } else {
      await addRow(selectedMatrixId, payload);
    }

    router.replace(`/matrix/${selectedMatrixId}`);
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
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={22} color={COLORS.white} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerEyebrow}>Evaluación IPERC • RM 050-2013-TR</Text>
            <Text style={styles.headerTitle}>
              {existingRow ? 'Editar Registro IPERC' : 'Nuevo Peligro y Riesgo'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.catalogBtn}
            onPress={() => router.push('/catalog')}
          >
            <MaterialIcons name="library-books" size={18} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        {/* Live Actual -> Residual Banner */}
        <View style={styles.liveBanner}>
          <View style={styles.liveCol}>
            <Text style={styles.liveLabel}>ACTUAL (IP {actualEval.ip} × IS {actualScore.severidad})</Text>
            <RiskBadge level={actualEval.level} score={actualEval.ir} compact />
          </View>
          <MaterialIcons name="arrow-forward" size={18} color="#DBEAFE" />
          <View style={styles.liveCol}>
            <Text style={styles.liveLabel}>RESIDUAL (IP {residualEval.ip} × IS {residualScore.severidad})</Text>
            <RiskBadge level={residualEval.level} score={residualEval.ir} compact />
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: insets.bottom + 40,
            paddingHorizontal: horizontalPadding,
            maxWidth: contentMaxWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Area Selector */}
        {!existingRow && matrices.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Área UNAJ destino</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingTop: 4 }}
            >
              {matrices.map((m) => {
                const active = m.id === selectedMatrixId;
                return (
                  <TouchableOpacity
                    key={m.id}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => {
                      setSelectedMatrixId(m.id);
                      setResponsable(m.responsableGeneral);
                    }}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {m.areaCodigo || m.areaNombre.slice(0, 18)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Section 1: Identificación */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Identificación de Peligro y Riesgo</Text>

          <Text style={styles.label}>Proceso / Grupo</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Manipulación de reactivos químicos"
            placeholderTextColor={COLORS.textMuted}
            value={proceso}
            onChangeText={setProceso}
          />

          <Text style={styles.label}>Actividad *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Preparación de soluciones"
            placeholderTextColor={COLORS.textMuted}
            value={actividad}
            onChangeText={setActividad}
          />

          <Text style={styles.label}>Tipo de Peligro</Text>
          <View style={styles.chipWrap}>
            {HAZARD_TYPES.map((t) => {
              const active = tipoPeligro === t;
              return (
                <TouchableOpacity
                  key={t}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setTipoPeligro(t)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {t}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Peligro *</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            multiline
            placeholder="Describe la fuente o situación peligrosa..."
            placeholderTextColor={COLORS.textMuted}
            value={peligro}
            onChangeText={setPeligro}
          />

          <Text style={styles.label}>Riesgo y Consecuencias *</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            multiline
            placeholder="Ej. Inhalación de vapores, golpes, cortes, contacto eléctrico..."
            placeholderTextColor={COLORS.textMuted}
            value={riesgo}
            onChangeText={setRiesgo}
          />
        </View>

        {/* Section 2: Evaluación de Riesgo Actual */}
        <View style={styles.card}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>2. Evaluación de Riesgo Actual</Text>
            <RiskBadge level={actualEval.level} score={actualEval.ir} compact />
          </View>
          {RM050_CRITERIA.map((crit) => (
            <ScoreSelector
              key={`act-${crit.key}`}
              code={crit.code}
              title={crit.title}
              value={actualScore[crit.key]}
              options={crit.options}
              onChange={(val) =>
                setActualScore((prev) => ({ ...prev, [crit.key]: val }))
              }
            />
          ))}
        </View>

        {/* Section 3: Medidas de Control */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>3. Jerarquía y Medidas de Control</Text>
          <Text style={styles.label}>Selecciona los controles aplicados (marcará "X" en Excel)</Text>
          <View style={styles.chipWrap}>
            {CONTROL_ITEMS.map((item) => {
              const active = controles[item.key];
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.controlToggle, active && styles.controlToggleActive]}
                  onPress={() => toggleControl(item.key)}
                >
                  <MaterialIcons
                    name={active ? 'check-box' : 'check-box-outline-blank'}
                    size={17}
                    color={active ? COLORS.white : COLORS.textMuted}
                  />
                  <Text
                    style={[
                      styles.controlToggleText,
                      active && styles.controlToggleTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Medida de Control Propuesta</Text>
          <TextInput
            style={[styles.input, styles.multilineLarge]}
            multiline
            placeholder="Ej. a. Uso de campana extractora, capacitación MSDS, uso de EPPs (mandil, guantes Nitrilo)..."
            placeholderTextColor={COLORS.textMuted}
            value={medidaControl}
            onChangeText={setMedidaControl}
          />
        </View>

        {/* Section 4: Evaluación de Riesgo Residual */}
        <View style={styles.card}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>4. Evaluación de Riesgo Residual</Text>
            <RiskBadge level={residualEval.level} score={residualEval.ir} compact />
          </View>
          {RM050_CRITERIA.map((crit) => (
            <ScoreSelector
              key={`res-${crit.key}`}
              code={crit.code}
              title={crit.title}
              value={residualScore[crit.key]}
              options={crit.options}
              onChange={(val) =>
                setResidualScore((prev) => ({ ...prev, [crit.key]: val }))
              }
            />
          ))}
        </View>

        {/* Section 5: Responsable */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>5. Responsable</Text>
          <TextInput
            style={styles.input}
            value={responsable}
            onChangeText={setResponsable}
            placeholder="Ej. jefe de laboratorio, laboratorista, docente"
          />
        </View>

        <TouchableOpacity
          style={styles.saveBtn}
          onPress={handleSave}
          activeOpacity={0.85}
        >
          <MaterialIcons name="save" size={20} color={COLORS.white} />
          <Text style={styles.saveBtnText}>
            {existingRow ? 'Actualizar Registro IPERC' : 'Guardar en Matriz IPERC'}
          </Text>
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
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  catalogBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(198,146,20,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerEyebrow: {
    color: '#FDE68A',
    fontSize: 11,
    fontWeight: '700',
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '800',
  },
  liveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  liveCol: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  liveLabel: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '700',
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
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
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
  multiline: {
    minHeight: 68,
    textAlignVertical: 'top',
  },
  multilineLarge: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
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
  controlToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  controlToggleActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  controlToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  controlToggleTextActive: {
    color: COLORS.white,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 14,
    ...SHADOWS.card,
  },
  saveBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
});
