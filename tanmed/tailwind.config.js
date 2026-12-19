/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#040F11',
        emeraldNight: '#06181A',
        emeraldDeep: '#0A2528',
        emeraldSurface: '#0E2E32',
        champagne: '#DFD0B8',
        champagneMuted: '#B8A68B',
        aquaGlow: '#7BE4DC',
        aquaSoft: '#B2F0EB',
        clinicalPearl: '#F1F5F6',
        mist: '#9FB0B3',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
