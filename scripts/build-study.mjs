// Assemble the course page: study/src/template.html with every chapter in study/src/chapters/ put in place of its
// marker, written to study/index.html. The chapters are plain HTML fragments, one <section class="chapter"> each.
//   node scripts/build-study.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const dir = 'study/src/chapters';
const words = (html) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;

const chapters = readdirSync(dir)
  .filter((f) => f.endsWith('.html'))
  .sort()
  .map((file) => {
    const html = readFileSync(`${dir}/${file}`, 'utf8')
      .trim()
      // a chapter is prose only: no code, no inline styling
      .replace(/<(script|style|iframe|object|embed)\b[\s\S]*?<\/\1>/gi, '')
      .replace(/\s(on\w+|style)\s*=\s*("[^"]*"|'[^']*')/gi, '')
      // sign glyphs, and those of Venus and Mars, as text, never as colour emoji
      .replace(/([\u2648-\u2653\u2640\u2642])(?!\uFE0E)/g, '$1\uFE0E')
      // sources open in a tab of their own
      .replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');
    console.log(`${file.padEnd(28)} ${String(words(html)).padStart(6)} words`);
    return html;
  });

const page = readFileSync('study/src/template.html', 'utf8').replace('<!--CHAPTERS-->', () => chapters.join('\n\n'));
writeFileSync('study/index.html', page);
console.log(`study/index.html: ${chapters.length} chapters, ${words(chapters.join(' '))} words`);
