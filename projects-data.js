/*
 * Portfolio projects list.
 * Add a new object at the top of PORTFOLIO_PROJECTS to update
 * the Latest Projects strip, category counts, CLI, and chat helper.
 *
 * Categories: 'web' | 'app' | 'game' | 'physics'
 * Optional flags: isLatest, isBest, isNew
 */

window.PORTFOLIO_PROJECTS = [
  {
    id: 'solar-system-atomic-model',
    title: 'Solar System Atomic Model',
    subtitle: 'Interactive 3D Physics Simulation',
    category: 'physics',
    categoryLabel: 'Physics',
    isLatest: true,
    isBest: true,
    bestBadge: 'Best of All',
    bestTagline: 'My Best Project So Far',
    isNew: false,
    date: '2026',
    description: 'My flagship interactive 3D simulation mapping Bohr atomic shells and quantum orbits as animated celestial planetary systems with smooth physics & glowing trails.',
    tech: ['Canvas', 'CSS3', 'JavaScript', 'GSAP'],
    image: 'assets/solar-system-mockup.jpg',
    liveUrl: 'https://atomic-model-omega.vercel.app/',
    githubUrl: '',
    icon: 'atom',
    featuredInHtml: true
  },
  {
    id: 'cbt-exam-platform',
    title: 'CBT Exam Platform',
    subtitle: 'Offline Computer Based Test Platform',
    category: 'web',
    categoryLabel: 'Web',
    isLatest: true,
    isNew: true,
    date: '2026',
    description: 'Offline-first Computer Based Test platform with responsive UI, timer sync, and PDF-based answer evaluation.',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Node.js'],
    image: 'assets/cbt-mockup.jpg',
    liveUrl: 'https://exam-cbt.onrender.com/',
    githubUrl: 'https://github.com/Itzz-anurag/Exam-CBT-',
    icon: 'globe',
    featuredInHtml: true
  },
  {
    id: 'tic-tac-toe-game',
    title: 'Tic Tac Toe Game',
    subtitle: '2-Player Interactive Strategy Game',
    category: 'game',
    categoryLabel: 'Game',
    isLatest: true,
    isNew: true,
    date: '2026',
    description: 'Interactive strategy game with smooth animations, score tracking, win/draw detection, and responsive controls.',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Game Logic'],
    image: 'assets/tictactoe-mockup.jpg',
    liveUrl: 'https://tic-tac-toe-alpha-nine-11.vercel.app/',
    githubUrl: 'https://github.com/Itzz-anurag/Tic-Tac-Toe.git',
    icon: 'gamepad-2',
    featuredInHtml: true
  },
  {
    id: 'graphing-calculator',
    title: 'Graphing Calculator',
    subtitle: 'All-in-One Math & Graphing Suite',
    category: 'web',
    categoryLabel: 'Web',
    isLatest: true,
    isNew: false,
    date: '2026',
    description: 'Scientific graphing calculator with trig, matrix operations, equation solving, and live 2D plotting.',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Math.js'],
    image: 'assets/calculator-mockup.jpg',
    liveUrl: 'https://calculator-lovat-beta-37.vercel.app/',
    githubUrl: 'https://github.com/Itzz-anurag/CALCULATOR.git',
    icon: 'calculator',
    featuredInHtml: true
  }

  /* --- SAMPLE TEMPLATE FOR ADDING A NEW APP / GAME / WEB PROJECT ---
  ,{
    id: 'my-awesome-app',
    title: 'My Awesome App',
    subtitle: 'Cross-Platform Mobile App',
    category: 'app',           // 'web' | 'app' | 'game' | 'physics'
    categoryLabel: 'App',
    isLatest: true,            // shows in top Latest Projects strip
    isNew: true,               // glowing NEW badge
    date: '2026',
    description: 'Short 1-2 line summary of what this app does.',
    tech: ['React Native', 'Expo', 'Firebase'],
    image: '',                 // optional: 'assets/my-app.jpg' (leave '' for auto icon banner)
    liveUrl: 'https://...',    // live demo or APK/Play Store link
    githubUrl: 'https://...',  // optional GitHub link
    icon: 'smartphone'         // any Lucide icon name
  }
  */
];
