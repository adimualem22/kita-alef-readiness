export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Heebo', 'Assistant', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'] },
      colors: {
        sky: { 50: '#f0f9ff', 100: '#e0f2fe', 200: '#bae6fd', 300: '#7dd3fc', 400: '#38bdf8', 500: '#0ea5e9' },
        mint: { 100: '#d1fae5', 200: '#a7f3d0', 400: '#34d399', 500: '#10b981' },
        sun: { 100: '#fef3c7', 200: '#fde68a', 400: '#fbbf24', 500: '#f59e0b' },
        navy: { 50: '#f1f5f9', 100: '#e2e8f0', 600: '#334155', 700: '#1e293b', 800: '#172033', 900: '#0f172a' },
      },
    },
  },
  plugins: [],
};
