/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nano: {
          bg: '#05060a',
          panel: '#0b0e17',
          border: '#1a2030',
          accent: '#00f5d4',
          healer: '#39ff88',
          builder: '#ffb347',
          math: '#8a5cff',
          ui: '#00d4ff',
          muted: '#6b7390',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(0, 245, 212, 0.25)',
      },
      animation: {
        'pulse-slow': 'pulse 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
