// Match complete questions. Never infer a claim from a single word inside a longer question.
function normalize(question) {
  return question.toLowerCase().trim()
    .replace(/[’']/g, "'")
    .replace(/^(?:hey|hi|hello)[,! ]+/, '')
    .replace(/^(?:please |can you |could you )?(?:please )?tell me (where|what|who|which)\b/, '$1')
    .replace(/^(?:can you |could you |please )/, '')
    .replace(/\b(what|where|who)'s\b/g, '$1 is')
    .replace(/\bkrishna faujdar\b/g, 'krishna')
    .replace(/\b(?:krishna's|his)\b/g, 'your')
    .replace(/\bdoes (?:krishna|he)\b/g, 'do you')
    .replace(/\bdid (?:krishna|he)\b/g, 'did you')
    .replace(/\bis (?:krishna|he)\b/g, 'are you')
    .replace(/\b(?:you|krishna|him) interested\b/g, 'you interested')
    .replace(/\binterests (?:krishna|him)\b/g, 'interests you')
    .replace(/\bai[ ,/&]+(?:and )?ml\b/g, 'ai ml')
    .replace(/[.?!,]+$/, '').replace(/\s+/g, ' ').trim();
}

function lookup(question, entries) {
  const key = normalize(question);
  if (!key || question.length > 300) return null;
  return entries.find(entry => entry.questions.some(example => normalize(example) === key)) ?? null;
}

if (typeof module !== 'undefined') module.exports = lookup;
