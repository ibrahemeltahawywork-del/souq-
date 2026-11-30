<script setup>
import { computed } from 'vue'
const props = defineProps({ name: String, size: { type: Number, default: 24 } })
// accepts the emoji stored in the DB or a plain icon name
const map = { '🍔': 'food', '🛒': 'basket', '💊': 'cross', '🥬': 'leaf', '🏪': 'store' }
const key = computed(() => map[props.name] || props.name || 'store')
const paths = {
  food: 'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10M17 3v8',
  basket: 'M3 9h18l-2 11H5L3 9zM8 9l3-6M16 9l-3-6',
  cross: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  leaf: 'M5 19c0-9 5-14 15-14 0 10-5 15-14 15M5 19l8-8',
  store: 'M3 9l2-5h14l2 5M3 9v11h18V9M3 9h18M10 20v-6h4v6',
  pin: 'M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  bike: 'M5 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 15l4-7h5l5 7M9 8l3 7h-7',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
  bag: 'M5 8h14l1 13H4L5 8zM9 8V6a3 3 0 0 1 6 0v2',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'M4 12l5 5L20 6',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'
}
</script>
<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path :d="paths[key] || paths.store" /></svg>
</template>
