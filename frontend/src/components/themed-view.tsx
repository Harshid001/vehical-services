/**
 * Reusable interface building blocks shared by frontend screens.
 */
import { View, type ViewProps } from 'react-native';

import { ThemeColor } from '@/constants/theme';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  type?: ThemeColor;
  className?: string;
};

const SURFACE_CLASSES: Partial<Record<ThemeColor, string>> = {
  background: 'bg-surface-light dark:bg-surface-dark',
  backgroundElement: 'bg-surface-card dark:bg-surface-cardDark',
  backgroundSelected: 'bg-surface-selected dark:bg-surface-selectedDark',
  inputBackground: 'bg-surface-input dark:bg-surface-inputDark',
};

export function ThemedView({
  style,
  lightColor,
  darkColor,
  type,
  className,
  ...otherProps
}: ThemedViewProps) {
  const hasBgClass = !!className && /\bbg-/.test(className);
  const bgClass = type
    ? (SURFACE_CLASSES[type] ?? SURFACE_CLASSES.background)
    : hasBgClass
      ? ''
      : SURFACE_CLASSES.background;

  const classes = [bgClass, className].filter(Boolean).join(' ');

  return <View className={classes} style={style} {...otherProps} />;
}
