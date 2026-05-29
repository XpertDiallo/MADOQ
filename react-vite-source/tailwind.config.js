/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EEF6FF',
          100: '#DBECFF',
          500: '#06B6D4',
          600: '#069EC2',
          700: '#1E40AF',
          800: '#153795',
          900: '#0F2B77',
          950: '#0F172A'
        },
        neutral: { 25: '#FBFCFE' }
      },
      boxShadow: {
        panel: '0 14px 36px rgba(15, 23, 42, 0.08)',
        drawer: '-20px 0 42px rgba(15, 23, 42, 0.14)'
      },
      fontFamily: {
        sans: ['Inter', 'Arial', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace']
      }
    }
  },
  plugins: []
};
