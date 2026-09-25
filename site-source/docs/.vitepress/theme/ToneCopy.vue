<script setup>
import { useTone } from './tone';
const { tone } = useTone();
</script>

<template>
  <div class="tone-copy">
    <slot v-if="tone === 'yettttie'" name="yettttie" />
    <slot v-else />
  </div>
</template>
