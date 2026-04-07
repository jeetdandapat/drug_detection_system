/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        midnight: { 50: '#e8e9f3', 100: '#c5c8e3', 200: '#9fa4d0', 300: '#7780bc', 400: '#5761ad', 500: '#3641a0', 600: '#2e3892', 700: '#242c80', 800: '#1a2070', 900: '#0b1254' },
        crimson: { 400: '#f44336', 500: '#e53935', 600: '#c62828', 700: '#b71c1c' },
        emerald: { 400: '#4caf50', 500: '#43a047', 600: '#2e7d32' },
        amber: { 400: '#ffa726', 500: '#fb8c00', 600: '#e65100' },
        surface: '#0d1117',
        'surface-2': '#161b22',
        'surface-3': '#21262d',
        border: '#30363d',
      },
      fontFamily: {
        sans: ['Inter var', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
      },
      keyframes: {
        slideIn: { '0%': { transform: 'translateX(-10px)', opacity: 0 }, '100%': { transform: 'translateX(0)', opacity: 1 } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
      }
    }
  },
  plugins: []
}
