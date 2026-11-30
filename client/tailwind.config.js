export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: { brand: { DEFAULT: '#0E7C86', dark: '#0A5F67', soft: '#E1F1F2' }, sun: '#FFC83D', coral: '#F2553F', ink: '#1A222E', mute: '#66707C', bg: '#F7F5F2' },
      fontFamily: { sans: ['Cairo', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 1px 2px rgba(26,34,46,.05), 0 6px 20px rgba(26,34,46,.06)', lift: '0 10px 30px rgba(26,34,46,.13)' }
    }
  },
  plugins: []
}
