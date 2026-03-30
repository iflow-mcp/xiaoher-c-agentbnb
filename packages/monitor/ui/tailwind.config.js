/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Geist Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        monitor: {
          bg: '#0a0e17',
          surface: '#111827',
          border: '#1f2937',
          text: '#e5e7eb',
          muted: '#6b7280',
          success: '#10b981',
          warning: '#f59e0b',
          error: '#f43f5e',
          info: '#06b6d4',
          accent: '#8b5cf6',
        },
      },
    },
  },
  plugins: [],
};
