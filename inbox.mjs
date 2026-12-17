// This folder is private and never served over HTTP.
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, readFile, readdir, unlink } from 'node:fs/promises';
const folder = new URL('./.review/', import.meta.url);
const file = id => new URL(id + '.json', folder);

export async function enqueue(question) {
  await mkdir(folder, { recursive: true, mode: 0o700 });
  await writeFile(file(randomUUID()), JSON.stringify({ question }) + '\n', { flag: 'wx', mode: 0o600 });
}

export async function list() {
  const names = await readdir(folder).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const items = [];
  for (const name of names.filter(n => /^[\da-f-]{36}\.json$/.test(n))) {
    const id = name.slice(0, -5);
    const { question } = JSON.parse(await readFile(file(id), 'utf8'));
    items.push({ id, question });
  }
  return items;
}

export async function remove(prefix, items) {
  const found = items.filter(({ id }) => id.startsWith(prefix));
  if (prefix.length < 8 || found.length !== 1) throw new Error('Specify at least 8 unique characters from one listed ID.');
  await unlink(file(found[0].id));
}
