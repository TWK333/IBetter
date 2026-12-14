import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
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
          deep: 'var(--ibi-color-primary-deep)',
          DEFAULT: 'var(--ibi-color-primary)',
          light: 'var(--ibi-color-primary-light)',
        },
        'ibi-bg': {
          white: 'var(--ibi-color-bg-white)',
          soft: 'var(--ibi-color-bg-soft)',
          tint: 'var(--ibi-color-bg-tint)',
        },
        'ibi-ink': {
          black: 'var(--ibi-color-ink-black)',
          gray: 'var(--ibi-color-ink-gray)',
          muted: 'var(--ibi-color-ink-muted)',
        },
        'ibi-func': {
          paid: 'var(--ibi-color-paid)',
          overdue: 'var(--ibi-color-overdue)',
          pending: 'var(--ibi-color-pending)',
          info: 'var(--ibi-color-info)',
        },
        'ibi-line': 'var(--ibi-color-line)',
        'ibi-line-strong': 'var(--ibi-color-line-strong)',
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
        'display-lg': [
          'clamp(42px, 5vw, 72px)',
          { lineHeight: '1.06', letterSpacing: '-0.018em' },
        ],
        'display-md': [
          'clamp(30px, 3.4vw, 44px)',
          { lineHeight: '1.14', letterSpacing: '-0.012em' },
        ],
        'eyebrow': ['11px', { lineHeight: '1.1', letterSpacing: '0.32em' }],
      },
      letterSpacing: {
        eyebrow: '0.32em',
        serif: '-0.015em',
      },
      boxShadow: {
        'ibi-card': '0 1px 2px rgba(10,10,10,0.04), 0 8px 24px rgba(30,58,138,0.06)',
        'ibi-card-hover':
          '0 1px 2px rgba(10,10,10,0.05), 0 16px 40px rgba(30,58,138,0.10)',
        'ibi-cta': '0 8px 20px rgba(37,99,235,0.28)',
        'ibi-cta-hover': '0 10px 28px rgba(37,99,235,0.38)',
        'ibi-paper':
          '0 24px 64px -12px rgba(15,23,42,0.18), 0 8px 24px -8px rgba(30,58,138,0.08)',
        'ibi-nav': '0 1px 0 rgba(15,23,42,0.04)',
      },
      backgroundImage: {
        'ibi-gradient-primary':
          'linear-gradient(135deg, #1E3A8A 0%, #2563EB 55%, #60A5FA 100%)',
        'ibi-gradient-primary-hover':
          'linear-gradient(120deg, #1E3A8A 0%, #2563EB 55%, #60A5FA 100%)',
        'ibi-gradient-soft':
          'linear-gradient(135deg, rgba(30,58,138,0.08) 0%, rgba(37,99,235,0.06) 60%, rgba(96,165,250,0.04) 100%)',
        'ibi-glow':
          'radial-gradient(1200px 560px at 12% -10%, rgba(37,99,235,0.14), transparent 60%), radial-gradient(900px 520px at 100% 0%, rgba(30,58,138,0.08), transparent 55%)',
        'ibi-grid':
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><path d='M56 0H0v56' fill='none' stroke='%230f172a' stroke-opacity='0.035' stroke-width='1'/></svg>\")",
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
  plugins: [],
};

export default config;
