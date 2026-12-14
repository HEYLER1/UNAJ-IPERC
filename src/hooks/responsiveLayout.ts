export function getResponsiveLayout(width: number, height: number) {
  const isCompact = width < 360;
  const isTablet = width >= 768;
  const isLandscape = width > height;

  return {
    width,
    height,
    isCompact,
    isTablet,
    isLandscape,
    horizontalPadding: isCompact ? 14 : isTablet ? 28 : 18,
    contentMaxWidth: isTablet ? 880 : isLandscape ? 680 : undefined,
    formMaxWidth: isTablet ? 560 : isLandscape ? 520 : undefined,
  };
}
