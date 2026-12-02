/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          // Forest green primary (was blue) — instant site-wide reskin
          blue: { DEFAULT: '#15583F', dark: '#104B36', light: '#2e7d5b' },
          // Deep green secondary
          green: { DEFAULT: '#0f4a34', dark: '#0b3a28', light: '#1c6b4d' },
          // Muted gold accent
          gold: { DEFAULT: '#D6B66C', dark: '#bfa052', light: '#e8d9ae' },
        },
        ink: '#26332D',
        paper: '#F8FAF9',
        mist: '#EEF1EF',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        bn: ['"Hind Siliguri"', '"Noto Sans Bengali"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
