/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#2563EB',
          dark: '#1E40AF',
          light: '#3B82F6',
          soft: 'rgba(37, 99, 235, 0.1)',
          softDark: 'rgba(59, 130, 246, 0.18)',
        },
        surface: {
          light: '#F4F7FB',
          dark: '#0B1120',
          card: '#FFFFFF',
          cardDark: '#131C31',
          input: '#F8FAFC',
          inputDark: '#0F172A',
          selected: '#EFF6FF',
          selectedDark: '#1E293B',
        },
        edge: {
          light: '#E2E8F0',
          dark: '#24314B',
        },
        ink: {
          light: '#0F172A',
          dark: '#F8FAFC',
          muted: '#64748B',
          mutedDark: '#94A3B8',
        },
        status: {
          success: '#10B981',
          successSoft: 'rgba(16, 185, 129, 0.12)',
          successSoftDark: 'rgba(16, 185, 129, 0.16)',
          warning: '#F59E0B',
          warningSoft: 'rgba(245, 158, 11, 0.14)',
          warningSoftDark: 'rgba(245, 158, 11, 0.18)',
          danger: '#EF4444',
          dangerDark: '#F87171',
          dangerSoft: 'rgba(239, 68, 68, 0.1)',
          dangerSoftDark: 'rgba(248, 113, 113, 0.16)',
        },
      },
      maxWidth: {
        content: '860px',
      },
    },
  },
  plugins: [],
};
