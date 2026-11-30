export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: { paper: '#F4ECDD', sand: '#EADFCA', ink: '#1E2433', brick: '#B03A1D', saffron: '#E4A12E', olive: '#58693A', line: '#CDBD9F' },
      fontFamily: { display: ['"Reem Kufi"', 'serif'], sans: ['"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'] },
      boxShadow: { stall: '4px 4px 0 0 #1E2433', stallsm: '2px 2px 0 0 #1E2433' }
    }
  },
  plugins: []
}
