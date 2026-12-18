/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        emerald: {
          950: '#041f15',
          900: '#073524',
          850: '#0a4630',
          800: '#0e583d',
        },
        gold: {
          300: '#fbe69c',
          400: '#f7d774',
          500: '#d4af37',
          600: '#b59022',
          700: '#8e6f14',
        },
        charcoal: {
          950: '#070b09',
          900: '#0d1411',
          800: '#15201b',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'gold-glow': '0 0 28px -4px rgba(212, 175, 55, 0.35)',
        'gold-glow-lg': '0 0 45px -6px rgba(247, 215, 116, 0.45)',
        'emerald-glass': '0 20px 50px -12px rgba(0, 0, 0, 0.65)',
      },
      animation: {
        'marquee': 'marquee 34s linear infinite',
        'spin-slow': 'spin 18s linear infinite',
        'float-3d': 'float3d 5s ease-in-out infinite',
        'pulse-gold': 'pulseGold 2.8s ease-in-out infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        float3d: {
          '0%, 100%': { transform: 'translateY(0px) rotateY(0deg)' },
          '50%': { transform: 'translateY(-8px) rotateY(14deg)' },
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(212, 175, 55, 0.4)' },
          '50%': { boxShadow: '0 0 0 12px rgba(212, 175, 55, 0)' },
        },
      },
    },
  },
  plugins: [],
};
