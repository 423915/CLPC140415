// 把 three.min.js 内嵌进模板，生成单文件 index.html
// 用法：node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const tpl = readFileSync(join(root, 'src', 'seu-template.html'), 'utf8');
const three = readFileSync(join(root, 'vendor', 'three.min.js'), 'utf8');

if (!tpl.includes('/*__THREE__*/')) throw new Error('模板里找不到 /*__THREE__*/ 占位符');
if (/<\/script/i.test(three)) throw new Error('three.min.js 里出现 </script，无法安全内嵌');

const out = tpl.replace('/*__THREE__*/', () => three);
writeFileSync(join(root, 'index.html'), out, 'utf8');
console.log('built index.html', out.length, 'chars');
