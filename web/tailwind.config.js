/**
 * Design tokens. The same values are exposed as CSS custom properties in
 * src/styles/tokens.css (keep both in sync).
 * @type {import('tailwindcss').Config}
 */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    screens: {
      tablet: '744px',
      lg: '1024px',
      xl: '1440px'
    },
    extend: {
      colors: {
        bg: '#0A0A0B',
        surface: '#121214',
        'surface-2': '#1A1A1D',
        border: 'rgba(255,255,255,.08)',
        'border-strong': 'rgba(255,255,255,.18)',
        text: '#F5F5F7',
        muted: '#A1A1AA',
        accent: '#F0301C',
        'accent-strong': '#C8240F',
        whatsapp: '#25D366',
        'whatsapp-strong': '#128C4B',
        'skeleton-bg': '#0F0F0F',
        skeleton: '#3F3F3F'
      },
      fontFamily: {
        display: ['"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace']
      },
      letterSpacing: {
        display: '-0.03em',
        eyebrow: '0.14em'
      },
      borderRadius: {
        card: '20px',
        pill: '999px'
      },
      zIndex: {
        background: '0',
        content: '10',
        floating: '30',
        bottomnav: '40',
        header: '50',
        sheet: '60',
        lightbox: '70',
        gate: '80',
        intro: '90'
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)'
      },
      maxWidth: {
        site: '1360px'
      },
      minHeight: {
        tap: '48px'
      },
      minWidth: {
        tap: '48px'
      }
    }
  },
  plugins: []
};
