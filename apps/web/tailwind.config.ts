import type { Config } from 'tailwindcss';

export default <Partial<Config>>{
  content: [
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './app.vue',
    './error.vue',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#f0f7ff',
          100: '#e0eefe',
          200: '#bcdcfd',
          300: '#84c1fb',
          400: '#4a9ff6',
          500: '#2280eb',
          600: '#1366c9',
          700: '#1052a3',
          800: '#114686',
          900: '#133c70',
          950: '#0c2548',
        },
      },
      fontFamily: {
        sans: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Inter',
          'sans-serif',
        ],
      },
    },
  },
};
