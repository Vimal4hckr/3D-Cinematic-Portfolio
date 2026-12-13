export interface AboutChapter {
  id: string;
  index: string;
  title: string;
  headline: string;
  body: string;
  focus: string;
}

export interface SkillCategory {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  accentHue: string;
  skills: string[];
  application: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  stack: string[];
  highlights: string[];
  previewType: 'ebill' | 'dental' | 'expense' | 'collab' | 'weather';
  pose: string;
}

export interface TimelineEntry {
  id: string;
  period: string;
  type: 'Experience' | 'Training' | 'Education' | 'Milestone';
  role: string;
  context: string;
  description: string;
  deliverables: string[];
}

export const POSES = {
  pockets: '/assets/poses/pose-pockets.webp',
  crossed: '/assets/poses/pose-crossed.webp',
  thinking: '/assets/poses/pose-thinking.webp',
  car: '/assets/poses/pose-car.webp',
  glasses: '/assets/poses/pose-glasses.webp',
  rock: '/assets/poses/pose-rock.webp',
  side: '/assets/poses/pose-side.webp',
  relaxed: '/assets/poses/pose-relaxed.webp',
  backpack: '/assets/poses/pose-backpack.webp',
} as const;

export const HERO_KEYWORDS = [
  'PYTHON',
  'JAVA',
  'JAVASCRIPT',
  'REACT',
  'DJANGO',
  'AI & ML',
];

export const ABOUT_CHAPTERS: AboutChapter[] = [
  {
    id: 'who-i-am',
    index: '01',
    title: 'Who I Am',
    headline: 'Engineer by craft, mentor by conviction.',
    body: 'I am Vimal—a Full Stack Developer and Technical Trainer focused on turning complex software architecture into resilient, human-centered digital products and clear engineering mentorship.',
    focus: 'Full Stack Architecture · Technical Mentorship',
  },
  {
    id: 'my-journey',
    index: '02',
    title: 'My Journey',
    headline: 'From foundational systems code to modern web & AI.',
    body: 'Starting with core C, C++, Java, and Python fundamentals, my path expanded across database design, Django and React full-stack delivery, data analytics, and applied Machine Learning.',
    focus: 'Core Algorithms · End-to-End Web Systems',
  },
  {
    id: 'my-approach',
    index: '03',
    title: 'My Approach',
    headline: 'Clarity under the hood, impact on the surface.',
    body: 'Every project starts with structured data modeling, clean API contracts, and responsive interfaces—pairing maintainable backend logic with intentional, memorable front-end execution.',
    focus: 'Clean Schemas · Purposeful UI Systems',
  },
  {
    id: 'my-passion',
    index: '04',
    title: 'My Passion for Technology',
    headline: 'Building systems and empowering the next builders.',
    body: 'Beyond shipping applications, I thrive in classrooms and technical labs—breaking down intricate programming concepts, debugging live alongside learners, and bridging theory with production.',
    focus: 'Hands-On Training · Applied Innovation',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'programming',
    code: 'CORE 01',
    title: 'Programming',
    subtitle: 'Foundational logic, memory discipline & multi-paradigm execution',
    accentHue: '#22d3ee',
    skills: ['Python', 'Java', 'C', 'C++', 'JavaScript'],
    application: 'Object-oriented systems, algorithmic problem solving, scripting, and technical curriculum instruction.',
  },
  {
    id: 'web-development',
    code: 'CORE 02',
    title: 'Web Development',
    subtitle: 'Full-stack interfaces, RESTful architectures & server runtimes',
    accentHue: '#38bdf8',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Django', 'Node.js'],
    application: 'Interactive client applications, MVC/MVT backends, authentication flows, and responsive layouts.',
  },
  {
    id: 'database',
    code: 'CORE 03',
    title: 'Database',
    subtitle: 'Relational integrity, document stores & real-time synchronization',
    accentHue: '#2dd4bf',
    skills: ['SQL', 'MySQL', 'MongoDB', 'Firebase'],
    application: 'Normalized schema design, complex queries, transaction reliability, and cloud-backed state persistence.',
  },
  {
    id: 'data-analytics',
    code: 'CORE 04',
    title: 'Data Analytics',
    subtitle: 'Operational reporting, visual intelligence & structured insights',
    accentHue: '#94a3b8',
    skills: ['Excel', 'Power BI', 'Data Analysis'],
    application: 'KPI modeling, spreadsheet automation, interactive executive dashboards, and trend diagnostics.',
  },
  {
    id: 'ai-ml',
    code: 'CORE 05',
    title: 'AI & Machine Learning',
    subtitle: 'Intelligent workflows, predictive modeling & data-driven systems',
    accentHue: '#22d3ee',
    skills: ['Artificial Intelligence', 'Machine Learning'],
    application: 'Supervised model exploration, feature engineering workflows, and intelligent application integration.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'food-ebill-system',
    index: '01',
    title: 'Food E-Bill System',
    category: 'Full Stack Billing & POS',
    summary: 'Digital restaurant billing platform with automated GST calculation, dynamic menu management, and itemized receipt generation.',
    description: 'Engineered to replace manual paper invoicing in food service environments. Combines fast order entry, real-time tax and discount computation, table/takeaway tracking, and clean printable digital receipts backed by structured database records.',
    stack: ['Python', 'Django', 'SQL', 'HTML', 'CSS', 'JavaScript'],
    highlights: [
      'Instant itemized bill generation with automated tax breakdown',
      'Menu catalog CRUD with pricing and category controls',
      'Daily sales summary and searchable invoice ledger',
    ],
    previewType: 'ebill',
    pose: POSES.crossed,
  },
  {
    id: 'dental-clinic-management',
    index: '02',
    title: 'Dental Clinic Management System',
    category: 'Healthcare Operations Platform',
    summary: 'End-to-end clinical workflow system for patient records, appointment scheduling, treatment history, and billing.',
    description: 'Built to unify front-desk scheduling and doctor consultation records into one structured system. Manages patient intake profiles, recurring dental procedures, prescription logs, and transparent clinic invoicing.',
    stack: ['Java', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
    highlights: [
      'Patient profile vault with chronological treatment logs',
      'Conflict-free appointment slot scheduling & status tracking',
      'Integrated procedure billing and payment history',
    ],
    previewType: 'dental',
    pose: POSES.thinking,
  },
  {
    id: 'expense-tracker',
    index: '03',
    title: 'Expense Tracker',
    category: 'Personal Finance & Analytics',
    summary: 'Interactive budget and expenditure monitor featuring category breakdowns, monthly cashflow visibility, and real-time filtering.',
    description: 'A responsive financial clarity tool enabling users to log daily income and expenses, classify transactions by custom categories, inspect spending velocity, and maintain disciplined monthly budgets.',
    stack: ['React', 'JavaScript', 'Firebase', 'CSS'],
    highlights: [
      'Live category allocation and balance recalculation',
      'Date-range & category filtering with instant search',
      'Visual spend distribution across recurring essentials',
    ],
    previewType: 'expense',
    pose: POSES.car,
  },
  {
    id: 'collaborative-projects',
    index: '04',
    title: 'Full Stack Collaborative Projects',
    category: 'Team Engineering & Mentorship',
    summary: 'Multi-module web applications architected with Git workflows, modular REST APIs, and cross-functional frontend/backend collaboration.',
    description: 'A collection of team-built full-stack applications emphasizing clean API contracts, role-based access patterns, schema migrations, and agile code review workflows across React, Node.js, Django, and MongoDB.',
    stack: ['React', 'Node.js', 'Django', 'MongoDB', 'MySQL'],
    highlights: [
      'Modular frontend/backend separation with REST endpoints',
      'Authentication, validation, and relational/NoSQL persistence',
      'Branch-based Git collaboration and code quality reviews',
    ],
    previewType: 'collab',
    pose: POSES.side,
  },
  {
    id: 'weather-application',
    index: '05',
    title: 'Weather Application',
    category: 'Real-Time API Telemetry',
    summary: 'Responsive atmospheric forecast app delivering live temperature, humidity, wind metrics, and city-wide search.',
    description: 'Designed around crisp environmental clarity—integrating asynchronous REST weather feeds, graceful loading and error recovery, multi-city lookups, and adaptive atmospheric status readouts.',
    stack: ['JavaScript', 'React', 'HTML', 'CSS'],
    highlights: [
      'Asynchronous live weather fetch with instant city lookup',
      'Atmospheric telemetry: humidity, wind, feels-like & pressure',
      'Resilient error handling for invalid queries or network drops',
    ],
    previewType: 'weather',
    pose: POSES.rock,
  },
];

export const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    id: 'exp-trainer',
    period: 'Jan 2023 – Present',
    type: 'Training',
    role: 'Technical Trainer · Computer Science Dept.',
    context: 'Python, Java, DSA & Full-Stack Engineering Mentorship',
    description:
      'Delivering structured programming and CS training sessions covering Python, Java, DSA, and systematic debugging methodologies across student cohorts.',
    deliverables: [
      'Mentored students through end-to-end project development and debugging practices',
      'Designed hands-on engineering exercises aligned with real-world software requirements',
      'Boosted student engagement, coding proficiency, and project completion rates',
    ],
  },
  {
    id: 'exp-network',
    period: '2023 – Jan 2025',
    type: 'Experience',
    role: 'Network Support Engineer · Broadband Vision',
    context: 'Infrastructure Availability & Root-Cause Diagnostics',
    description:
      'Configured and maintained network infrastructure ensuring high availability across supported environments while minimizing downtime and service disruptions.',
    deliverables: [
      'Diagnosed and resolved 20+ hardware, software, and connectivity incidents monthly',
      'Applied root-cause analysis to prevent recurring infrastructure failures',
      'Documented network topology and streamlined cross-functional troubleshooting workflows',
    ],
  },
  {
    id: 'edu-mtech',
    period: 'Graduate Degree',
    type: 'Education',
    role: 'M.Tech — Computer Science & Engineering',
    context: 'Sri Krishna College of Engineering and Technology · CGPA: 7.8 / 10.0',
    description:
      'Graduate specialization in computer science, backend systems, artificial intelligence, machine learning, and database engineering.',
    deliverables: [
      'Built AI-Powered Student Support Chatbot (Python, Flask, MySQL, NLP)',
      'Engineered Cryptocurrency Price Prediction ML pipeline (Scikit-Learn, LSTM, Pandas)',
      'Completed certifications in AI, Deep Learning, Cyber Security & Google AI Agents',
    ],
  },
  {
    id: 'milestone-dsa',
    period: 'Continuous Practice',
    type: 'Milestone',
    role: 'Algorithms, Open-Source & Agentic AI',
    context: 'LeetCode (vimal_hckr) · GitHub (Vimal4hckr)',
    description:
      'Consistent problem-solving across data structures, dynamic programming, and algorithm optimization alongside modern LLM agentic workflow experimentation.',
    deliverables: [
      'Solved 100+ coding problems on LeetCode (vimal_hckr)',
      "Completed Google's AI Agents Intensive Vibe Coding Course",
      'Focused on AI/ML research, backend architecture & developer productivity tools',
    ],
  },
];

export const CONTACT_EMAIL = 'vimalg454@gmail.com';
export const CONTACT_PHONE = '6381133218';
export const GITHUB_URL = 'https://github.com/Vimal4hckr';
export const GITHUB_HANDLE = 'Vimal4hckr';
export const LEETCODE_URL = 'https://leetcode.com/u/vimal_hckr';
export const LEETCODE_HANDLE = 'vimal_hckr';

// To replace the resume later, swap the file in /public/assets/ and update this path:
export const RESUME_PDF_URL = '/assets/aistudio/Vimal-R--Resume_b1f74b85.pdf';
export const RESUME_DOWNLOAD_FILENAME = 'Vimal-R-Resume.pdf';

export interface ResumeSkillGroup {
  label: string;
  items: string[];
}

export interface ResumeExperience {
  role: string;
  organization: string;
  period: string;
  bullets: string[];
}

export interface ResumeProject {
  title: string;
  stack: string;
  bullets: string[];
}

export const RESUME_DATA = {
  name: 'VIMAL R',
  headline: 'Software Engineer · AI/ML Developer · Backend Engineer',
  contact: {
    phone: CONTACT_PHONE,
    email: CONTACT_EMAIL,
    githubHandle: GITHUB_HANDLE,
    githubUrl: GITHUB_URL,
    leetcodeHandle: LEETCODE_HANDLE,
    leetcodeUrl: LEETCODE_URL,
  },
  summary:
    'M.Tech Computer Science graduate with hands-on experience building AI-powered applications, machine learning models, and backend systems using Python, Flask, and MySQL. Experienced in database management, data modeling, and version control (Git), with a track record of collaborating across cross-functional teams using agile development practices to deliver scalable, high-performing software solutions. Skilled in NLP, data analysis, troubleshooting, and debugging complex software problems.',
  technicalSkills: [
    { label: 'Languages', items: ['Java + DSA', 'Python (Proficient)', 'C', 'SQL'] },
    { label: 'Frameworks', items: ['Flask', 'REST API Development'] },
    {
      label: 'Databases',
      items: ['MySQL', 'Database Management', 'Data Modeling', 'Query Optimization'],
    },
    { label: 'Tools', items: ['Git', 'GitHub', 'Version Control', 'VS Code', 'Matplotlib'] },
    {
      label: 'Concepts',
      items: ['OOP', 'DSA', 'Agile Methodology', 'Software Debugging', 'Troubleshooting', 'Testing'],
    },
    {
      label: 'Soft Skills',
      items: ['Mentoring', 'Problem-Solving', 'Technical Communication', 'Cross-functional'],
    },
  ] as ResumeSkillGroup[],
  experience: [
    {
      role: 'Technical Trainer',
      organization: 'Computer Science Dept.',
      period: 'Jan 2023 – Present',
      bullets: [
        'Delivered structured programming and CS training sessions covering Python, Java, DSA, and debugging methodologies to cohorts of students.',
        'Mentored students through end-to-end project development, improving their coding proficiency and reducing bug resolution time by guiding systematic debugging practices.',
        'Designed hands-on exercises and assessments that aligned with real-world software engineering requirements, boosting student engagement and project completion rates.',
      ],
    },
    {
      role: 'Network Support Engineer',
      organization: 'Broadband Vision',
      period: '2023 – Jan 2025',
      bullets: [
        'Configured and maintained network infrastructure ensuring high availability across the supported environment, minimizing downtime and service disruptions.',
        'Diagnosed and resolved 20+ hardware, software, and connectivity incidents per month, applying root-cause analysis to prevent recurrence.',
        'Collaborated with cross-functional teams to document network topology, streamline troubleshooting workflows, and improve issue resolution speed.',
      ],
    },
  ] as ResumeExperience[],
  projects: [
    {
      title: 'AI-Powered Student Support Chatbot',
      stack: 'Python · Flask · MySQL · NLP · HTML/CSS/JS',
      bullets: [
        'Architected and deployed an intelligent chatbot to automate student query resolution across academics, attendance, exams, and placements — reducing manual support effort by an estimated 60%.',
        'Implemented NLP-based intent recognition pipeline that accurately classifies and routes 10+ query categories, improving response relevance and user satisfaction.',
        'Integrated a MySQL backend to retrieve real-time student data and generate dynamic, context-aware responses at scale.',
      ],
    },
    {
      title: 'Cryptocurrency Price Prediction — Machine Learning',
      stack: 'Python · Scikit-Learn · Pandas · NumPy · Matplotlib · MySQL',
      bullets: [
        'Built and benchmarked multiple ML regression models (Linear Regression, Random Forest, LSTM) on historical crypto market data to forecast price trends with measurable accuracy improvements.',
        'Performed end-to-end data pipeline: preprocessing, feature engineering, model training, hyperparameter tuning, and evaluation using MAE/RMSE metrics.',
        'Visualized prediction results and algorithm comparisons using Matplotlib dashboards, enabling clear interpretation of model performance for non-technical stakeholders.',
      ],
    },
  ] as ResumeProject[],
  education: {
    degree: 'M.Tech — Computer Science & Engineering',
    institution: 'Sri Krishna College of Engineering and Technology',
    score: 'CGPA: 7.8 / 10.0',
  },
  certifications: [
    'Artificial Intelligence',
    'Deep Learning',
    'Cyber Security',
    'AI Agents: Intensive Vibe Coding with Google',
  ],
  achievements: [
    'Solved 100+ coding problems on LeetCode (vimal_hckr), specializing in data structures, dynamic programming, and algorithm optimization — demonstrating consistent self-directed learning.',
    "Completed Google's AI Agents Intensive Vibe Coding Course, gaining hands-on exposure to agentic AI workflows, prompt engineering, and multi-step task automation with LLMs.",
    'Interests: Open-source contribution, AI/ML research, backend system design, and building developer tools that improve engineering productivity.',
  ],
};

