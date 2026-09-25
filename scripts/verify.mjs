import {readFile,stat,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFile(path.join(root,p),'utf8');
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
const manifest=JSON.parse(await read('site-source/legacy-manifest.json'));
for(const [file,digest] of Object.entries(manifest)){
 // The redesigned helper has byte-exact originals alongside the landing backup.
 const original=file==='index.html'?'site-source/legacy-index.original.html':/^midnightchaser\/(index\.html|style\.css|script\.js)$/.test(file)?file.replace('midnightchaser/','site-source/legacy-midnightchaser/'):file;
 assert.equal(hash(await readFile(path.join(root,original))),digest,`Original changed: ${file}`);
 if(file==='_astro/hoisted.dSDs6aBR.js'){assert.equal(await read('old/'+file),(await read(file)).replace('baseUrl:"/",bundlePath:"/"','baseUrl:"/old/",bundlePath:"/old/"'));}
 else if(!file.endsWith('.html'))assert.equal(hash(await readFile(path.join(root,'old',file))),digest,`Archive asset changed: ${file}`);
}
async function walk(dir){return (await Promise.all((await readdir(path.join(root,dir),{withFileTypes:true})).map(e=>e.isDirectory()?walk(path.posix.join(dir,e.name)):[path.posix.join(dir,e.name)]))).flat();}
const pages=['index.html','midnightchaser/index.html',...(await walk('commands')).filter(p=>p.endsWith('.html')),...(await walk('old')).filter(p=>p.endsWith('.html'))];
let links=0;const failures=[];const legacyMissing=[];
for(const file of pages){
 const html=await read(file);const pageUrl=new URL('/'+file,'https://preview.local');
 const attrs=[...html.matchAll(/(?:href|src|action)=["']([^"']+)["']/g)];
 for(const [,raw] of attrs){
  if(raw.startsWith('#')||raw.includes('${'))continue;
  const url=new URL(raw.replaceAll('&amp;','&'),pageUrl);if(url.origin!==pageUrl.origin)continue;
  let destination;try{destination=decodeURIComponent(url.pathname);}catch{continue;}
  const target=path.join(root,destination);let info=await stat(target).catch(()=>null);
  if(info?.isDirectory())info=await stat(path.join(target,'index.html')).catch(()=>null);
  if(!info&&!path.extname(target))info=await stat(target+'.html').catch(()=>null);
  // The legacy site contains old links that were already absent before this migration.
  if(!info){if(file.startsWith('old/'))legacyMissing.push(`${file} -> ${raw}`);else failures.push(`${file} -> ${raw}`);}
  links++;
 }
 if(file.startsWith('commands/'))assert(!html.includes('127.0.0.1:4310'),'Comparison URL leaked into production');
}
assert.equal(failures.length,0,failures.slice(0,30).join('\n'));
const commands=(await walk('site-source/docs/commands')).filter(p=>p.endsWith('/index.md')&&p.split('/').length===6);
console.log(`Preserved ${Object.keys(manifest).length} original files. Checked ${pages.length} HTML pages and ${links} local links. Command documents: ${commands.length}.`);

console.log(`Legacy-only missing references: ${legacyMissing.length} (not introduced into new pages).`);

const referenceManifest=JSON.parse(await read('site-source/landing-reference-manifest.json'));
for(const [file,digest] of Object.entries(referenceManifest)) {
 const target=file==='tokens.css'?file:'landing/reference/'+file;
 assert.equal(hash(await readFile(path.join(root,target))),digest,`Blog source asset changed: ${file}`);
}
console.log(`Blog design: ${Object.keys(referenceManifest).length} source assets preserved byte-for-byte.`);

// Administrator documentation must not return through navigation, direct pages or search assets.
assert.equal(await stat(path.join(root,'site-source/docs/commands/admin')).catch(()=>null),null,'Private documentation source remains');
assert.equal(await stat(path.join(root,'commands/commands/admin')).catch(()=>null),null,'Private documentation output remains');
const privateContent=/(?:commands[/_]admin[/_]|관리자 기능|!일경추적\s+(?:재연결|해제|삭제|중지|제거|목록|리스트))/;
const publicDocs=(await walk('site-source/docs')).filter(p=>p.endsWith('.md')&&!p.includes('/.vitepress/'));
const publicOutput=(await walk('commands')).filter(p=>/\.(html|js|json|map)$/.test(p));
for(const file of [...publicDocs,...publicOutput]){
 const content=await read(file);
 assert(!privateContent.test(content),`Private command exposed: ${file}`);
 assert(!privateContent.test(content.replace(/<[^>]*>/g,'')),`Private command exposed in markup: ${file}`);
 if(file.endsWith('.md'))assert(!/^category:\s*["']?admin["']?\s*$/m.test(content),`Private category exposed: ${file}`);
}
console.log('Public documentation: no administrator pages, navigation entries or private subcommands.');
