/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        pancake: {
          50: '#FFF8E6',
          100: '#FFEFBF',
          200: '#FFE399',
          300: '#F5C972',
          400: '#F5A623',
          500: '#E68C14',
          600: '#CC720C',
          700: '#995509',
          800: '#663806',
          900: '#331C03',
        },
        sauce: {
          400: '#4A2C2A',
          500: '#3A2220',
          600: '#2E1A18',
        },
        fresh: {
          400: '#7CB342',
          500: '#558B2F',
        }
      },
      fontFamily: {
        display: ['"ZCOOL KuaiLe"', '"Noto Sans SC"', 'system-ui', 'sans-serif'],
        body: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'bounce-in': {
          '0%': { transform: 'scale(0.3)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'float-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-4px)' },
          '75%': { transform: 'translateX(4px)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 5px rgba(245, 166, 35, 0.4)' },
          '50%': { boxShadow: '0 0 20px rgba(245, 166, 35, 0.8)' },
        },
        'steam': {
          '0%': { transform: 'translateY(0) scale(1)', opacity: '0.6' },
          '100%': { transform: 'translateY(-30px) scale(1.5)', opacity: '0' },
        },
      },
      animation: {
        'bounce-in': 'bounce-in 0.6s ease-out',
        'float-up': 'float-up 0.5s ease-out',
        'shake': 'shake 0.4s ease-in-out',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'steam': 'steam 2s ease-out infinite',
      },
    },
  },
  plugins: [],
};
