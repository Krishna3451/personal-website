// PUBLIC ONLY. All of this file is visible to every visitor.
// Keep these fields and the answers below limited to approved information.
const profile = Object.freeze({
  name: 'Krishna Faujdar',
  first: 'Krishna',
  role: 'MTS Intern',
  organization: 'Arcfront',
  school: 'BITS Pilani',
  interests: ['artificial intelligence', 'machine learning', 'reinforcement learning'],
  previousRoles: [
    { title: 'Founding Engineer', organization: 'AIPREP', dates: 'Nov 2025–Jan 2026' },
    { title: 'Founding Engineer', organization: 'Trackprep', dates: 'Jan–Oct 2025' }
  ],
  hackathon: {
    project: 'Dhan Sarthi',
    collaborators: ['Rajveer Bishnoi', 'Mohit Kumar'],
    event: 'IDBI Innovate 2026',
    banker: 'Uday',
    description: 'an AI banker for a banking app'
  },
  profiles: {
    linkedin: { label: 'LinkedIn', url: 'https://www.linkedin.com/in/krishnafaujdar' },
    x: { label: 'X', url: 'https://x.com/0xKrishna_', bio: 'Building Ideas to Products.' }
  }
});

const job = `${profile.role} at ${profile.organization}`;
const interests = new Intl.ListFormat('en').format(profile.interests);
const { previousRoles, hackathon } = profile;
const teammates = new Intl.ListFormat('en').format(hackathon.collaborators);
const projectCredit = `co-built ${hackathon.project} with ${teammates}.`;
const projectDescription = `described ${hackathon.banker} as ${hackathon.description}.`;
const projectAnswer = `${profile.first} ${projectCredit} Their team won the ${hackathon.event} hackathon. In his LinkedIn post, ${profile.first} ${projectDescription}`;
const pastJobs = previousRoles.map(role => `${role.title} at ${role.organization} (${role.dates})`);
const previousAnswer = `${profile.first}’s previous roles were ${new Intl.ListFormat('en').format(pastJobs)}.`;
const faq = [
  {
    topic: 'Profile',
    suggested: true,
    questions: [
      'Who are you?', 'Who is Krishna?', 'Tell me about yourself', 'Tell me about Krishna',
      'What is your name?', 'Name', 'About you', 'Introduce yourself', 'What is your background?',
      'Tell me about you', 'About Krishna', 'Profile', 'Bio', 'Krishna', 'Tell me about him',
      'What can you tell me about Krishna?', 'Tell me more about Krishna', 'Who is he?'
    ],
    answer: `${profile.name} is an ${job}. His interests include ${interests}.`
  },
  {
    topic: 'Work',
    suggested: true,
    questions: [
      'Where do you work?', 'What do you do?', 'What is your job?', 'What is your role?',
      'What is your current role?', 'Where do you intern?', 'Where are you interning?',
      'What is your role at Arcfront?', 'Do you work at Arcfront?', 'Are you an intern?',
      'Who do you work for?', 'Tell me about your work', 'Where is your internship?',
      'Work', 'Job', 'Internship', 'Arcfront', 'Role', 'Current role', 'Where are you working?',
      'Where do you currently work?', 'What do you do for work?', 'Where are you an intern?',
      'What company do you work for?', 'What is your current job?', 'Are you at Arcfront?'
    ],
    answer: `${profile.first} is an ${job}.`
  },
  {
    topic: 'Education',
    suggested: true,
    questions: [
      'Which college?', 'Education', 'College', 'School', 'University', 'BITS', 'BITS Pilani',
      'Where do you study?', 'Where did you study?', 'Where do you go to school?',
      'What college do you go to?', 'Which university?', 'Where are you studying?',
      'What is your education?', 'Tell me about your education', 'What is your college?',
      'Which college are you from?', 'What school are you affiliated with?', 'Where did you go to college?',
      'Where do you go to college?', 'Which college do you attend?', 'What is your educational background?',
      'Which school?', 'Where did you go to school?'
    ],
    answer: `${profile.school} is the institution listed on ${profile.first}’s profile. The profile doesn’t specify a degree, enrollment status or dates.`
  },
  {
    topic: 'Interests',
    suggested: true,
    questions: [
      'What interests you?', 'What are your interests?', 'What do you like?', 'What are you interested in?',
      'What are you curious about?', 'What topics interest you?', 'Tell me about your interests',
      'What interests Krishna?', 'Interests', 'AI', 'ML', 'AI/ML', 'RL', 'Machine learning',
      'Artificial intelligence', 'Reinforcement learning', 'What are you into?', 'What fields interest you?',
      'What are your research interests?', 'What topics are you interested in?',
      ...['AI', 'ML', 'AI/ML', 'RL', ...profile.interests].flatMap(subject => [
        `Are you interested in ${subject}?`, `Do you like ${subject}?`
      ])
    ],
    answer: `${profile.first} is interested in ${interests}.`
  },
  {
    topic: 'Previous roles',
    suggested: true,
    questions: [
      'Where did you work before?', 'Where did you work?', 'Where did you previously work?',
      'Where have you worked?', 'Where did you work before Arcfront?', 'What are your previous roles?',
      'What were your previous roles?', 'What were your past roles?', 'What jobs have you held?',
      'Tell me about your previous roles', 'Tell me about your past work', 'Previous roles',
      'What were your previous jobs?', 'What are your past roles?', 'What is your previous experience?',
      'Where was Krishna a founding engineer?', 'Where was he a founding engineer?',
      'Past roles', 'Previous jobs', 'Previous experience', 'Where were you a founding engineer?',
      'Founding Engineer', 'AIPREP and Trackprep', 'Tell me about AIPREP and Trackprep'
    ],
    answer: previousAnswer
  },
  {
    topic: 'Experience',
    questions: [
      'What is your experience?', 'Tell me about your experience', 'What is your work experience?',
      'Tell me about your work experience', 'Experience', 'Work experience', 'Work history',
      'What is your work history?', 'Tell me about your career', 'What companies have you worked at?'
    ],
    answer: `${profile.first} is an ${job}. ${previousAnswer}`
  },
  ...previousRoles.map(({ organization, title }, i) => ({
    topic: organization,
    questions: [
      organization, `Tell me about your time at ${organization}`, `Tell me about ${organization}`,
      `Tell me about your experience at ${organization}`, `What was your title at ${organization}?`,
      `What is your role at ${organization}?`, `When was Krishna at ${organization}?`,
      `Did you work at ${organization}?`, `When did you work at ${organization}?`,
      `What was your role at ${organization}?`, `What was your job at ${organization}?`,
      `Were you a ${title} at ${organization}?`, `When were you a ${title} at ${organization}?`,
      `What did you do at ${organization}?`, `When were you at ${organization}?`,
      `${title} at ${organization}`, `${organization} dates`
    ],
    answer: `${profile.first} previously worked as a ${pastJobs[i]}.`
  })),
  {
    topic: 'Dhan Sarthi',
    suggested: true,
    questions: [
      'What is Dhan Sarthi?', 'Dhan Sarthi', 'What was Dhan Sarthi?', 'Tell me about Dhan Sarthi',
      'What projects have you built?', 'What have you built?', 'What did you build?',
      'What projects have you worked on?', 'Tell me about your projects', 'Projects', 'Hackathon project',
      'Tell me about your hackathon project', 'What did you co-build?', 'What have you co-built?',
      'Who did you work with on Dhan Sarthi?', 'Who helped build Dhan Sarthi?', 'Who made Dhan Sarthi?',
      'Who built Dhan Sarthi?', 'Who co-built Dhan Sarthi?', 'Who did you build Dhan Sarthi with?',
      'Who did you co-build Dhan Sarthi with?', 'Who worked on Dhan Sarthi?', 'Who were your teammates?',
      'Who did you collaborate with on Dhan Sarthi?', 'Who were your teammates for IDBI Innovate 2026?',
      'Who won IDBI Innovate 2026?', 'What did you build at IDBI Innovate 2026?',
      'What did you build for IDBI Innovate 2026?', 'Did you win IDBI Innovate 2026?',
      'What hackathon did you win?', 'Which hackathon did you win?', 'Have you won any hackathons?',
      'What did your team win?', 'What did you win?', 'IDBI Innovate', 'IDBI Innovate 2026',
      'What was IDBI Innovate 2026?', 'What is IDBI Innovate 2026?', 'Did you win a hackathon?',
      'Tell me about IDBI Innovate', 'Tell me about IDBI Innovate 2026', 'Hackathons', 'Hackathon', 'Awards'
    ],
    answer: projectAnswer
  },
  {
    topic: 'Uday',
    questions: [
      'Uday', 'Who is Uday?', 'What is Uday?', 'Tell me about Uday', 'What was Uday?',
      'What is Uday in Dhan Sarthi?', 'What did Krishna say about Uday?', 'What did you say about Uday?',
      'Who is Uday in Dhan Sarthi?', 'What was the AI banker called?', 'Tell me about the AI banker',
      'What is the AI banker called?', 'Who is the AI banker?', 'AI banker'
    ],
    answer: `In his LinkedIn post about ${hackathon.project}, ${profile.first} ${projectDescription} He co-built the hackathon project with ${teammates}. Their team won ${hackathon.event}.`
  },
  {
    topic: 'Project team',
    questions: ['Dhan Sarthi team', 'Who was on the Dhan Sarthi team?', 'Who were the Dhan Sarthi collaborators?'],
    answer: `${profile.name} ${projectCredit}`
  },
  {
    topic: 'Hackathon result',
    questions: ['Dhan Sarthi result', 'What did the Dhan Sarthi team win?'],
    answer: `${profile.first}, ${teammates} won the ${hackathon.event} hackathon as a team with ${hackathon.project}.`
  },
  {
    topic: 'Abbreviations',
    questions: [
      'What is RL?', 'What does RL stand for?', 'What is ML?', 'What does ML mean?',
      'What is AI?', 'What does AI stand for?', 'What is AI/ML?', 'What does AI/ML mean?',
      'What does RL mean?', 'What do AI/ML and RL mean?', 'What does ML stand for?'
    ],
    answer: 'In this profile, AI stands for artificial intelligence, ML for machine learning and RL for reinforcement learning.'
  },
  {
    topic: 'Public profiles',
    questions: [
      'Where can I find you online?', 'Where can I find Krishna?', 'Where can I find Krishna online?',
      'Where can I find you?', 'Where can I follow you?',
      'Where can I follow Krishna?', 'What are your social links?', 'What are your socials?',
      'How can I reach you?', 'How can I contact Krishna?', 'How can I contact you?',
      'How can I connect with you?', 'Social media', 'Social links', 'Socials', 'Links',
      'Public profiles', 'Contact', 'What are your public profiles?'
    ],
    answer: `You can find ${profile.first} on LinkedIn and X.`,
    links: ['linkedin', 'x']
  },
  {
    topic: 'LinkedIn',
    questions: [
      'LinkedIn', 'LinkedIn profile', 'LinkedIn link', 'Your LinkedIn', 'What is your LinkedIn?',
      'What is your LinkedIn profile?', 'What is your LinkedIn URL?', 'Are you on LinkedIn?',
      'Where can I find you on LinkedIn?', 'Where can I find Krishna on LinkedIn?',
      'Do you have LinkedIn?', 'Do you have a LinkedIn profile?', 'Share your LinkedIn'
    ],
    answer: `Here’s ${profile.first}’s LinkedIn profile.`,
    links: ['linkedin']
  },
  {
    topic: 'X',
    questions: [
      'X', 'X bio', 'X profile', 'Your X', 'Twitter', 'Your Twitter', 'Twitter handle',
      'What is your X?', 'What is your X handle?', 'What is your X profile?', 'Are you on X?',
      'What is your Twitter?', 'What is your Twitter handle?', 'Are you on Twitter?',
      'What is your X bio?', 'What does your X bio say?', 'What is your Twitter bio?',
      'Where can I find you on X?', 'Where can I find Krishna on X?', 'What is your handle on X?',
      'X handle', 'Your X bio', 'Your X handle', 'What does your bio on X say?'
    ],
    answer: `${profile.first} is @${profile.profiles.x.url.split('/').pop()} on X. His bio reads “${profile.profiles.x.bio}”`,
    links: ['x']
  },
  // Add more { topic, questions, answer } entries here after manual review.
];

// The Node adapter imports the same reviewed entries as the browser's classic script.
if (typeof module !== 'undefined') module.exports = { faq };
