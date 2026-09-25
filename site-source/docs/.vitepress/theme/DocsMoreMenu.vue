<script setup>
import { ref, useId, onMounted, onBeforeUnmount, watch } from 'vue';
import { useData, useRoute } from 'vitepress';
import ToneSettings from './ToneSettings.vue';
const { isDark } = useData();
const route = useRoute();
const open = ref(false);
const root = ref(null);
const trigger = ref(null);
const id = useId();
function outside(event) {
  if (!root.value?.contains(event.target)) open.value = false;
}
function escape(event) {
  if (event.key === 'Escape' && open.value) {
    event.preventDefault();
    open.value = false;
    trigger.value?.focus();
  }
}
watch(() => route.path, () => { open.value = false; });
onMounted(() => document.addEventListener('pointerdown', outside));
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside));
</script>

<template>
  <div ref="root" class="docs-more" @keydown="escape" @focusout="outside({ target: $event.relatedTarget })">
    <button ref="trigger" class="docs-more-trigger" type="button" aria-label="더보기 설정" :aria-expanded="open" :aria-controls="id" @click="open = !open">
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="4" cy="10" r="1.5"/><circle cx="10" cy="10" r="1.5"/><circle cx="16" cy="10" r="1.5"/></svg>
    </button>
    <div v-show="open" :id="id" class="docs-more-panel" role="group" aria-label="사용설명서 설정">
      <ToneSettings />
      <label class="docs-more-theme">다크 모드<input v-model="isDark" type="checkbox" role="switch" /></label>
      <a class="docs-legacy-link" href="/old/" target="_self">이전 사이트 보기</a>
    </div>
  </div>
</template>

<style scoped>
.docs-more { position: relative; flex-shrink: 0; margin-left: 8px; }
.docs-more-trigger { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; color: var(--vp-c-text-2); border-radius: 8px; }
.docs-more-trigger svg { fill: currentColor; }
.docs-more-trigger:hover, .docs-more-trigger[aria-expanded="true"] { color: var(--vp-c-brand-1); background: var(--vp-c-bg-soft); }
.docs-more-trigger:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.docs-more-panel { position: absolute; top: calc(100% + 8px); right: 0; z-index: 10; width: 224px; padding: 16px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-elv); box-shadow: var(--vp-shadow-3); white-space: normal; }
.docs-more-theme { display: flex; align-items: center; justify-content: space-between; margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--vp-c-divider); font-size: 14px; }
.docs-more-theme input { width: 18px; height: 18px; accent-color: var(--vp-c-brand-1); }
@media (min-width: 1280px) { .docs-more-theme { display: none; } }
@media (max-width: 767px) { .docs-more { display: none; } }
</style>
