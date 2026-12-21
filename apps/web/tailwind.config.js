/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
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
          blue: 'rgb(var(--lumio-accent-rgb) / <alpha-value>)',
          'blue-dark': 'rgb(var(--lumio-accent-bright-rgb) / <alpha-value>)',
          red: '#B91C1C',
          yellow: '#A16207',
          text: '#14212B',
          border: 'rgb(var(--lumio-border-rgb) / <alpha-value>)',
          bg: 'rgb(var(--lumio-bg-rgb) / <alpha-value>)',
          'bg-dark': 'rgb(var(--lumio-bg-dark-rgb) / <alpha-value>)',
          'surface-dark': 'rgb(var(--lumio-surface-dark-rgb) / <alpha-value>)',
          'card-dark': 'rgb(var(--lumio-surface-dark-rgb) / <alpha-value>)',
          'border-dark': 'rgb(var(--lumio-border-dark-rgb) / <alpha-value>)',
          'text-dark': '#F1F7FB',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgb(var(--lumio-accent-bright-rgb) / 0.35), 0 12px 32px -16px rgb(var(--lumio-accent-bright-rgb) / 0.35)',
      },
    },
  },
  plugins: [],
};
