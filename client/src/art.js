// Illustrations: Twemoji (c) Twitter/X, CC-BY 4.0, https://github.com/jdecked/twemoji
const files = import.meta.glob('./art/*.svg', { eager: true, query: '?url', import: 'default' })
export const art = code => files[`./art/${code}.svg`]
export const sets = {
  '🍔': ['1f354', '1f355', '1f35f', '1f959', '1f964', '1f357', '1f32f', '1f9c3'],
  '🛒': ['1f6d2', '1f95b', '1f35e', '1f9c0', '1f95a', '1f36b', '1f34c', '1f9fb'],
  '💊': ['1f48a', '1fa79', '1f9f4', '1f321', '1f9fc', '1f4a7', '1f34b', '1f33f'],
  '🥬': ['1f345', '1f955', '1f34e', '1f96c', '1f34a', '1f952', '1f347', '1f349'],
  default: ['1f6d2', '1f354', '1f345', '1f48a', '1f95b', '1f381', '1f35e', '1f34a']
}
// product name keywords -> picture
const kw = [
  ['فطيرة|فطير', '1f95e'], ['جبن', '1f9c0'], ['كبدة|لحم|لحمة', '1f356'], ['ساندوتش|سندوتش|سندوتشات', '1f96a'], ['بيبسي|كولا|مشروب|ببسي|مياه|ميه', '1f964'],
  ['عصير|مانجو', '1f9c3'], ['بطاطس', '1f35f'], ['برجر|همبرجر', '1f354'], ['بيتزا', '1f355'], ['فراخ|دجاج|فرخة', '1f357'], ['أرز|رز', '1f35a'], ['سكر|عسل', '1f36f'],
  ['زيت', '1f9f4'], ['شاي', '1f375'], ['قهوة', '2615'], ['مكرونة|معكرونة|باستا', '1f35d'], ['لبن|حليب', '1f95b'], ['بنادول|دواء|قرص|شريط|حبوب', '1f48a'], ['فيتامين', '1f34a'],
  ['طماطم|طماطة', '1f345'], ['خيار', '1f952'], ['برتقال', '1f34a'], ['جزر', '1f955'], ['تفاح', '1f34e'], ['موز', '1f34c'], ['ليمون', '1f34b'], ['بصل', '1f9c5'], ['بطاطا|بطاطس', '1f954'],
  ['خس|سلطة|جرجير', '1f96c'], ['عنب', '1f347'], ['بطيخ', '1f349'], ['خبز|عيش', '1f35e'], ['بيض', '1f95a'], ['شوكولاتة|شيكولاتة', '1f36b'], ['بسكويت', '1f36a'], ['كيك|حلو', '1f370'], ['صابون|منظف', '1f9fc'], ['شاش|بلاستر|جرح', '1fa79']
].map(([re, c]) => [new RegExp(re), c])
export function pick(label, icon, seed = 0) {
  for (const [re, c] of kw) if (re.test(label || '')) return c
  const s = sets[icon] || sets.default
  return s[Math.abs(seed) % s.length]
}
export const tones = [['#0E7C86', '#5CC8CF'], ['#F2553F', '#FFA58F'], ['#5B4BC4', '#A99CF2'], ['#2E8B57', '#8FDAAE'], ['#E39200', '#FFD36B'], ['#C2417C', '#F2A6CC']]
export const toneFor = (icon, seed) => {
  const base = { '🍔': 1, '🛒': 0, '💊': 2, '🥬': 3 }[icon]
  return tones[base ?? Math.abs(seed) % tones.length]
}
