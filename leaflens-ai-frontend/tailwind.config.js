/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        parchment: '#F1EDE4',
        'parchment-dark': '#E7E0D2',
        moss: '#16241C',
        'moss-soft': '#22352A',
        fern: {
          50: '#EEF5EC',
          100: '#D6E8D1',
          300: '#9CC48F',
          500: '#4C7A46',
          600: '#3D6B39',
          700: '#2E522C',
          900: '#16241C',
        },
        chlorophyll: '#8FBF6F',
        spore: '#A85A2E',
        bark: '#6B5A45',
        mist: '#C9D2C4',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Public Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      backgroundSize: {
        grid: '24px 24px',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(0%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        'label-in': {
          '0%': { transform: 'translateY(12px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        drift: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-14px) rotate(4deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        scanline: 'scanline 2.2s linear infinite',
        'label-in': 'label-in 0.5s ease-out forwards',
        drift: 'drift 6s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
}

