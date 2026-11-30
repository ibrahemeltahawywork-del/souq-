<script setup>
import { computed } from 'vue'
import { art, sets, pick, toneFor } from '../art.js'
// Picture for a shop or product: the uploaded image if any, otherwise an illustrated scene.
const props = defineProps({ src: String, seed: { type: Number, default: 0 }, icon: String, label: String, square: Boolean })
const t = computed(() => toneFor(props.icon, props.seed))
const main = computed(() => art(pick(props.square ? props.label : '', props.icon, props.seed)))
const scatter = computed(() => {
  const s = sets[props.icon] || sets.default
  const pos = [[8, 14, -14, 30], [78, 8, 12, 26], [16, 64, 10, 34], [70, 62, -10, 30], [44, 6, 6, 20], [88, 40, 14, 22], [4, 40, -8, 20]]
  return pos.map((p, i) => ({ code: s[(i + 1 + Math.abs(props.seed)) % s.length], x: p[0], y: p[1], r: p[2], w: p[3] }))
})
const loaded = (e) => e.target.classList.remove('opacity-0')
</script>
<template>
  <div class="relative h-full w-full overflow-hidden" :style="{ background: `radial-gradient(circle at 25% 20%, ${t[1]}, ${t[0]} 70%)` }">
    <template v-if="!src">
      <span class="absolute inset-0 opacity-20" style="background-image:radial-gradient(#fff 1.4px,transparent 1.4px);background-size:14px 14px"></span>
      <template v-if="!square">
        <img v-for="(d, i) in scatter" :key="i" :src="art(d.code)" alt="" class="absolute opacity-40 drop-shadow" :style="{ insetInlineStart: d.x + '%', top: d.y + '%', width: d.w * 1.5 + 'px', transform: `rotate(${d.r}deg)` }" />
        <img :src="art(pick(label, icon, seed))" alt="" class="absolute left-1/2 top-1/2 h-[62%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_8px_10px_rgba(0,0,0,.25)] transition duration-300 group-hover:scale-110" />
      </template>
      <img v-else :src="main" alt="" class="absolute left-1/2 top-1/2 h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_4px_5px_rgba(0,0,0,.25)]" />
    </template>
    <img v-else :src="src" :alt="label || ''" class="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:scale-105" loading="lazy" @load="loaded" />
  </div>
</template>
