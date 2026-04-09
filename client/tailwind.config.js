/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1F6B45',
          dark: '#155237',
          light: '#52B788',
        },
      },
      keyframes: {
        'bounce-node': {
          '0%, 100%': { transform: 'translateY(0px) scale(1)' },
          '40%': { transform: 'translateY(-10px) scale(1.07)' },
          '60%': { transform: 'translateY(-5px) scale(1.04)' },
        },
        'pulse-ring': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(16,185,129,0.5)' },
          '50%': { boxShadow: '0 0 0 10px rgba(16,185,129,0)' },
        },
        'wiggle': {
          '0%, 100%': { transform: 'rotate(-6deg)' },
          '50%': { transform: 'rotate(6deg)' },
        },
        'pop-in': {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '70%': { transform: 'scale(1.1)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'bounce-node': 'bounce-node 1.6s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 1.8s ease-in-out infinite',
        'wiggle': 'wiggle 1.2s ease-in-out infinite',
        'pop-in': 'pop-in 0.4s cubic-bezier(0.175,0.885,0.32,1.275) forwards',
        'float': 'float 2.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
