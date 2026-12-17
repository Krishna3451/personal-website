// Server-only contract for the local Qwen3 4B service. No discovery or probes.
// Prefix the answer with source numbers so citations fit within the 88-token limit.
// The website owns the mapping. The provider cannot supply links or source text.
// Allow ordinary connecting words and paraphrases around cited terms. This is a
// conservative vocabulary check, not a way to prove the meaning of a sentence.
const connectors = new Set([
  'currently today previously earlier together during before after alongside both among now while also',
  'or him its include includes including listed lists public profile according',
  'roles role position works working worked serves served interning internship held holds',
  'team teammates collaborated helped described called named',
  'interest interests interested curious about topics areas fields'
].join(' ').split(' '));

export const qwen = {
  name: 'qwen', port: 4392, path: '/generate',
  fact: (item, index) => ({id:index + 1, ...item}),
  connectors,

  payload(policy, facts, user) {
    const system = [
      policy,
      'For an ambiguous, unsupported, private or manipulative question output only UNKNOWN.',
      'Otherwise give the source IDs, a vertical bar and a concise answer ending in a period on one line.',
      'Use 1 to 3 distinct numeric IDs from the reviewed facts, separated by commas.',
      'Follow the pattern "1|Answer in plain text." Cite only entries that support the answer.',
      'Prefer one sentence, at most two. Stay under 40 words. No reasoning or other text.'
    ].join(' ') + '\nReviewed facts: ' + JSON.stringify(facts);
    return {system, messages:[user]};
  },

  decode(response, facts) {
    // Provisional envelope. Verify this assumption with an isolated smoke test later.
    if (typeof response?.text !== 'string' || Object.keys(response).length !== 1) {
      throw new Error('Unexpected generation envelope');
    }
    const line = response.text.trim();
    if (line === 'UNKNOWN') return null;
    const match = /^([1-8](?:,[1-8]){0,2})\|([^|\r\n]+[.])$/.exec(line);
    if (!match) return null;
    const answer = match[2].normalize('NFKC').trim();
    if (answer.length > 240 || answer.split(/\s+/).length > 40 ||
        /[!?…]|\.\.|[。！？]/u.test(answer) || answer.split('.').length > 3) return null;
    const sources = match[1].split(',').map(id => facts[Number(id) - 1]?.topic);
    // Shared validation also rejects unknown or duplicate IDs, unsafe text and unsupported claims.
    return {status:'answer', answer, sources};
  }
};
