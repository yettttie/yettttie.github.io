import { readFileSync, existsSync } from 'node:fs';
import { resolve, relative, isAbsolute } from 'node:path';
import matter from 'gray-matter';
import { normalizeBadges, badgeHtml, escapeBadgeHtml } from './theme/badges.mjs';

export function applySidebarBadges(sidebar, docsRoot) {
  function readBadges(file) {
    return normalizeBadges(matter(readFileSync(file, 'utf8')).data.badges);
  }
  function decorate(items) {
    for (const item of items) {
      if (item.link?.startsWith('/') && !item.link.startsWith('//')) {
        const route = item.link.split(/[?#]/)[0];
        const file = resolve(docsRoot, '.' + route, 'index.md');
        const local = relative(docsRoot, file);
        if (!local.startsWith('..') && !isAbsolute(local) && existsSync(file)) {
          const badges = readBadges(file);
          if (badges.length) item.text = escapeBadgeHtml(item.text) + ' ' + badgeHtml(badges);
        }
      }
      if (item.items) decorate(item.items);
    }
  }
  decorate(sidebar);
}
