const styles = {
  '불안정': 'warning',
  '실험적 기능': 'info',
  '실험적': 'info',
  '필독!': 'danger',
  '문의 필요': 'contact',
  '최고의 기능': 'tip',
  '5차': 'info',
  '6차': 'info'
};
const types = new Set(['info', 'tip', 'warning', 'danger', 'contact']);
export function normalizeBadges(value) {
  const entries = Array.isArray(value) ? value : value == null ? [] : [value];
  return entries.flatMap(entry => {
    const text = typeof entry === 'string' ? entry.trim() : typeof entry?.text === 'string' ? entry.text.trim() : '';
    if (!text) return [];
    const type = types.has(entry?.type) ? entry.type : styles[text] || 'info';
    return [{ text, type }];
  });
}
export const escapeBadgeHtml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function badgeHtml(value) {
  return normalizeBadges(value).map(({text,type}) => `<span class="command-badge command-badge--${type}">${escapeBadgeHtml(text)}</span>`).join('');
}
