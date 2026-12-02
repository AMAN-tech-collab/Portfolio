/**
 * ============================================================================
 * AMAN — CENTRALIZED PROJECTS CONFIGURATION
 * ============================================================================
 * Manage all portfolio projects and their image paths from this single file.
 * Any project added, edited, or removed here updates the portfolio automatically.
 *
 * Project screenshots & thumbnails live in: public/images/projects/
 * Reference them as "/images/projects/<filename>"
 *
 * Field reference:
 * - id            : Unique number or string identifier
 * - title         : Project name displayed on the card
 * - category      : Category used for filter tabs ("Web Development",
 *                   "Frontend Development", "AI / ML", or any new category)
 * - description   : Concise summary of the project
 * - liveUrl       : Live deployment URL (leave "" to hide Live Demo button)
 * - githubUrl     : GitHub repository URL (leave "" to hide GitHub button)
 * - thumbnail     : Image path in public/images/projects/ (leave "" for default fallback)
 * - thumbnailType : Optional transparent label ("Live Screenshot" or "Project Visual")
 * - technologies  : Array of technologies / ML models used
 * - featured      : Boolean — highlights the project as a featured work
 * - highlights    : Optional array of short highlights or ML model callouts
 * ============================================================================
 */

const projects = [
  {
    id: 1,
    title: "AVERO Beauty Parlour",
    category: "Web Development",
    description:
      "A modern and responsive beauty parlour website with elegant UI, structured service presentation, bridal studio showcase, and mobile-friendly navigation.",
    liveUrl: "https://palour.vercel.app/",
    githubUrl: "https://github.com/AMAN-tech-collab/Palour",
    thumbnail: "/images/projects/avero-beauty-parlour.png",
    thumbnailType: "Live Screenshot",
    technologies: ["React.js", "JavaScript", "Tailwind CSS", "Responsive UI"],
    featured: true,
    highlights: [
      "Service & bridal studio showcase architecture",
      "Mobile-first responsive navigation",
      "Warm luxury editorial presentation"
    ]
  },
  {
    id: 2,
    title: "AVERO Gym Website",
    category: "Web Development",
    description:
      "A premium fitness and gym website featuring bold high-contrast typography, responsive multi-section layouts, training programs, and membership information.",
    liveUrl: "https://gym-three-lime.vercel.app/",
    githubUrl: "https://github.com/AMAN-tech-collab/gym",
    thumbnail: "/images/projects/avero-gym.png",
    thumbnailType: "Live Screenshot",
    technologies: ["React.js", "JavaScript", "CSS3", "Responsive Design"],
    featured: true,
    highlights: [
      "Bold athletic visual hierarchy",
      "Structured programs, trainers & membership flow",
      "Cross-device layout optimization"
    ]
  },
  {
    id: 3,
    title: "React macOS System",
    category: "Frontend Development",
    description:
      "An interactive browser-based macOS-inspired desktop environment developed using React, featuring a functional menu bar, interactive dock, and desktop app windows.",
    liveUrl: "https://react-macos-system-7yq8.vercel.app/",
    githubUrl: "https://github.com/AMAN-tech-collab/react-macos-system",
    thumbnail: "/images/projects/react-macos-system.png",
    thumbnailType: "Live Screenshot",
    technologies: ["React.js", "JavaScript", "Tailwind CSS", "Interactive UI"],
    featured: true,
    highlights: [
      "Interactive macOS menu bar & desktop dock",
      "Draggable window & app state management",
      "Component-driven desktop UI architecture"
    ]
  },
  {
    id: 4,
    title: "MarketMinds AI Stock Analyzer",
    category: "AI / ML",
    description:
      "An AI-based stock analysis project focused on NSE/BSE market analysis and machine learning-based trend prediction comparing multiple supervised regression models.",
    liveUrl: "",
    githubUrl: "",
    thumbnail: "/images/projects/marketminds-ai-stock-analyzer.jpg",
    thumbnailType: "ML Project Visual",
    technologies: [
      "Python",
      "Linear Regression",
      "Random Forest",
      "Gradient Boosted Trees (XGBoost-style)",
      "NSE/BSE Data"
    ],
    featured: true,
    highlights: [
      "Linear Regression baseline forecasting",
      "Random Forest ensemble modeling",
      "Gradient Boosted Trees (XGBoost-style)"
    ]
  }
];

export default projects;
