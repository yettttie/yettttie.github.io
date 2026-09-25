import { inject } from 'vue';
export const toneKey = Symbol('yettttie-docs-tone');
export const toneStorageKey = 'yettttie.docs.tone';
export const useTone = () => inject(toneKey);
