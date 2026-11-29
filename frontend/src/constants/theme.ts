/**
 * Shared design tokens and configuration values used by the frontend.
 */
import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0F172A',
    background: '#F4F7FB',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#EFF6FF',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    inputBackground: '#F8FAFC',
    primary: '#2563EB',
    primaryDark: '#1E40AF',
    primarySoft: 'rgba(37, 99, 235, 0.1)',
    success: '#10B981',
    successSoft: 'rgba(16, 185, 129, 0.12)',
    warning: '#F59E0B',
    warningSoft: 'rgba(245, 158, 11, 0.14)',
    danger: '#EF4444',
    dangerSoft: 'rgba(239, 68, 68, 0.1)',
  },
  dark: {
    text: '#F8FAFC',
    background: '#0B1120',
    backgroundElement: '#131C31',
    backgroundSelected: '#1E293B',
    textSecondary: '#94A3B8',
    border: '#24314B',
    inputBackground: '#0F172A',
    primary: '#3B82F6',
    primaryDark: '#1D4ED8',
    primarySoft: 'rgba(59, 130, 246, 0.18)',
    success: '#10B981',
    successSoft: 'rgba(16, 185, 129, 0.16)',
    warning: '#F59E0B',
    warningSoft: 'rgba(245, 158, 11, 0.18)',
    danger: '#F87171',
    dangerSoft: 'rgba(248, 113, 113, 0.16)',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 860;
