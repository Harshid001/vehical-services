/**
 * Reusable interface building blocks shared by frontend screens.
 */
import { Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
  className?: string;
};

const TYPE_CLASSES: Record<NonNullable<ThemedTextProps['type']>, string> = {
  small: 'text-[14px] leading-5 font-medium',
  smallBold: 'text-[14px] leading-5 font-bold',
  default: 'text-[16px] leading-6 font-medium',
  title: 'text-[48px] leading-[52px] font-semibold',
  subtitle: 'text-[32px] leading-[44px] font-semibold',
  link: 'text-[14px] leading-[30px]',
  linkPrimary: 'text-[14px] leading-[30px] text-[#3c87f7]',
  code: 'text-[12px] font-medium android:font-bold',
};

const COLOR_CLASSES: Partial<Record<ThemeColor, string>> = {
  text: 'text-ink-light dark:text-ink-dark',
  textSecondary: 'text-ink-muted dark:text-ink-mutedDark',
  primary: 'text-brand dark:text-brand-light',
  primaryDark: 'text-brand-dark',
  success: 'text-status-success',
  warning: 'text-status-warning',
  danger: 'text-status-danger dark:text-status-dangerDark',
};

const HAS_TEXT_COLOR_RE =
  /\btext-(?:white|black|transparent|current|slate-|gray-|blue-|emerald-|red-|amber-|ink-|brand|status-|\[#)/;

export function ThemedText({
  style,
  type = 'default',
  themeColor,
  className,
  ...rest
}: ThemedTextProps) {
  const hasExplicitColor = !!className && HAS_TEXT_COLOR_RE.test(className);
  const colorClass = themeColor
    ? (COLOR_CLASSES[themeColor] ?? COLOR_CLASSES.text)
    : type === 'linkPrimary' || hasExplicitColor
      ? ''
      : COLOR_CLASSES.text;

  const classes = [colorClass, TYPE_CLASSES[type], className].filter(Boolean).join(' ');

  return (
    <Text
      className={classes}
      style={[type === 'code' ? { fontFamily: Fonts.mono } : undefined, style]}
      {...rest}
    />
  );
}
