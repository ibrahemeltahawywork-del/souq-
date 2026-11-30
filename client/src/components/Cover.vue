<script setup>
import { computed } from 'vue'
import Icon from './Icon.vue'
// Shop/product visual: the photo when one exists, otherwise a quiet monogram tile.
const props = defineProps({ src: String, seed: { type: Number, default: 0 }, icon: String, label: String, square: Boolean })
const tones = [['#0E7C86', '#E1F1F2'], ['#B3541E', '#FBEADF'], ['#5B4BC4', '#ECE9FA'], ['#2E7D4F', '#E3F2E9'], ['#A87B00', '#FAF0D6'], ['#A83767', '#F9E4EE']]
const t = computed(() => tones[Math.abs(props.seed) % tones.length])
const letter = computed(() => (props.label || '').trim().replace(/^(مطعم|سوبر ماركت|صيدلية|محل)\s+/, '').replace(/^ال/, '')[0] || 'س')
const loaded = e => e.target.classList.remove('opacity-0')
</script>
<template>
  <div class="relative h-full w-full overflow-hidden" :style="{ background: t[1] }">
    <img v-if="src" :src="src" :alt="label || ''" class="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:scale-[1.04]" loading="lazy" @load="loaded" />
    <div v-else class="absolute inset-0 grid place-items-center">
      <Icon :name="icon" :size="square ? 84 : 150" class="absolute opacity-[0.07]" :style="{ color: t[0] }" />
      <span class="grid place-items-center rounded-full font-extrabold text-white shadow-card" :class="square ? 'h-10 w-10 text-lg' : 'h-16 w-16 text-3xl'" :style="{ background: t[0] }">{{ letter }}</span>
    </div>
  </div>
</template>
