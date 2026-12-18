/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4fa',
          100: '#dce5f2',
          200: '#b8cbe6',
          300: '#8aa7d4',
          400: '#5b80bf',
          500: '#3a5fa3',
          600: '#294885',
          700: '#1e3666',
          800: '#15274a',
          900: '#0d1a33',
          950: '#081021',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
