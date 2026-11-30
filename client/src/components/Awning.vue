<script setup>
import { computed } from 'vue'
const props = defineProps({ seed: { type: Number, default: 0 }, tall: Boolean })
const pairs = [['#B03A1D', '#F4ECDD'], ['#1E2433', '#E4A12E'], ['#58693A', '#F4ECDD'], ['#C0652B', '#1E2433'], ['#2F5D62', '#F4ECDD']]
const c = computed(() => pairs[Math.abs(props.seed) % pairs.length])
</script>
<template><div class="awning" :style="{ '--a': c[0], '--b': c[1], height: tall ? '34px' : undefined }"></div></template>
