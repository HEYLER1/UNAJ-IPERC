import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CriterionOption } from '../constants/rm050';
import { COLORS } from '../constants/theme';
import { ScoreValue } from '../types/iperc';

interface ScoreSelectorProps {
  code: string;
  title: string;
  value?: ScoreValue;
  options: CriterionOption[];
  onChange: (value: ScoreValue) => void;
}

export function ScoreSelector({
  code,
  title,
  value,
  options,
  onChange,
}: ScoreSelectorProps) {
  const selectedOption = options.find((o) => o.value === value);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.codePill}>
          <Text style={styles.codeText}>{code}</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>

      <View style={styles.buttonsRow}>
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <TouchableOpacity
              key={opt.value}
              activeOpacity={0.75}
              onPress={() => onChange(opt.value)}
              style={[styles.optionBtn, active && styles.optionBtnActive]}
            >
              <Text style={[styles.optionValue, active && styles.optionValueActive]}>
                {opt.value}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.optionLabel, active && styles.optionLabelActive]}
              >
                {opt.label.split(' - ')[1] ?? opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {selectedOption && (
        <Text style={styles.helperText}>{selectedOption.detail}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  codePill: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  codeText: {
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 12,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  optionBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  optionBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  optionValue: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  optionValueActive: {
    color: COLORS.white,
  },
  optionLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  optionLabelActive: {
    color: '#DCE7FF',
  },
  helperText: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 5,
    paddingLeft: 2,
  },
});
