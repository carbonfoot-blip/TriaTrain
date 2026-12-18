/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        app: {
          bg: '#0B0F17',
          surface: '#131A26',
          surfaceHover: '#192232',
          border: '#222D3E',
          text: '#F8FAFC',
          muted: '#94A3B8',
          accent: '#F97316',
          accentBright: '#FF7A1A',
        },
        brand: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
          950: '#431407',
        },
        swim: {
          DEFAULT: '#06B6D4',
          light: '#67E8F9',
          dark: '#0891B2',
          bg: '#083344',
          glow: 'rgba(6, 182, 212, 0.25)',
        },
        bike: {
          DEFAULT: '#F97316',
          light: '#FDBA74',
          dark: '#EA580C',
          bg: '#431407',
          glow: 'rgba(249, 115, 22, 0.25)',
        },
        run: {
          DEFAULT: '#10B981',
          light: '#6EE7B7',
          dark: '#059669',
          bg: '#064E3B',
          glow: 'rgba(16, 185, 129, 0.25)',
        },
        brick: {
          DEFAULT: '#A855F7',
          light: '#D8B4FE',
          dark: '#9333EA',
          bg: '#3B0764',
          glow: 'rgba(168, 85, 247, 0.25)',
        },
        strength: {
          DEFAULT: '#8B5CF6',
          light: '#C4B5FD',
          dark: '#7C3AED',
          bg: '#2E1065',
          glow: 'rgba(139, 92, 246, 0.25)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        card: '20px',
      },
      boxShadow: {
        'card': '0 10px 30px -12px rgba(0, 0, 0, 0.55)',
        'accent-glow': '0 0 24px -4px rgba(249, 115, 22, 0.45)',
        'glow-swim': '0 0 20px -5px rgba(6, 182, 212, 0.3)',
        'glow-bike': '0 0 20px -5px rgba(249, 115, 22, 0.3)',
        'glow-run': '0 0 20px -5px rgba(16, 185, 129, 0.3)',
        'glow-brick': '0 0 20px -5px rgba(139, 92, 246, 0.3)',
      },
    },
  },
  plugins: [],
}
