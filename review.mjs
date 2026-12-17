import { list, remove } from './inbox.mjs';
const [action = 'list', id = ''] = process.argv.slice(2);
try {
  const items = await list();
  if (action === 'remove') {
    await remove(id, items);
    console.log('Removed from this computer. Public answers are unchanged.');
  } else if (action === 'list') {
    if (!items.length) console.log('No questions awaiting review.');
    for (const item of items) {
      // Treat visitor input as untrusted, including terminal escape sequences.
      const safe = JSON.stringify(item.question).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, '');
      console.log(item.id, safe);
    }
    if (items.length) console.log('\nAfter reviewing, run node review.mjs remove <id> to delete a question.');
  } else throw new Error('Use node review.mjs [list | remove <id>]');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
