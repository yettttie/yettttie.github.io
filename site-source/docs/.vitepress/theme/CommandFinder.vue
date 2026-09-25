<script setup>
import {computed,ref,onMounted} from 'vue';
import {withBase} from 'vitepress';
import {data} from './catalog.data.mjs';
import categories from './categories.json';
import { useTone } from './tone';
import CommandBadges from './CommandBadges.vue';
const { tone } = useTone();
const query=ref('');const category=ref('');
onMounted(() => { query.value = new URLSearchParams(window.location.search).get('q') || ''; });
const normalize=s=>s.normalize('NFKC').toLocaleLowerCase('ko').trim();
const terms=computed(()=>normalize(query.value).split(/\s+/).filter(Boolean));
const matches=(entry,term)=> /^%+$/.test(term)
  ? entry.aliases.some(alias=>normalize(alias)===term)
  : normalize([entry.title,entry.description,...entry.aliases,...entry.oldAliases].join(' ')).includes(term);
const results=computed(()=>data.filter(entry=>(!category.value||entry.category===category.value)&&terms.value.every(term=>matches(entry,term))));
const shownAlias=entry=>entry.aliases.find(alias=>terms.value.includes(normalize(alias)))||entry.aliases[0];
const shownDescription=entry=>tone.value === 'yettttie'
  ? entry.yettttieAliasDescriptions[shownAlias(entry)] || entry.yettttieDescription || entry.aliasDescriptions[shownAlias(entry)] || entry.description
  : entry.aliasDescriptions[shownAlias(entry)] || entry.description;
</script>
<template>
<div class="finder">
 <div class="controls"><label>명령어 찾기<input v-model="query" type="search" placeholder="예: 코디, !ㅋㄷ, %%%%%" /></label><label>분류<select v-model="category"><option value="">전체</option><option v-for="c in categories" :key="c.id" :value="c.id">{{c.label}}</option></select></label></div>
 <p role="status" aria-live="polite">{{ tone === 'yettttie' ? `제가 도와드릴 수 있는 명령어 ${results.length}개예요.` : `${results.length}개 안내` }}</p>
 <p v-if="!results.length">{{ tone === 'yettttie' ? '제가 알아듣는 명령어 중에서는 찾지 못했어요. 다른 이름이나 분류로 찾아주시겠어요?' : '일치하는 명령어가 없어요. 검색어나 분류를 바꿔보세요.' }}</p>
 <ul><li v-for="entry in results" :key="entry.url"><a :href="withBase(entry.url)">{{entry.title}}</a><CommandBadges :items="entry.badges" /><code>{{shownAlias(entry)}}</code><p>{{shownDescription(entry)}}</p></li></ul>
</div>
</template>
<style scoped>
.controls{display:flex;gap:16px;flex-wrap:wrap}.controls label{display:flex;flex-direction:column;gap:6px;font-size:14px}.controls label:first-child{flex:1;min-width:180px}.controls input,.controls select{border:1px solid var(--vp-c-divider);border-radius:6px;background:var(--vp-c-bg);padding:8px 12px;color:var(--vp-c-text-1);font:inherit;min-height:42px}.controls input:focus-visible,.controls select:focus-visible{outline:2px solid var(--vp-c-brand-1);outline-offset:2px}.finder ul{padding:0;list-style:none}.finder li{padding:14px 0;border-bottom:1px solid var(--vp-c-divider)}.finder li code{margin-left:12px;font-size:12px}.finder li p{margin:6px 0 0;font-size:14px;color:var(--vp-c-text-2)}
</style>
