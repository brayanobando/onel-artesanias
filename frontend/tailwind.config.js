/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // O'nel brand palette
        onel: {
          50:  '#fdf8f0',
          100: '#faefd9',
          200: '#f5d9a8',
          300: '#efbc6d',
          400: '#e89b3a',
          500: '#d4751a',
          600: '#b85c12',
          700: '#964411',
          800: '#7a3716',
          900: '#652f15',
          950: '#3a1508',
        },
        dark: {
          50:  '#f5f0eb',
          100: '#e8ddd2',
          200: '#d1bba4',
          300: '#b99470',
          400: '#a37648',
          500: '#8b5e32',
          600: '#6e4825',
          700: '#4f3219',
          800: '#2e1c0d',
          900: '#1a0f05',
          950: '#0d0702',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
      },
      backgroundImage: {
        'onel-gradient': 'linear-gradient(135deg, #e63946 0%, #f4a261 20%, #e9c46a 40%, #2a9d8f 60%, #264653 80%, #6a0572 100%)',
        'onel-gradient-h': 'linear-gradient(90deg, #e63946 0%, #f4a261 16%, #e9c46a 33%, #2a9d8f 50%, #264653 66%, #6a0572 83%, #e63946 100%)',
        'hero-overlay': 'linear-gradient(to right, rgba(13,7,2,0.92) 0%, rgba(13,7,2,0.6) 50%, rgba(13,7,2,0.2) 100%)',
      },
      animation: {
        'gradient-x': 'gradient-x 4s ease infinite',
        'fade-in': 'fade-in 0.5s ease-out',
        'slide-up': 'slide-up 0.4s ease-out',
      },
      keyframes: {
        'gradient-x': {
          '0%, 100%': { 'background-position': '0% 50%' },
          '50%': { 'background-position': '100% 50%' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
