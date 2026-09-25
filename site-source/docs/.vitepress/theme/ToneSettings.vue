<script setup>
import { useId } from 'vue';
import { useTone } from './tone';
const { tone, setTone } = useTone();
const id = useId();
</script>

<template>
  <div class="tone-settings">
    <label :for="id">말투 바꾸기</label>
    <select :id="id" :value="tone" @change="setTone($event.target.value)">
      <option value="default">일반</option>
      <option value="yettttie">예티 말투</option>
    </select>
  </div>
</template>

<style scoped>
.tone-settings { display: grid; gap: 8px; font-size: 14px; }
label { font-weight: 600; color: var(--vp-c-text-1); }
select { width: 100%; min-height: 36px; padding: 6px 10px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font: inherit; }
select:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
</style>
