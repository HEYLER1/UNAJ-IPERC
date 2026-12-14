import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { HAZARD_TYPE_COLORS, RISK_COLORS } from '../constants/theme';
import { HazardType, RiskLevel } from '../types/iperc';

export function RiskBadge({
  level,
  score,
  compact = false,
}: {
  level: RiskLevel;
  score?: number;
  compact?: boolean;
}) {
  const palette = RISK_COLORS[level];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.badgeBg },
        compact && styles.badgeCompact,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: palette.bg }]} />
      <Text
        style={[
          styles.badgeText,
          { color: palette.badgeText },
          compact && styles.badgeTextCompact,
        ]}
      >
        {level}
        {typeof score === 'number' ? ` (${score})` : ''}
      </Text>
    </View>
  );
}

export function HazardTypeChip({ type }: { type: HazardType }) {
  const palette = HAZARD_TYPE_COLORS[type];
  return (
    <View style={[styles.typeChip, { backgroundColor: palette.bg }]}>
      <MaterialIcons
        name={palette.icon as keyof typeof MaterialIcons.glyphMap}
        size={13}
        color={palette.color}
      />
      <Text style={[styles.typeText, { color: palette.color }]}>{type}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 5,
    alignSelf: 'flex-start',
  },
  badgeCompact: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  badgeTextCompact: {
    fontSize: 11,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
    alignSelf: 'flex-start',
  },
  typeText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
