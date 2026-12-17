export const CATEGORY_GROUPS = [
  { id: 'Education', label: 'Education', description: 'Core academics, STEM fundamentals, and analytical reasoning.', badgeClass: 'bg-sky-500/15 text-sky-400 border-sky-500/25' },
  { id: 'Languages', label: 'Languages', description: 'Fluency, pronunciation, grammar, and confident communication.', badgeClass: 'bg-teal-500/15 text-teal-400 border-teal-500/25' },
  { id: 'Technology', label: 'Technology', description: 'Modern software engineering, frameworks, and AI workflows.', badgeClass: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25' },
  { id: 'Professional Skills', label: 'Professional Skills', description: 'Career growth, marketing, interviews, and business skills.', badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/25' },
  { id: 'Lifestyle', label: 'Lifestyle', description: 'Daily habits, wellness education, culinary craft, and focus.', badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' },
  { id: 'Custom Tutor', label: 'Custom Tutor', description: 'Design a bespoke AI voice tutor around any topic.', badgeClass: 'bg-violet-500/15 text-violet-400 border-violet-500/25' },
];

export const LEARNING_CATEGORIES = [
  // Education
  { slug: 'mathematics', name: 'Mathematics', group: 'Education', icon: 'Calculator', description: 'Algebra, calculus, probability, and intuitive problem solving.', suggestedGoal: 'Master problem-solving strategies through step-by-step guided math explanations.', suggestedFocus: 'Core concepts, worked examples, mental problem solving' },
  { slug: 'science', name: 'Science', group: 'Education', icon: 'Microscope', description: 'Scientific method, biology, earth systems, and discovery.', suggestedGoal: 'Understand foundational scientific concepts with clear real-world analogies.', suggestedFocus: 'Conceptual clarity, scientific reasoning, real-life examples' },
  { slug: 'physics', name: 'Physics', group: 'Education', icon: 'Atom', description: 'Mechanics, electromagnetism, thermodynamics, and intuition.', suggestedGoal: 'Build strong physical intuition before diving into equations.', suggestedFocus: 'Kinematics, forces, energy, intuitive thought experiments' },
  { slug: 'chemistry', name: 'Chemistry', group: 'Education', icon: 'FlaskConical', description: 'Molecular structure, stoichiometry, reactions, and organic fundamentals.', suggestedGoal: 'Connect atomic structure to chemical behavior and reaction patterns.', suggestedFocus: 'Stoichiometry, bonding, equilibrium, reaction mechanisms' },
  { slug: 'history', name: 'History', group: 'Education', icon: 'Landmark', description: 'World civilizations, eras, cause-and-effect, and historical analysis.', suggestedGoal: 'Explore major historical turning points through engaging storytelling and discussion.', suggestedFocus: 'Historical timelines, primary causes, global connections' },
  { slug: 'general-knowledge', name: 'General Knowledge', group: 'Education', icon: 'Globe', description: 'Geography, civics, economics, culture, and curious trivia.', suggestedGoal: 'Expand everyday awareness across geopolitics, economics, and science.', suggestedFocus: 'Current affairs, geography, foundational economics' },

  // Languages
  { slug: 'spoken-english', name: 'Spoken English', group: 'Languages', icon: 'Mic', description: 'Real-time speaking fluency, vocabulary, and natural phrasing.', suggestedGoal: 'Speak English naturally and confidently in daily conversations and work.', suggestedFocus: 'Conversational fluency, pronunciation, phrasing' },
  { slug: 'english-grammar', name: 'English Grammar', group: 'Languages', icon: 'BookOpen', description: 'Tenses, sentence structure, prepositions, and writing precision.', suggestedGoal: 'Eliminate recurring grammar mistakes while speaking and writing.', suggestedFocus: 'Verb tenses, clauses, prepositions, natural sentence flow' },
  { slug: 'interview-communication', name: 'Interview Communication', group: 'Languages', icon: 'Briefcase', description: 'Clear articulation, STAR stories, and poised executive responses.', suggestedGoal: 'Articulate achievements concisely under interview pressure.', suggestedFocus: 'STAR method, behavioral questions, clarity under pressure' },
  { slug: 'public-speaking', name: 'Public Speaking', group: 'Languages', icon: 'Presentation', description: 'Speech pacing, storytelling hooks, vocal tone, and Q&A handling.', suggestedGoal: 'Deliver structured, memorable talks with calm pacing.', suggestedFocus: 'Story structure, pacing, audience Q&A, vocal emphasis' },
  { slug: 'other-languages', name: 'Other Languages', group: 'Languages', icon: 'Languages', description: 'Interactive spoken drills in Spanish, French, Hindi, Japanese, and more.', suggestedGoal: 'Practice practical everyday dialogues in my target language.', suggestedFocus: 'Travel phrases, pronunciation, everyday listening & speaking' },

  // Technology
  { slug: 'web-development', name: 'Web Development', group: 'Technology', icon: 'Globe2', description: 'HTML, CSS, HTTP, browser rendering, and full-stack architecture.', suggestedGoal: 'Understand modern web architecture, APIs, and frontend performance.', suggestedFocus: 'HTTP & APIs, responsive CSS, accessibility, performance' },
  { slug: 'javascript', name: 'JavaScript', group: 'Technology', icon: 'FileCode2', description: 'Closures, async/await, event loop, DOM, and clean ES patterns.', suggestedGoal: 'Reason deeply about asynchronous JavaScript and clean code structure.', suggestedFocus: 'Event loop, promises, closures, modern ES patterns' },
  { slug: 'react-js', name: 'React.js', group: 'Technology', icon: 'Blocks', description: 'Hooks, state design, Server Components, and rendering optimization.', suggestedGoal: 'Design clean React components and avoid common state/effect pitfalls.', suggestedFocus: 'Component composition, hooks, rendering behavior, Next.js App Router' },
  { slug: 'programming', name: 'Programming', group: 'Technology', icon: 'Terminal', description: 'Algorithms, data structures, debugging, and software design.', suggestedGoal: 'Strengthen problem decomposition, debugging, and clean architecture skills.', suggestedFocus: 'Data structures, problem breakdown, code readability' },
  { slug: 'artificial-intelligence', name: 'Artificial Intelligence', group: 'Technology', icon: 'BrainCircuit', description: 'LLMs, RAG, agents, embeddings, evaluation, and ML concepts.', suggestedGoal: 'Learn practical AI engineering concepts and model trade-offs.', suggestedFocus: 'LLM internals, RAG pipelines, evaluations, agent design' },
  { slug: 'prompt-engineering', name: 'Prompt Engineering', group: 'Technology', icon: 'Wand2', description: 'System prompts, structured outputs, few-shot design, and tool schemas.', suggestedGoal: 'Craft reliable, testable prompts and context pipelines for AI apps.', suggestedFocus: 'System instructions, constraints, tool use, evaluation loops' },

  // Professional Skills
  { slug: 'seo', name: 'SEO', group: 'Professional Skills', icon: 'SearchCheck', description: 'Technical SEO, search intent, site architecture, and content strategy.', suggestedGoal: 'Diagnose organic growth bottlenecks and prioritize high-impact SEO wins.', suggestedFocus: 'Technical crawls, search intent, structured data, content briefs' },
  { slug: 'digital-marketing', name: 'Digital Marketing', group: 'Professional Skills', icon: 'Megaphone', description: 'Positioning, acquisition funnels, retention, and analytics.', suggestedGoal: 'Build measurable acquisition funnels and compelling product messaging.', suggestedFocus: 'Funnel conversion, positioning, lifecycle campaigns, metrics' },
  { slug: 'graphic-design', name: 'Graphic Design', group: 'Professional Skills', icon: 'Palette', description: 'Typography, hierarchy, color systems, layout rhythm, and critique.', suggestedGoal: 'Sharpen visual hierarchy, layout balance, and typography decisions.', suggestedFocus: 'Visual hierarchy, typography pairing, grid discipline, color contrast' },
  { slug: 'business-communication', name: 'Business Communication', group: 'Professional Skills', icon: 'MessageSquareText', description: 'Stakeholder updates, negotiation, clarity, and leadership memos.', suggestedGoal: 'Communicate crisply with executives, clients, and cross-functional teams.', suggestedFocus: 'Executive summaries, difficult conversations, persuasion' },
  { slug: 'freelancing', name: 'Freelancing', group: 'Professional Skills', icon: 'Laptop', description: 'Discovery calls, scoping, pricing strategy, and client management.', suggestedGoal: 'Run confident client discovery calls and price value-based proposals.', suggestedFocus: 'Client scoping, objection handling, pricing, retainers' },
  { slug: 'interview-preparation', name: 'Interview Preparation', group: 'Professional Skills', icon: 'Target', description: 'Mock interviews, domain deep dives, feedback, and negotiation.', suggestedGoal: 'Run realistic voice mock interviews with direct actionable critique.', suggestedFocus: 'Role-specific rounds, concise answers, constructive debriefs' },

  // Lifestyle
  { slug: 'fitness', name: 'Fitness', group: 'Lifestyle', icon: 'Dumbbell', safetyNotice: 'Educational guidance only. Always consult a qualified healthcare professional before starting strenuous routines or working around injuries.', description: 'Strength fundamentals, mobility concepts, recovery, and sustainable habits.', suggestedGoal: 'Learn safe workout programming principles and stay consistent week to week.', suggestedFocus: 'Form principles, progressive overload, recovery habits' },
  { slug: 'cooking', name: 'Cooking', group: 'Lifestyle', icon: 'ChefHat', description: 'Flavor balancing, knife basics, pantry meals, and regional cuisines.', suggestedGoal: 'Cook confident everyday meals without strictly following rigid recipes.', suggestedFocus: 'Heat control, seasoning balance, meal prep workflows' },
  { slug: 'productivity', name: 'Productivity', group: 'Lifestyle', icon: 'Clock', description: 'Deep work habits, prioritization, time blocking, and focus routines.', suggestedGoal: 'Build distraction-resistant study and deep-work systems that stick.', suggestedFocus: 'Weekly planning, energy management, overcoming procrastination' },
  { slug: 'personal-development', name: 'Personal Development', group: 'Lifestyle', icon: 'Compass', description: 'Goal clarity, reflective journaling, mindset, and deliberate learning.', suggestedGoal: 'Develop clearer decision-making habits and structured self-reflection.', suggestedFocus: 'Habit loops, goal reviews, communication confidence' },

  // Custom
  { slug: 'custom-tutor', name: 'Custom Tutor', group: 'Custom Tutor', icon: 'Sparkles', description: 'Define any custom subject, syllabus, coaching style, and outcomes.', suggestedGoal: 'Create a dedicated AI voice mentor tailored to my exact learning syllabus.', suggestedFocus: 'Custom syllabus milestones and interactive Q&A' },
];
export const CATEGORY_FIELD_SCHEMAS = {
  'spoken-english': [
    { key: 'weak_areas', label: 'Primary weak areas', type: 'text', placeholder: 'e.g., pronunciation, hesitation in meetings, past tenses', required: true },
    { key: 'target_context', label: 'Real-world speaking situations', type: 'select', options: ['Daily Conversations', 'Workplace & Meetings', 'Academic Discussions', 'Travel & Relocation'], required: true },
    { key: 'correction_mode', label: 'Feedback & correction preference', type: 'select', options: ['Gentle gentle corrections after I finish', 'Correct major mistakes immediately', 'Focus mostly on natural phrasing & vocabulary'], required: true },
    { key: 'daily_practice_commitment', label: 'Daily practice target', type: 'select', options: ['10 mins / day', '15 mins / day', '20 mins / day', '30 mins / day'], required: false },
  ],
  'other-languages': [
    { key: 'target_language', label: 'Which language are you learning?', type: 'text', placeholder: 'e.g., Spanish, French, Japanese, German', required: true },
    { key: 'weak_areas', label: 'Specific challenges', type: 'text', placeholder: 'e.g., listening speed, verb conjugation, tones', required: true },
    { key: 'translation_support', label: 'Translation support', type: 'select', options: ['Mix target language with explanations in preferred language', 'Mostly immersion in target language', 'Beginner-friendly bilingual guidance'], required: true },
  ],
  programming_template: [
    { key: 'primary_stack', label: 'Programming language or technology', type: 'text', placeholder: 'e.g., JavaScript, Python, React, PostgreSQL', required: true },
    { key: 'theory_vs_practice', label: 'Learning balance', type: 'select', options: ['Mostly practical coding & scenarios', 'Balanced concepts + exercises', 'Deep conceptual & architectural theory'], required: true },
    { key: 'current_project_context', label: 'What are you building or preparing for?', type: 'text', placeholder: 'e.g., full-stack web app, backend APIs, coding interviews', required: false },
  ],
  fitness: [
    { key: 'available_equipment', label: 'Available equipment', type: 'select', options: ['Bodyweight only', 'Dumbbells & resistance bands', 'Full gym access', 'Home kettlebells / pull-up bar'], required: true },
    { key: 'workout_location', label: 'Primary workout location', type: 'select', options: ['Home', 'Commercial Gym', 'Outdoors / Park'], required: true },
    { key: 'weekly_time_availability', label: 'Weekly schedule availability', type: 'select', options: ['2–3 days / week', '4 days / week', '5+ days / week', 'Short daily mobility breaks'], required: true },
    { key: 'physical_limitations', label: 'Physical limitations or areas to keep gentle (optional)', type: 'text', placeholder: 'Optional: e.g., sensitive lower back, knee comfort (educational guidance only)', required: false },
  ],
  cooking: [
    { key: 'preferred_cuisine', label: 'Preferred cuisine or cooking style', type: 'text', placeholder: 'e.g., Mediterranean, Indian, Quick weeknight meals, Baking', required: true },
    { key: 'dietary_preferences', label: 'Dietary preferences or restrictions', type: 'text', placeholder: 'e.g., Vegetarian, High-protein, Dairy-free, No restrictions', required: true },
    { key: 'kitchen_equipment', label: 'Available kitchen equipment', type: 'text', placeholder: 'e.g., Air fryer, cast iron skillet, standard stove, Instant Pot', required: true },
  ],
  Education: [
    { key: 'academic_level', label: 'Study level or exam context', type: 'select', options: ['High School', 'University / College', 'Competitive Exam Prep', 'Self-Directed Curiosity'], required: true },
    { key: 'learning_preference', label: 'Explanation preference', type: 'select', options: ['Intuitive analogies first, then formulas/facts', 'Practice problems with step-by-step hints', 'Concise concept recap & active quiz questions'], required: true },
    { key: 'challenging_topics', label: 'Specific topics you find challenging', type: 'text', placeholder: 'e.g., calculus integrals, organic mechanisms, world history timelines', required: false },
  ],
  Languages: [
    { key: 'weak_areas', label: 'Areas you want to strengthen', type: 'text', placeholder: 'e.g., vocabulary recall, structuring answers, vocal confidence', required: true },
    { key: 'practice_format', label: 'Preferred voice drill format', type: 'select', options: ['Role-play dialogues', 'Structured Q&A with feedback', 'Topic monologue + critique'], required: true },
  ],
  'Professional Skills': [
    { key: 'industry_context', label: 'Role, industry, or target career', type: 'text', placeholder: 'e.g., SaaS product marketing, frontend engineer, freelance consultant', required: true },
    { key: 'practice_mode', label: 'Session format', type: 'select', options: ['Realistic role-play / mock scenario', 'Strategy coaching & critique', 'Framework breakdown + examples'], required: true },
    { key: 'key_challenge', label: 'Biggest current bottleneck', type: 'text', placeholder: 'e.g., answering tough client objections, technical SEO audits', required: false },
  ],
  Lifestyle: [
    { key: 'current_routine', label: 'Current habit or routine baseline', type: 'text', placeholder: 'e.g., studying 1 hr after work, inconsistent morning schedule', required: false },
    { key: 'accountability_style', label: 'Coaching accountability style', type: 'select', options: ['Gentle habit check-ins', 'Actionable 7-day plan', 'Deep reflection & obstacle troubleshooting'], required: true },
  ],
  'Custom Tutor': [
    { key: 'custom_subject', label: 'Custom subject name', type: 'text', placeholder: 'e.g., Music Theory, Chess Strategy, Kubernetes, Personal Finance', required: true },
    { key: 'syllabus_or_context', label: 'Key background or syllabus milestones', type: 'textarea', placeholder: 'Describe your current baseline, books/courses you follow, or specific milestones...', required: true },
    { key: 'session_format', label: 'Preferred interaction format', type: 'select', options: ['Conversational Socratic coaching', 'Structured mini-lesson + quiz', 'Practical scenario drills'], required: true },
  ],
};

export const QUICK_SUGGESTION_SLUGS = ['spoken-english', 'react-js', 'interview-preparation'];

export function getCategoryBySlug(slug) {
  const normalized = String(slug || '').toLowerCase();
  return LEARNING_CATEGORIES.find((cat) => cat.slug === normalized) || LEARNING_CATEGORIES[LEARNING_CATEGORIES.length - 1];
}

export function getCategoryByName(name) {
  const normalized = String(name || '').trim().toLowerCase();
  return (
    LEARNING_CATEGORIES.find((cat) => cat.name.toLowerCase() === normalized || cat.slug === normalized) ||
    null
  );
}

export function getPersonalizationFieldsForCategory(category) {
  if (!category) return CATEGORY_FIELD_SCHEMAS['Custom Tutor'];
  if (CATEGORY_FIELD_SCHEMAS[category.slug]) return CATEGORY_FIELD_SCHEMAS[category.slug];
  if (category.group === 'Technology') return CATEGORY_FIELD_SCHEMAS.programming_template;
  return CATEGORY_FIELD_SCHEMAS[category.group] || CATEGORY_FIELD_SCHEMAS['Custom Tutor'];
}

export function getGroupBadgeClass(groupName) {
  const group = CATEGORY_GROUPS.find((g) => g.id === groupName);
  return group?.badgeClass || 'bg-teal-500/15 text-teal-400 border-teal-500/25';
}

export function searchCategories({ query = '', group = 'All' } = {}) {
  const q = String(query || '').trim().toLowerCase();
  return LEARNING_CATEGORIES.filter((cat) => {
    const matchesGroup = group === 'All' || cat.group === group;
    if (!matchesGroup) return false;
    if (!q) return true;
    return (
      cat.name.toLowerCase().includes(q) ||
      cat.group.toLowerCase().includes(q) ||
      cat.description.toLowerCase().includes(q)
    );
  });
}