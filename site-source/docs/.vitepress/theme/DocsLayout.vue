<script setup>
import { ref, provide, onMounted, onBeforeUnmount } from 'vue';
import Teek from 'vitepress-theme-teek';
import { useData } from 'vitepress';
import CommandBadges from './CommandBadges.vue';
const { frontmatter } = useData();
import { toneKey, toneStorageKey } from './tone';
import DocsMoreMenu from './DocsMoreMenu.vue';
import ToneSettings from './ToneSettings.vue';
const Layout = Teek.Layout;
const tone = ref('yettttie');
const validTone = value => value === 'default' ? 'default' : 'yettttie';
function setTone(value) {
  tone.value = validTone(value);
  try { localStorage.setItem(toneStorageKey, tone.value); } catch { /* Keep working when storage is unavailable. */ }
}
function syncTone(event) {
  if (event.key === toneStorageKey || event.key === null) tone.value = validTone(event.newValue);
}
provide(toneKey, { tone, setTone });
onMounted(() => {
  try { tone.value = validTone(localStorage.getItem(toneStorageKey)); } catch { /* Keep the initial Yettttie voice when storage is unavailable. */ }
  window.addEventListener('storage', syncTone);
});
onBeforeUnmount(() => window.removeEventListener('storage', syncTone));
</script>

<template>
  <Layout>
    <template #doc-top><CommandBadges class="doc-command-badges" :items="frontmatter.badges" /></template>
    <template #nav-bar-content-after><DocsMoreMenu /></template>
    <template #nav-screen-content-after><div class="mobile-tone-settings"><ToneSettings /><a class="docs-legacy-link" href="/old/" target="_self">이전 사이트 보기</a></div></template>
  </Layout>
</template>

<style>
/* The extended menu retains the appearance setting and adds voice selection. */
.VPNavBar .VPNavBarExtra { display: none; }
.mobile-tone-settings { margin-top: 16px; padding: 16px; border-radius: 8px; background: var(--vp-c-bg-soft); }
.docs-legacy-link { display: block; margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--vp-c-divider); color: var(--vp-c-text-2); font-size: 14px; line-height: 24px; }
.docs-legacy-link:hover { color: var(--vp-c-brand-1); }
.docs-legacy-link:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 4px; border-radius: 2px; }
</style>
