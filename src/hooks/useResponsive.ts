import { useWindowDimensions } from 'react-native';
import { getResponsiveLayout } from './responsiveLayout';

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  return getResponsiveLayout(width, height);
}
