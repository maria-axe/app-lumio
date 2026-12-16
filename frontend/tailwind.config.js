/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        xs: ['0.875rem', { lineHeight: '1.375rem' }],
        sm: ['0.9375rem', { lineHeight: '1.5rem' }],
        base: ['1rem', { lineHeight: '1.625rem' }],
      },
      borderRadius: {
        DEFAULT: '0.375rem',
        sm: '0.25rem',
        md: '0.375rem',
        lg: '0.5rem',
        xl: '0.75rem',
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      colors: {
        duo: {
          green: '#2F6D00',
          'green-dark': '#58A700',
          blue: '#085F8C',
          'blue-dark': '#1899D6',
          red: '#B91C1C',
          yellow: '#A16207',
          text: '#1F2937',
          border: '#CBD5E1',
          bg: '#F8FAFC',
          'bg-dark': '#131F24',
          'surface-dark': '#1F2A30',
          'card-dark': '#1F2A30',
          'border-dark': '#37464F',
          'text-dark': '#F1F7FB',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(28,176,246,0.35), 0 12px 32px -16px rgba(28,176,246,0.35)',
      },
    },
  },
  plugins: [],
};
