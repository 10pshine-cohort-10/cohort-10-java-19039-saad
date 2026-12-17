/** Design tokens: Sand + Charcoal. */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#E2CA76',
        sand: {
          50: '#F9F3E4',
          100: '#F3E7C8',
          200: '#EADAA5',
          300: '#D9C98A',
          400: '#C7AF66',
        },
        charcoal: {
          900: '#212222',
          800: '#2B2C2C',
          700: '#3A3B3B',
          600: '#4C4D4D',
          500: '#686A6A',
          400: '#8A8B8B',
        },
        bronze: {
          100: '#F4E7BF',
          400: '#BE9D57',
          500: '#A3813E',
          600: '#84652E',
        },
        success: { 50: '#EEF4EF', 600: '#4F7A5A' },
        danger: { 50: '#FAEFED', 600: '#A5483F' },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '10px 10px 24px rgba(33, 34, 34, 0.12), -10px -10px 24px rgba(255, 255, 255, 0.24)',
        inset: 'inset 6px 6px 12px rgba(33, 34, 34, 0.08), inset -6px -6px 12px rgba(255, 255, 255, 0.38)',
      },
    },
  },
  plugins: [],
};
