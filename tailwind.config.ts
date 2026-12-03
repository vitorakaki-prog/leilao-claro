import type { Config } from 'tailwindcss';
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['var(--font-inter)', 'Helvetica Neue', 'system-ui', 'sans-serif'] },
      colors: {
        marca: { DEFAULT: '#1a1a1a' },
        semaforo: { A: '#15803d', B: '#4ade80', C: '#facc15', D: '#fb923c', E: '#dc2626' },
      },
    },
  },
  plugins: [],
} satisfies Config;
