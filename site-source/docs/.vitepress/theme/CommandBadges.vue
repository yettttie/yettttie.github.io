<script setup>
import { computed } from 'vue';
import { normalizeBadges } from './badges.mjs';
const props = defineProps({ items: { type: [Array, String, Object], default: () => [] } });
const badges = computed(() => normalizeBadges(props.items));
</script>

<template>
  <span v-if="badges.length" class="command-badges">
    <span v-for="(badge, index) in badges" :key="`${badge.text}-${index}`" class="command-badge" :class="`command-badge--${badge.type}`">{{ badge.text }}</span>
  </span>
</template>
