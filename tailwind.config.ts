import plugin from 'tailwindcss/plugin';
import { palette } from './lib/palette';
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1.25rem',
        sm: '1.5rem',
        lg: '2rem',
        xl: '2.5rem',
      },
      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1200px',
        '2xl': '1360px',
      },
    },
    extend: {
      colors: {
        'ibi-primary': {
          deep: palette.primaryDeep,
          DEFAULT: palette.primary,
          light: palette.primaryLight,
        },
        'ibi-bg': {
          white: palette.bgWhite,
          soft: palette.bgSoft,
          tint: palette.bgTint,
        },
        'ibi-ink': {
          black: palette.inkBlack,
          gray: palette.inkGray,
          muted: palette.inkMuted,
        },
        'ibi-func': {
          paid: palette.paid,
          overdue: palette.overdue,
          pending: palette.pending,
          info: palette.info,
        },
        'ibi-line': palette.line,
        'ibi-line-strong': palette.lineStrong,
      },
      fontFamily: {
        serif: ['var(--ibi-font-serif)', 'Georgia', 'Cambria', 'serif'],
        sans: ['var(--ibi-font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--ibi-font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        'display-xl': [
          'clamp(56px, 7.4vw, 104px)',
          { lineHeight: '1.02', letterSpacing: '-0.025em' },
        ],
        'display-lg': ['clamp(42px, 5vw, 72px)', { lineHeight: '1.06', letterSpacing: '-0.018em' }],
        'display-md': ['clamp(28px, 3vw, 36px)', { lineHeight: '1.14', letterSpacing: '-0.012em' }],
        eyebrow: ['11px', { lineHeight: '1.1', letterSpacing: '0.12em' }],
      },
      letterSpacing: {
        eyebrow: '0.12em',
        serif: '-0.015em',
      },
      borderRadius: { '3xl': '16px', '2xl': '14px', xl: '10px' },
      boxShadow: {
        'ibi-card': 'var(--ibi-shadow-card)',
        'ibi-card-hover': '0 4px 12px #153f3614',
        'ibi-cta': 'var(--ibi-shadow-cta)',
        'ibi-cta-hover': '0 3px 8px #153f3622',
        'ibi-paper': '0 8px 24px #153f3614',
      },
      animation: {
        'ibi-fade-up': 'ibiFadeUp 600ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'ibi-fade-in': 'ibiFadeIn 500ms ease-out both',
        'ibi-shimmer': 'ibiShimmer 2.4s linear infinite',
      },
      keyframes: {
        ibiFadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        ibiFadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        ibiShimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
      },
      transitionTimingFunction: {
        'ibi-emphasized': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      const tokens = Object.fromEntries(
        Object.entries(palette).map(([name, value]) => [
          '--ibi-color-' + name.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase()),
          value,
        ]),
      );
      addBase({ ':root': tokens });
    }),
  ],
};

export default config;
