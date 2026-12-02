export const PROFILE = {
  name: 'Aman Kumar',
  brand: 'AMAN',
  brandExtended: 'AMAN.DEV',
  availability: 'Open to Opportunities',
  roles: [
    'Frontend Developer',
    'Full Stack Developer',
    'AI/ML Enthusiast',
    'SQL & Database Learner',
  ],
  heroSubtitle: 'Frontend Developer | Full Stack Developer | AI/ML Enthusiast',
  email: 'amankumarroy548@gmail.com',
  github: 'https://github.com/AMAN-tech-collab',
  linkedin: 'https://www.linkedin.com/in/aman-kumar-dev18/',
  education: {
    degree: 'B.Tech — Computer Science and Technology (CST)',
    institution: 'Delhi Technical Campus, Greater Noida',
    period: '2024–2028',
  },
  aboutParagraphs: [
    "I'm Aman Kumar, a Computer Science and Technology student passionate about frontend development, full-stack applications, and Artificial Intelligence.",
    'I enjoy building modern, responsive, and interactive digital experiences. Alongside web development, I am exploring Python, SQL, Machine Learning, and intelligent software solutions.',
    'My goal is to continuously improve my technical skills and create useful real-world applications.',
  ],
  technicalInterests: [
    {
      title: 'Interactive Web Interfaces',
      detail: 'Crafting responsive, fluid React interfaces with clean typography and thoughtful spatial motion.',
    },
    {
      title: 'Full-Stack Architecture',
      detail: 'Connecting modern frontends with structured Node.js, Express.js, REST APIs, and relational databases.',
    },
    {
      title: 'Applied Machine Learning',
      detail: 'Exploring supervised models in Python for real-world forecasting such as market trends and water demand.',
    },
    {
      title: 'Data & Query Foundations',
      detail: 'Strengthening SQL, MySQL schema design, and algorithmic problem solving in C++ and Python.',
    },
  ],
} as const;

export interface SkillGroup {
  id: string;
  category: string;
  summary: string;
  items: { name: string; focus: string }[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'frontend',
    category: 'Frontend',
    summary: 'Building responsive, accessible interfaces with modern React patterns and utility styling.',
    items: [
      { name: 'HTML5', focus: 'Semantic markup & accessibility' },
      { name: 'CSS3', focus: 'Responsive layouts & motion' },
      { name: 'JavaScript', focus: 'ES6+, DOM & interactive logic' },
      { name: 'React.js', focus: 'Component architecture & hooks' },
      { name: 'Tailwind CSS', focus: 'Design systems & rapid styling' },
    ],
  },
  {
    id: 'backend',
    category: 'Backend',
    summary: 'Developing server-side endpoints and structured communication layers for web apps.',
    items: [
      { name: 'Node.js', focus: 'JavaScript server runtime' },
      { name: 'Express.js', focus: 'Routing & middleware pipelines' },
      { name: 'REST APIs', focus: 'HTTP resource design & integration' },
    ],
  },
  {
    id: 'database',
    category: 'Database',
    summary: 'Learning relational modeling, structured querying, and data integrity.',
    items: [
      { name: 'SQL', focus: 'Queries, joins & aggregations' },
      { name: 'MySQL', focus: 'Relational schemas & tables' },
    ],
  },
  {
    id: 'programming',
    category: 'Programming',
    summary: 'Core computer science foundations, scripting, and problem solving.',
    items: [
      { name: 'Python', focus: 'Data workflows & ML experimentation' },
      { name: 'C++', focus: 'Algorithms & core CS concepts' },
    ],
  },
  {
    id: 'aiml',
    category: 'AI / Machine Learning',
    summary: 'Applying supervised learning models to forecasting and analytical problems.',
    items: [
      { name: 'Linear Regression', focus: 'Baseline trend estimation' },
      { name: 'Random Forest', focus: 'Ensemble decision trees' },
      { name: 'Gradient Boosted Trees', focus: 'Iterative boosted forecasting' },
    ],
  },
  {
    id: 'tools',
    category: 'Tools',
    summary: 'Everyday engineering workflow, version control, and modern frontend bundling.',
    items: [
      { name: 'Git', focus: 'Branching & commit workflows' },
      { name: 'GitHub', focus: 'Collaboration & open repositories' },
      { name: 'VS Code', focus: 'Primary development environment' },
      { name: 'Vite', focus: 'Fast dev server & bundling' },
    ],
  },
];

export interface JourneyStep {
  index: string;
  title: string;
  domain: string;
  description: string;
  keyTopics: string[];
}

export const JOURNEY_STEPS: JourneyStep[] = [
  {
    index: '01',
    title: 'Frontend Development',
    domain: 'Web Interfaces & Interactivity',
    description:
      'Started by mastering semantic HTML5, modern CSS3, JavaScript, React.js, and Tailwind CSS—turning layout ideas into real deployed websites like AVERO Beauty Parlour, AVERO Gym, and a browser-based React macOS desktop.',
    keyTopics: ['HTML5 & CSS3', 'JavaScript', 'React.js', 'Tailwind CSS'],
  },
  {
    index: '02',
    title: 'Full Stack Development',
    domain: 'End-to-End Application Logic',
    description:
      'Expanded beyond the browser into Node.js, Express.js, and REST APIs to understand how client interfaces communicate with backend services, routing, and structured application state.',
    keyTopics: ['Node.js', 'Express.js', 'REST APIs', 'Client-Server Architecture'],
  },
  {
    index: '03',
    title: 'SQL and Database Learning',
    domain: 'Relational Data Foundations',
    description:
      'Building fluency in SQL and MySQL to organize application data cleanly, write structured queries, and reason about relational tables and database performance.',
    keyTopics: ['SQL Queries', 'MySQL', 'Relational Modeling', 'Data Organization'],
  },
  {
    index: '04',
    title: 'Python Programming',
    domain: 'Scripting & Analytical Computing',
    description:
      'Developing strong Python fundamentals alongside C++ coursework to support automation, structured data preprocessing, and machine learning workflows.',
    keyTopics: ['Python Fundamentals', 'Data Handling', 'C++ Foundations', 'Problem Solving'],
  },
  {
    index: '05',
    title: 'Artificial Intelligence and Machine Learning',
    domain: 'Predictive Modeling & Applied AI',
    description:
      'Exploring supervised learning techniques—Linear Regression, Random Forest, and Gradient Boosted Trees—and applying them to projects including NSE/BSE stock analysis (MarketMinds) and AI-based Water Demand Prediction.',
    keyTopics: ['Linear Regression', 'Random Forest', 'Gradient Boosted Trees', 'Applied Forecasting'],
  },
];

export interface AchievementItem {
  id: string;
  index: string;
  category: string;
  title: string;
  projectLabel?: string;
  description: string;
  highlights: string[];
}

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'hack-a-geek',
    index: '01',
    category: 'Hackathon Recognition',
    title: 'Secured 2nd Position in Hack-A-Geek (GFG Hackathon)',
    projectLabel: 'Project: AI-based Water Demand Prediction',
    description:
      'Built and presented an AI-driven Water Demand Prediction solution in the GeeksforGeeks Hack-A-Geek hackathon, earning 2nd place for practical problem framing and predictive modeling.',
    highlights: [
      '2nd Place Overall — Hack-A-Geek (GFG)',
      'AI-based Water Demand Prediction',
      'Applied machine learning under hackathon constraints',
    ],
  },
  {
    id: 'continuous-learning',
    index: '02',
    category: 'Ongoing Technical Focus',
    title: 'Actively Learning Python, SQL, and Machine Learning',
    description:
      'Consistently expanding from frontend engineering into data-driven systems by studying Python programming, relational SQL databases, and core machine learning algorithms during my B.Tech CST degree.',
    highlights: [
      'Python & C++ programming foundations',
      'SQL & MySQL database design',
      'Linear Regression, Random Forest & Gradient Boosted Trees',
    ],
  },
];
