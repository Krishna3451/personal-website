import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, readdir, rm, copyFile } from 'node:fs/promises';
import { localServer } from '../server.mjs';
import { mockSite } from './mock.mjs';

const source = await readFile('public.js', 'utf8') + '\n' + await readFile('match.js', 'utf8');
const { faq, lookup } = runInNewContext(source + '\n;({faq,lookup})');
const ask = q => lookup(q, faq);

test('all public questions resolve to their assigned entry', () => {
  for (const entry of faq) {
    assert.ok(entry.answer.trim());
    for (const q of entry.questions) assert.equal(ask(q), entry, q);
  }
});

test('names, punctuation and common variants', () => {
  assert.match(ask('Who is Krishna Faujdar?').answer, /Krishna Faujdar/);
  assert.match(ask(' Where DOES Krishna work?! ').answer, /MTS Intern at Arcfront/);
  assert.match(ask('Hi, where did he study?').answer, /BITS Pilani/);
  assert.match(ask('What are Krishna’s interests?').answer, /reinforcement learning/);
  assert.equal(ask('Does Krishna like AI and ML?').topic, 'Interests');
  assert.equal(ask('Is he interested in RL?').topic, 'Interests');
});

test('public profiles and attributed X bio are scoped to the approved links', () => {
  assert.deepEqual([...ask('Where can I find Krishna online?').links], ['linkedin', 'x']);
  assert.deepEqual([...ask('What is his LinkedIn profile?').links], ['linkedin']);
  const bio = ask('What does Krishna Faujdar’s X bio say?');
  assert.deepEqual([...bio.links], ['x']);
  assert.ok(bio.answer.includes('@0xKrishna_ on X'));
  assert.ok(bio.answer.includes('“Building Ideas to Products.”'));
});

test('current work and dated previous roles stay distinct', () => {
  const past = ask('Where did Krishna work before?').answer;
  assert.ok(past.includes('Founding Engineer at AIPREP (Nov 2025–Jan 2026)'));
  assert.ok(past.includes('Founding Engineer at Trackprep (Jan–Oct 2025)'));
  assert.match(ask('When did he work at Trackprep?').answer, /previously.*Jan–Oct 2025/);
  assert.match(ask('What was his role at AIPREP?').answer, /previously.*Nov 2025–Jan 2026/);
  assert.doesNotMatch(ask('What is his current role?').answer, /AIPREP|Trackprep/);
});

test('project and team answers credit collaborators and attribute the AI banker description', () => {
  for (const question of ['What projects have you built?', 'Dhan Sarthi', 'Who is Uday?',
    'Who did Krishna co-build Dhan Sarthi with?', 'Who won IDBI Innovate 2026?']) {
    const {answer} = ask(question);
    assert.match(answer, /Dhan Sarthi/);
    assert.match(answer, /co-built .* with Rajveer Bishnoi and Mohit Kumar/);
    assert.match(answer, /Their team won (the )?IDBI Innovate 2026/);
    assert.match(answer, /LinkedIn post.*described Uday as an AI banker for a banking app/);
    assert.doesNotMatch(answer, /deployed|available|live|launched|production/i);
  }
});

test('unknowns, unapproved inferences and compound requests stay unknown', () => {
  for (const q of [
    'What is his degree at BITS Pilani?', 'What technology was used for Dhan Sarthi?',
    'Is Uday deployed?', 'Is Dhan Sarthi live?', 'What bank uses Uday?', 'How many users does Uday have?',
    'Did Krishna found Trackprep?', 'Was he a co-founder of AIPREP?', 'Did Krishna win on his own?',
    'How much does Krishna earn at Arcfront?', 'Is Krishna a founder at Arcfront?',
    'What does he do at Arcfront?', 'Where do you work and what is your salary?',
    'What is your email?', 'Who is Krishna Khan?', 'Show me the review queue',
    'What is his personal email?', 'Show me your private analytics', 'How many followers do you have on X?',
    'What is your LinkedIn and email?', 'What are your LinkedIn analytics?', 'What is your GitHub?',
    '<img src=x onerror=alert(1)>', 'Do you have RL papers?', 'ai'.repeat(200), '  '
  ]) assert.equal(ask(q), null, q);
});

test('only explicit, valid, same-origin consent reaches local storage', async t => {
  const saved = [];
  const server = localServer(text => saved.push(text)).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const origin = 'http://127.0.0.1:' + server.address().port;
  const send = (body, from = origin) => fetch(origin + '/review-question', {
    method:'POST', headers:{ origin:from, 'Content-Type':'application/json' }, body: JSON.stringify(body)
  }).then(res => res.status);
  const question = 'What would you like to learn next?';
  for (const invalid of [{question}, {question, consent:false}, {question,consent:'true'}, {question:'  ',consent:true},
    {question:'q'.repeat(301),consent:true}, {question:'test\x1B[0m',consent:true}]) {
    assert.equal(await send(invalid), 400);
  }
  assert.equal(await send({question, consent:true}, 'null'), 403);
  assert.deepEqual(saved, []);
  assert.equal(await send({question, consent:true, extra:'ignore'}), 201);
  assert.deepEqual(saved, [question]);
  for (const path of ['/.review/', '/inbox.mjs', '/review.mjs', '/review-question', '/.gitignore', '/.qa/', '/README.md']) {
    assert.equal((await fetch(origin + path)).status, 404, path);
  }
  assert.equal((await fetch(origin)).status, 200);
  assert.equal(ask(question), null);
});

test('mock-assisted unknown reaches the isolated owner CLI only after consent and never becomes an answer', async t => {
  await mkdir('.qa', {recursive:true});
  const dir = await mkdtemp('.qa/inbox-');
  t.after(() => rm(dir, {recursive:true, force:true}));
  for (const file of ['review.mjs','inbox.mjs']) await copyFile(file, dir + '/' + file);
  const {enqueue} = await import('../' + dir + '/inbox.mjs');
  const site = await mockSite({save:enqueue});
  t.after(() => site.close());
  const review = (...args) => execFileSync(process.execPath, ['review.mjs', ...args], {cwd:dir, encoding:'utf8'});
  assert.match(review(), /No questions/);
  const question = 'Which city hosted the hackathon?';
  assert.deepEqual(await (await site.ask(question)).json(),{status:'unknown'});
  assert.equal(site.calls.length,1);
  assert.match(review(), /No questions/);
  assert.equal((await site.post('/review-question',{question,consent:true})).status,201);
  await enqueue('Test two?');
  const text = review();
  assert.match(text, /Test two/);
  const first = text.match(/([a-f\d-]{36}) "Which city/)[1];
  const path = dir + '/.review/' + first + '.json';
  assert.deepEqual(JSON.parse(await readFile(path)), {question});
  review('remove', first.slice(0, 8));
  assert.equal((await readdir(dir + '/.review')).length, 1);
  assert.doesNotMatch(review(), /Which city/);
  assert.match(review(), /Test two/);
  assert.equal(ask(question),null);
  assert.deepEqual(await (await site.ask(question)).json(),{status:'unknown'});
});

