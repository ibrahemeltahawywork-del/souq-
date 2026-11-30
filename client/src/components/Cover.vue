<script setup>
import { computed } from 'vue'
import Icon from './Icon.vue'
// Shop / product picture. Uses image_url when the vendor set one, otherwise a tinted placeholder with the category icon.
const props = defineProps({ src: String, seed: { type: Number, default: 0 }, icon: String, label: String, square: Boolean })
const tones = [['#0E7C86', '#7FD1D6'], ['#F2553F', '#FFB199'], ['#5B4BC4', '#B9B0F5'], ['#2E8B57', '#A8E0BC'], ['#D98A00', '#FFD98A'], ['#C2417C', '#F4B3D2']]
const t = computed(() => tones[Math.abs(props.seed) % tones.length])
</script>
<template>
  <div class="relative h-full w-full overflow-hidden" :style="{ background: `linear-gradient(135deg, ${t[0]}, ${t[1]})` }">
    <img v-if="src" :src="src" :alt="label || ''" class="absolute inset-0 h-full w-full object-cover" loading="lazy" />
    <template v-else>
      <span class="absolute -end-6 -top-6 h-28 w-28 rounded-full bg-white/15"></span>
      <span class="absolute -bottom-8 start-4 h-24 w-24 rounded-full bg-white/10"></span>
      <div class="absolute inset-0 grid place-items-center text-white/90"><Icon :name="icon || 'store'" :size="square ? 30 : 56" /></div>
    </template>
  </div>
</template>
