import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../constants/theme';
import { useResponsive } from '../hooks/useResponsive';

interface TabRoute {
  key: string;
  name: string;
}

interface FloatingTabBarProps {
  state: {
    index: number;
    routes: TabRoute[];
  };
  descriptors: Record<string, { options?: { title?: string } }>;
  navigateToTab?: (routeKey: string) => void;
  navigation?: {
    emit: (event: {
      type: 'tabPress';
      target: string;
      canPreventDefault: boolean;
    }) => { defaultPrevented: boolean };
    navigate: (name: string) => void;
  };
}

const TAB_ICONS: Record<string, keyof typeof MaterialIcons.glyphMap> = {
  index: 'home',
  modulos: 'apps',
  perfil: 'person-outline',
};

const TAB_LABELS: Record<string, string> = {
  index: 'Inicio',
  modulos: 'Módulos',
  perfil: 'Perfil',
};

export function FloatingTabBar({
  state,
  descriptors,
  navigateToTab,
  navigation,
}: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();
  const { isCompact, isTablet } = useResponsive();
  const bottomOffset = Math.max(insets.bottom, Platform.OS === 'ios' ? 14 : 12);

  return (
    <View
      style={[
        styles.wrapper,
        { bottom: bottomOffset, left: isCompact ? 14 : 24, right: isCompact ? 14 : 24 },
      ]}
      pointerEvents="box-none"
    >
      <View style={[styles.pillContainer, isTablet && { maxWidth: 440 }]}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const iconName = TAB_ICONS[route.name] ?? 'circle';
          const label =
            TAB_LABELS[route.name] ??
            descriptors[route.key]?.options?.title ??
            route.name;

          const onPress = () => {
            if (isFocused) return;
            if (navigateToTab) {
              navigateToTab(route.key);
              return;
            }
            if (navigation) {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={onPress}
              activeOpacity={0.8}
              style={[styles.tabItem, isFocused && styles.tabItemActive]}
            >
              <MaterialIcons
                name={iconName}
                size={22}
                color={isFocused ? COLORS.primary : COLORS.textMuted}
              />
              <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 24,
    right: 24,
    alignItems: 'center',
  },
  pillContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 34,
    paddingHorizontal: 8,
    paddingVertical: 6,
    width: '100%',
    maxWidth: 360,
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.floatingBar,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 26,
    gap: 2,
  },
  tabItemActive: {
    backgroundColor: COLORS.primarySoft,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
