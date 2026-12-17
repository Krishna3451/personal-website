// Builds the public site into dist/ for static hosting (Vercel).
// Copies only the same allowlist that server.mjs serves, so private files
// (.review/, scripts, tests, README) are never published.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const files = [
  'styles.css', 'public.js', 'match.js', 'app.js', 'art/landscape.js',
  'art/icon.svg', 'art/garden.svg', 'art/desk.svg', 'art/pixels.svg'
];

await rm('dist', { recursive: true, force: true });
await mkdir('dist/art', { recursive: true });
for (const file of files) await cp(file, 'dist/' + file);

const steps = [
  // Let search engines index the live site.
  [/\s*<meta name="robots" content="noindex,nofollow">/, '\n  <meta name="description" content="Krishna Faujdar, MTS Intern at Arcfront and BITS Pilani student, interested in AI, machine learning and reinforcement learning.">'],
  // Publish only the profile design: no design switcher or its skip link.
  ['data-model="off"', 'data-model="off" data-live'],
  [/\s*<a class="skip" href="#chooser">[^<]*<\/a>/, ''],
  [/\s*<nav id="chooser"[\s\S]*?<\/nav>/, '']
];
let html = await readFile('index.html', 'utf8');
for (const [from, to] of steps) {
  const next = html.replace(from, to);
  if (next === html) throw new Error('build.mjs: index.html no longer matches ' + from);
  html = next;
}
await writeFile('dist/index.html', html);
console.log('Built dist/ with ' + (files.length + 1) + ' files');
