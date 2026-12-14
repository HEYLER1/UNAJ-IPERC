import { useWindowDimensions } from 'react-native';

export function useResponsive() {
  const { width, height } = useWindowDimensions();

  const isCompact = width < 360;
  const isTablet = width >= 768;
  const isLandscape = width > height;

  const horizontalPadding = isCompact ? 14 : isTablet ? 28 : 18;
  const contentMaxWidth = isTablet ? 880 : isLandscape ? 680 : undefined;
  const formMaxWidth = isTablet ? 560 : isLandscape ? 520 : undefined;

  return {
    width,
    height,
    isCompact,
    isTablet,
    isLandscape,
    horizontalPadding,
    contentMaxWidth,
    formMaxWidth,
  };
}
