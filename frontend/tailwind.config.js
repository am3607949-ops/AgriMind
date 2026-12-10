/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#174D35',
          dark: '#0F3424',
          light: '#236C4B'
        },
        emerald: {
          brand: '#249B62',
          glow: '#10B981'
        },
        agrigreen: {
          50: '#F2F8F4',
          100: '#E8F3EA',
          200: '#C9E3CE',
          500: '#249B62',
          700: '#174D35',
          900: '#0F3424'
        },
        charcoal: {
          DEFAULT: '#111827',
          card: '#1F2937',
          border: '#374151'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        arabic: ['Noto Sans Arabic', 'Cairo', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
