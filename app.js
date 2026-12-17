const $ = (selector, root = document) => root.querySelector(selector);
const all = selector => document.querySelectorAll(selector);

const facts = { ...profile, job, interests };
for (const element of all('[data-fact]')) element.textContent = facts[element.dataset.fact];

function make(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('icon');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#' + name);
  svg.append(use);
  return svg;
}

// Only approved public entries can supply a destination. Visitor text stays plain text.
function profileLink(key, rowNumber) {
  const { label, url } = profile.profiles[key];
  const link = make('a');
  link.href = url;
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', label + ' profile of ' + profile.name);
  if (rowNumber) {
    link.className = 'row';
    link.dataset.search = ('Profile ' + label + ' ' + url + (key === 'x' ? ' Twitter' : '')).toLowerCase();
    link.append(make('span', String(rowNumber).padStart(2, '0')), make('span', label), make('span', 'Profile'));
  } else {
    link.textContent = label;
  }
  link.append(icon('outbound'));
  return link;
}

const networks = Object.keys(profile.profiles);
for (const nav of all('nav.profiles')) nav.append(...networks.map(key => profileLink(key)));

// Use the same approved facts for compact disclosures and editorial sections.
for (const record of all('.work-record')) {
  const design = record.closest('article').dataset.page;
  const compact = design === 'profile' || design === 'retro';
  function section(name, title, hint) {
    const block = make(compact ? 'details' : 'section', '', name);
    const heading = make(compact ? 'summary' : 'h2');
    if (compact) {
      heading.append(make('span', title), make('span', hint), icon('plus'));
    } else {
      if (name === 'project') heading.append(icon(design === 'garden' ? 'leaf' : 'star'));
      heading.append(title);
    }
    block.append(heading);
    return block;
  }
  const roles = section('previous', 'Previous roles', previousRoles.map(role => role.organization).join(', '));
  const list = make('ul');
  for (const { title, organization, dates } of previousRoles) {
    const item = make('li');
    item.append(make('strong', organization), make('span', title), make('span', dates));
    list.append(item);
  }
  roles.append(list);
  const project = section('project', hackathon.project, 'Hackathon project');
  const story = make('p', `I ${projectCredit} `);
  story.append(make('strong', `Our team won the ${hackathon.event} hackathon.`));
  project.append(story, make('p', `In my LinkedIn post, I ${projectDescription}`));
  if (compact) record.append(roles, project);
  else record.append(project, roles);
}

// These short, original examples are site copy, not claims about Krishna or FAQ sources.
const topics = [
  {
    short: 'AI', title: 'Artificial intelligence',
    question: 'What makes a machine seem intelligent?',
    intro: 'AI is the broad idea of getting computers to perform tasks that involve abilities like perception, reasoning or planning.',
    note: 'Imagine a greenhouse that decides which beds to water. It could reason from a set of rules about soil moisture and the forecast. It could also learn from past watering decisions. Both approaches can produce intelligent behavior.',
    example: 'Picture a robot planning a path across a messy room. It has to find a route to the door around every shoe and chair.'
  },
  {
    short: 'ML', title: 'Machine learning',
    question: 'How do examples turn into predictions?',
    intro: 'Machine learning is a branch of AI in which a system learns patterns from data.',
    note: 'Show a model photos of leaves labeled healthy or damaged. It can pick up patterns in color and shape. Trying it on leaves it has never seen helps reveal whether it learned something useful beyond the original examples.',
    example: 'Give a model examples of sneakers and slippers. Then show it a new shoe. Can it use the patterns it picked up to tell which kind it is?'
  },
  {
    short: 'RL', title: 'Reinforcement learning',
    question: 'How can feedback guide the next choice?',
    intro: 'Reinforcement learning is a kind of machine learning where an agent learns from the consequences of its actions.',
    note: 'Imagine choosing when to water a plant. A reward could reflect growth over several weeks, with a cost for water used. Each choice affects the soil the next day, so a useful strategy has to account for future rewards too.',
    example: 'Back to the robot. This time, it gets a reward for reaching the door and a small penalty for each step. Over many tries it can learn a shorter route.'
  }
];

const filter = $('.search input');
const rows = [
  [job, 'Work', 'Current role'],
  ...previousRoles.map(role => [
    `${role.title} at ${role.organization}`, 'Past role', 'Previous work', role.dates
  ]),
  [hackathon.project, 'Hackathon', 'Project', projectAnswer],
  [profile.school, 'Education', 'Institution'],
  ...topics.map(t => [t.title, 'Interest', t.short, t.intro])
];

rows.forEach(([title, label, key, text], i) => {
  const row = make(text ? 'details' : 'div', '', 'row');
  const line = text ? make('summary') : row;
  line.append(make('span', String(i + 1).padStart(2, '0')), make('span', title), make('span', label));
  if (text) {
    line.append(icon('plus'));
    row.append(line, make('p', text));
  }
  row.dataset.search = [title, label, key, text].join(' ').toLowerCase();
  $('.entries').append(row);
});

networks.forEach((key, i) => {
  $('.entries').append(profileLink(key, rows.length + i + 1));
});

function filterIndex() {
  const value = filter.value.trim().toLowerCase();
  let count = 0;
  for (const row of all('.row')) {
    row.hidden = !row.dataset.search.includes(value);
    if (!row.hidden) count++;
  }
  $('.empty').hidden = count !== 0;
}
filter.addEventListener('input', filterIndex);
$('.empty button').onclick = () => {
  filter.value = '';
  filterIndex();
  filter.focus();
};

const tabs = $('.topic-buttons');
function showExample(i) {
  const topic = topics[i];
  [...tabs.children].forEach((button, n) => button.setAttribute('aria-pressed', n === i));
  $('.example').replaceChildren(make('h3', topic.title), make('p', topic.intro), make('p', topic.example));
}
topics.forEach((topic, i) => {
  const note = make('details');
  const summary = make('summary');
  summary.append(make('span', topic.title), make('span', topic.question), icon('plus'));
  const body = make('div');
  const related = make('button', 'Next question');
  related.append(icon('arrow'));
  related.onclick = () => {
    const next = $('.notes').children[(i + 1) % topics.length];
    note.open = false;
    next.open = true;
    $('summary', next).focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest' });
  };
  body.append(make('p', topic.intro), make('p', topic.note), related);
  note.append(summary, body);
  $('.notes').append(note);
  const tab = make('button', topic.short);
  tab.setAttribute('aria-label', topic.short + ' · ' + topic.title);
  tab.onclick = () => {
    showExample(i);
    $('.play-content').scrollIntoView({ block: 'nearest' });
  };
  tabs.append(tab);
});
showExample(0);

// Keep disclosure text in reach even when its heading was at the bottom of a phone.
for (const panel of all('details')) {
  panel.addEventListener('toggle', () => {
    if (panel.open) panel.scrollIntoView({ block: 'nearest' });
  });
}

function palette(selector, target, toggleClass, names) {
  const button = $(selector);
  button.onclick = () => {
    const night = target.classList.toggle(toggleClass);
    button.replaceChildren(icon(night ? 'sun' : 'moon'));
    button.title = 'Switch to ' + names[Number(night)];
    button.setAttribute('aria-label', button.title);
  };
}
palette('.lighting', document.body, 'dark', ['dark mode', 'light mode']);
palette('.palette', document.body, 'night', ['night palette', 'day palette']);

// The site keeps the current exchange in the dialog. Only reviewed labels carry over.
const dialog = $('dialog');
const question = $('#question');
const exchange = $('.exchange');
const replyLinks = $('.exchange .profiles');
const consentBox = $('.consent');
const outcome = $('.outcome');
const save = $('.save');
const loopback = location.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(location.hostname);
const consentProvider = document.body.dataset.model;
const modelName = new Map([['ollama', 'Ollama'], ['qwen', 'Qwen3 4B']]).get(consentProvider);
const canGenerate = loopback && !!modelName;
const modelOption = $('.model-option');
const waiting = $('.model-wait');
const source = $('.source');
const evidence = $('.evidence');
const resetTalk = $('.reset-talk');
let lastTopics = [];
let previousTopics = [];
let currentFAQ;
let pendingModel;
let revision = 0;
let opener;

if (canGenerate) {
  $('#disclosure').textContent = 'Local FAQ first. You can ask ' + modelName +
    ' on this computer for a generated reply or a follow-up. It can make mistakes. This doesn’t message Krishna.';
  $('.model-wait [role="status"]').textContent = 'Writing a reply with local ' + modelName + '…';
}

function cancelModel() {
  pendingModel?.abort();
  pendingModel = null;
  waiting.hidden = true;
}

function clearExchange() {
  revision++;
  cancelModel();
  lastTopics = [];
  previousTopics = [];
  currentFAQ = null;
  resetTalk.hidden = evidence.hidden = true;
  evidence.open = false;
  $('.evidence dl').replaceChildren();
  $('.suggestions').hidden = false;
  modelOption.hidden = source.hidden = true;
  $('#model-notice').textContent = source.textContent = '';
  question.value = '';
  question.placeholder = 'Type a question…';
  question.setCustomValidity('');
  $('.asked').textContent = $('.reply').textContent = outcome.textContent = '';
  replyLinks.replaceChildren();
  replyLinks.hidden = true;
  exchange.hidden = consentBox.hidden = true;
  save.disabled = false;
  $('.decline').hidden = false;
}

function showReply(text) {
  $('.reply').textContent = text;
  // Dismiss the touch keyboard and put the next Tab stop on the response controls.
  $('.reply').focus({ preventScroll: true });
  if (dialog.scrollHeight <= dialog.clientHeight) {
    dialog.scrollTop = 0;
  } else {
    const asked = $('.asked');
    // Keep a short question in view above the answer, even below the sticky header.
    const target = asked.offsetHeight < dialog.clientHeight / 4 ? asked : source.hidden ? $('.reply') : source;
    target.scrollIntoView({ block: 'start' });
  }
}

function showAnswer(text, entries, generated = false) {
  if (canGenerate) {
    lastTopics = entries.map(item => item.topic);
    question.placeholder = 'Ask a follow-up…';
    source.hidden = false;
    source.textContent = generated ? 'Model-generated · ' + modelName + ' · May contain errors' : 'Local FAQ · ' + entries[0].topic;
  }
  if (generated) {
    for (const entry of entries) {
      $('.evidence dl').append(make('dt', entry.topic), make('dd', entry.answer));
    }
    evidence.hidden = false;
  }
  const links = new Set(entries.flatMap(entry => entry.links ?? []));
  replyLinks.replaceChildren(...Array.from(links, key => profileLink(key)));
  replyLinks.hidden = !links.size;
  showReply(text);
}

function showGap(message = 'I don’t have an approved answer for that. Try asking about work, Dhan Sarthi, college or interests.') {
  previousTopics = [];
  lastTopics = [];
  if (canGenerate) {
    source.hidden = false;
    source.textContent = 'Uncertain · No supported answer';
  }
  modelOption.hidden = true;
  consentBox.hidden = !loopback;
  if (!loopback) outcome.textContent = 'Question not saved. Local review requires the included server.';
  showReply(message);
}

function ask(text) {
  const prior = lastTopics;
  clearExchange();
  exchange.hidden = false;
  $('.asked').textContent = text;
  currentFAQ = lookup(text, faq);
  if (canGenerate) {
    previousTopics = prior;
    const context = prior.length ? ', reviewed facts and prior ' + (prior.length === 1 ? 'topic' : 'topics') +
      ' (' + prior.join(', ') + ')' : ' and reviewed facts';
    $('#model-notice').textContent = 'Send this question' + context +
      ' to local ' + modelName + '? It may log input. Omit personal details. Saving for review is separate.';
    modelOption.hidden = resetTalk.hidden = false;
    $('.suggestions').hidden = true;
  }
  if (currentFAQ) return showAnswer(currentFAQ.answer, [currentFAQ]);
  if (!canGenerate) return showGap();
  showReply('The local FAQ couldn’t match that wording.');
}

function fallback(message) {
  modelOption.hidden = true;
  previousTopics = [];
  if (!currentFAQ) return showGap(message);
  outcome.textContent = message || 'Kept the local FAQ answer.';
  showReply(currentFAQ.answer);
}

resetTalk.onclick = () => {
  clearExchange();
  question.focus();
};
$('.skip-model').onclick = () => fallback();
$('.cancel-model').onclick = () => {
  cancelModel();
  fallback('Model request canceled.');
};
$('.try-model').onclick = async () => {
  if (!canGenerate || modelOption.hidden || pendingModel || !dialog.open) return;
  const controller = new AbortController();
  pendingModel = controller;
  modelOption.hidden = true;
  waiting.hidden = false;
  $('.cancel-model').focus();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch('/api/talk', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit',
      redirect: 'error', signal: controller.signal,
      body: JSON.stringify({ modelConsent: true, consentProvider, question: $('.asked').textContent, previousTopics })
    });
    if (!response.ok) throw new Error();
    const {status, answer, sources} = await response.json();
    if (pendingModel !== controller || !dialog.open) return;
    waiting.hidden = true;
    const entries = Array.isArray(sources) && sources.length <= 3
      ? sources.map(topic => faq.find(item => item.topic === topic)) : [];
    if (status !== 'generated' || typeof answer !== 'string' || !answer.trim() ||
        answer.length > 480 || !entries.length || entries.some(entry => !entry)) {
      return fallback('I couldn’t support a generated reply with the reviewed public facts.');
    }
    previousTopics = [];
    currentFAQ = null;
    showAnswer(answer, entries, true);
  } catch {
    if (pendingModel !== controller || !dialog.open) return;
    waiting.hidden = true;
    fallback('The model is unavailable or busy. You can still use the local FAQ.');
  } finally {
    clearTimeout(timer);
    if (pendingModel === controller) pendingModel = null;
  }
};

function talk(button, example) {
  opener = button;
  clearExchange();
  dialog.showModal();
  if (example) ask(example);
  else if (!matchMedia('(pointer: coarse)').matches) question.focus();
  dialog.scrollTop = 0;
}

for (const button of all('[data-talk]')) {
  button.setAttribute('aria-haspopup', 'dialog');
  button.onclick = () => talk(button);
}
for (const entry of faq.filter(item => item.suggested)) {
  const text = entry.questions[0];
  const button = make('button', text);
  button.onclick = () => ask(text);
  $('.suggestions').append(button);
  if (['Profile', 'Previous roles', 'Dhan Sarthi'].includes(entry.topic)) continue;
  const shortcut = make('button', text);
  shortcut.setAttribute('aria-haspopup', 'dialog');
  shortcut.onclick = () => talk(shortcut, text);
  $('.shortcuts').append(shortcut);
}
$('.close').onclick = () => dialog.close();
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  clearExchange();
  if (opener && !opener.closest('[hidden]')) opener.focus({ preventScroll: true });
});
question.oninput = () => question.setCustomValidity('');
$('dialog form').onsubmit = event => {
  event.preventDefault();
  const text = question.value.trim();
  if (!text || text.length > 300) {
    question.setCustomValidity('Enter a question of up to 300 characters.');
    question.reportValidity();
    return;
  }
  ask(text);
};
$('.decline').onclick = () => {
  consentBox.hidden = true;
  outcome.textContent = 'Question not saved.';
  question.focus();
};
save.onclick = async () => {
  if (save.disabled || consentBox.hidden) return;
  const current = revision;
  save.disabled = true;
  $('.decline').hidden = true;
  outcome.textContent = 'Saving locally…';
  try {
    const response = await fetch('/review-question', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit',
      redirect: 'error', body: JSON.stringify({ question: $('.asked').textContent, consent: true })
    });
    if (response.status !== 201) throw new Error();
    if (current === revision) {
      outcome.textContent = 'Saved locally for review. Public answers are unchanged.';
      consentBox.hidden = true;
      question.focus();
    }
  } catch {
    if (current === revision) {
      save.disabled = false;
      outcome.textContent = 'Couldn’t confirm the save. Check that the local server is running and try again.';
    }
  } finally {
    if (current === revision) $('.decline').hidden = false;
  }
};

const live = document.body.hasAttribute('data-live');
// Each design has its own bookmarkable address. Use ordinary links and browser history.
function selectPage(navigate = false) {
  if (dialog.open) dialog.close();
  const slug = location.hash.slice(1);
  // The live build (build.mjs) publishes only the profile design, without the switcher.
  const page = (!live && [...all('[data-page]')].find(el => el.dataset.page === slug)) || $('.profile');
  for (const element of all('[data-page]')) element.hidden = element !== page;
  document.body.dataset.view = page.dataset.page;
  if (live) document.title = profile.name;
  for (const link of all('#chooser a')) {
    if (link.hash === '#' + page.dataset.page) {
      link.setAttribute('aria-current', 'page');
      document.title = profile.name + ' · ' + link.textContent;
    } else link.removeAttribute('aria-current');
  }
  $('main').scrollTo(0, 0);
  if (navigate) {
    const title = $('h1', page);
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
}
for (const link of all('#chooser a')) {
  link.addEventListener('click', event => {
    if (location.hash === link.hash && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      selectPage(true);
    }
  });
}
window.addEventListener('pagehide', () => {
  if (dialog.open) dialog.close();
  clearExchange();
  filter.value = '';
  filterIndex();
});
if (!live) $('.skip').onclick = event => {
  event.preventDefault();
  $('#chooser a[aria-current]').focus();
};
document.addEventListener('keydown', event => {
  if (dialog.open || event.ctrlKey || event.altKey || event.metaKey || event.target === filter) return;
  if (event.key === '/' && document.body.dataset.view === 'index') {
    event.preventDefault();
    filter.focus();
  }
});
window.addEventListener('hashchange', () => selectPage(true));
selectPage();

