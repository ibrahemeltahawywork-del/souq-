export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: { brand: { DEFAULT: '#0E7C86', dark: '#0A5F67', soft: '#E4F3F4' }, sun: '#FFC83D', coral: '#F2553F', ink: '#16202A', mute: '#6B7785', bg: '#F4F6F7' },
      fontFamily: { sans: ['Cairo', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 1px 2px rgba(22,32,42,.06), 0 4px 14px rgba(22,32,42,.06)', lift: '0 8px 28px rgba(22,32,42,.14)' }
    }
  },
  plugins: []
}
