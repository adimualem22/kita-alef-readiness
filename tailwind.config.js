export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Heebo', 'Assistant', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
        display: ['Rubik', 'Heebo', 'system-ui', 'sans-serif'],
      },
      boxShadow: { soft: '0 6px 0 rgba(47,40,83,0.06), 0 10px 24px -8px rgba(47,40,83,0.18)' },
      colors: {
        sky: { 50: '#f3f4ff', 100: '#e6e8ff', 200: '#c9ceff', 300: '#a5adff', 400: '#7c86f7', 500: '#5b63e6' },
        mint: { 100: '#d5f5ee', 200: '#a8eadb', 400: '#3cc9a7', 500: '#16a888' },
        sun: { 100: '#ffeadb', 200: '#ffd3b5', 400: '#ffa66e', 500: '#f9733f' },
        navy: { 50: '#f4f2fb', 100: '#e7e3f3', 600: '#4a4270', 700: '#2f2853', 800: '#241e44', 900: '#17122e' },
      },
    },
  },
  plugins: [],
};
