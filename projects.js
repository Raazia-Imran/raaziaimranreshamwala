const projects = [
  {
    "title": "ReThread",
    "category": "Technical",
    "type": "Circular textile marketplace",
    "description": "A team-built marketplace for textile surplus in Pakistan, with seller listings, direct purchases and group orders.",
    "github": "https://github.com/Raazia-Imran/ReThread_Frontend",
    "live": "https://rethread-pk.vercel.app/",
    "technologies": [
      "React",
      "Express"
    ],
    "relatedGithub": "https://github.com/Raazia-Imran/ReThread_Backend",
    "priority": 1,
    "cover": "/assets/rethread-real.webp"
  },
  {
    "title": "HosH Integrity",
    "category": "Freelance",
    "type": "Client website",
    "description": "A corporate site for an industrial inspection client, from service pages and enquiry forms to search indexing and deployment.",
    "github": "https://github.com/Raazia-Imran/HosH",
    "live": "https://hoshintegrity.com/",
    "technologies": [
      "React"
    ],
    "priority": 3,
    "cover": "/assets/hosh.webp"
  },
  {
    "title": "WISP-DC",
    "category": "Research",
    "type": "Sustainable computing",
    "description": "Which GPU configurations can meet a workload’s requirements? WISP-DC screens published MLPerf records and explains which systems qualify.",
    "github": "https://github.com/Raazia-Imran/WISP-DC",
    "live": "",
    "technologies": [
      "Python",
      "MLPerf"
    ],
    "relatedGithub": "https://github.com/Raazia-Imran/WISP_TEAM_C",
    "priority": 4
  },
  {
    "title": "Samajh",
    "category": "Technical",
    "type": "Accessible learning",
    "description": "Guided practice for everyday digital tasks. Learners can work through familiar scenarios at their own pace in the guest workspace.",
    "github": "https://github.com/Raazia-Imran/Samajh",
    "live": "https://samajh-eta.vercel.app/",
    "technologies": [
      "JavaScript",
      "Supabase"
    ],
    "priority": 7
  },
  {
    "title": "AI-generated code",
    "category": "Research",
    "type": "Peer-reviewed publication",
    "description": "A co-authored paper in AI and Ethics examining how AI-assisted programming affects software security and developer productivity.",
    "github": "",
    "live": "https://doi.org/10.1007/s43681-026-01203-2",
    "technologies": [
      "Software engineering"
    ],
    "priority": 5,
    "doi": "https://doi.org/10.1007/s43681-026-01203-2",
    "cover": "/assets/ethics.webp"
  },
  {
    "title": "Dental object detection",
    "category": "Research",
    "type": "Conference paper · ICONICS 2026",
    "description": "A co-authored study accepted at ICONICS 2026 exploring how detection performance varies across dental findings in panoramic radiographs.",
    "github": "",
    "live": "",
    "technologies": [
      "Computer vision"
    ],
    "priority": 6,
    "status": "Accepted at ICONICS 2026 · Presenting author · Publication forthcoming"
  },
  {
    "title": "CodeSphere 2.0",
    "category": "Community",
    "type": "NED Software Community",
    "description": "Designed graphics and promoted CodeSphere 2.0, a student event with more than 350 attendees. Received the Star Volunteer Shield for this work.",
    "github": "",
    "live": "",
    "technologies": [
      "Event design",
      "Volunteering"
    ],
    "priority": 26
  },
  {
    "title": "Problem Solving Bootcamp 1.0",
    "category": "Community",
    "type": "NED Software Community",
    "description": "Helped organize a 30-day LeetCode programme for first-year Software Engineering students, working alongside the student instructors.",
    "github": "",
    "live": "",
    "technologies": [
      "Peer learning"
    ],
    "priority": 27
  },
  {
    "title": "Imran Autos",
    "category": "Freelance",
    "type": "Family business website",
    "description": "A parts catalogue for my father’s auto-parts business in Karachi. Shop staff manage collections in Sanity and customers enquire directly.",
    "github": "https://github.com/Raazia-Imran/IMRAN-AUTOS",
    "live": "https://imranautos.com/",
    "technologies": [
      "React",
      "Sanity"
    ],
    "priority": 28
  },
  {
    "title": "OBE-TraceX",
    "category": "Technical",
    "type": "Academic workflow",
    "description": "A local pilot for outcome-based assessment at NED. It connects the existing grading workflow to a portal for evaluation and review.",
    "github": "https://github.com/Raazia-Imran/OBE-TraceX",
    "live": "",
    "technologies": [
      "Django",
      "n8n"
    ],
    "priority": 8
  },
  {
    "title": "National Center for Sustainable Construction Materials",
    "category": "Technical",
    "type": "Institutional engineering",
    "description": "The centre’s official website brings its researchers, projects and institutional information into a CMS that editors can maintain.",
    "github": "https://github.com/Raazia-Imran/nc4scm-platform",
    "live": "https://www.nc4scm.com/",
    "technologies": [
      "Next.js",
      "Sanity"
    ],
    "priority": 30
  },
  {
    "title": "GCGC 2027",
    "category": "Technical",
    "type": "Institutional engineering",
    "description": "The conference portal for green construction materials and practices, with speaker profiles, submission information and event dates.",
    "github": "https://github.com/Raazia-Imran/nc4scm-conference",
    "live": "https://gcgc.nc4scm.com/",
    "technologies": [
      "Web development"
    ],
    "priority": 31
  },
  {
    "title": "Multiscale Modelling and Simulation Lab",
    "category": "Technical",
    "type": "Institutional engineering",
    "description": "A research lab website with searchable publications, scientific visuals and a content studio for the lab’s editors.",
    "github": "https://github.com/Raazia-Imran/mmsl",
    "live": "https://multiscale-lab.vercel.app/",
    "technologies": [
      "React",
      "Vite",
      "Sanity"
    ],
    "priority": 32
  },
  {
    "title": "O.R.B.I.T.",
    "category": "Technical",
    "type": "Business intelligence",
    "description": "A reporting tool that turns CSV logs into role-specific views for managers, analysts and auditors. Won the Best Creative Award at Sentec.",
    "github": "https://github.com/Raazia-Imran/O.R.B.I.T",
    "live": "https://o-r-b-i-t.streamlit.app/",
    "technologies": [
      "Python",
      "Streamlit"
    ],
    "priority": 33
  },
  {
    "title": "Bijli Gayi",
    "category": "Research",
    "type": "LLM evaluation",
    "description": "An evaluation of how open-weight language models follow constraints when prompts switch between Urdu and English.",
    "github": "",
    "live": "",
    "technologies": [
      "Language models"
    ],
    "priority": 34
  },
  {
    "title": "EvaCRATE",
    "category": "Technical",
    "type": "Sustainability prototype",
    "description": "A team concept for zero-electricity storage, presented through an animated project website. An Invent for the Planet 2026 global finalist.",
    "github": "https://github.com/Raazia-Imran/evaCRATE",
    "live": "https://evacrate.pages.dev/",
    "technologies": [
      "Web development"
    ],
    "priority": 2,
    "cover": "/assets/evacrate.webp"
  },
  {
    "title": "CanSat Explorer",
    "category": "Technical",
    "type": "Aerospace hardware",
    "description": "Helped build and launch the CK-2508 payload with a team at SUPARCO. The project combined sensors, telemetry and a Python ground station.",
    "github": "",
    "live": "",
    "technologies": [
      "Python",
      "Telemetry"
    ],
    "priority": 36
  },
  {
    "title": "Monsoon Listener",
    "category": "Technical",
    "type": "NASA Space Apps concept",
    "description": "A project plan and early scaffold for translating rainfall data into sound, making Earth observations accessible through listening.",
    "github": "https://github.com/Raazia-Imran/nasaAPP",
    "live": "",
    "technologies": [
      "Sonification"
    ],
    "priority": 37
  },
  {
    "title": "ClinixTech",
    "category": "Technical",
    "type": "Hospital workflows",
    "description": "A hospital management project that uses data structures to organise emergency triage, patient records and analytics.",
    "github": "https://github.com/Raazia-Imran/Clinixtech",
    "live": "https://clinixtech.onrender.com/",
    "technologies": [
      "Data structures"
    ],
    "priority": 38
  },
  {
    "title": "KitabiBuddy",
    "category": "Technical",
    "type": "Book discovery",
    "description": "A library app backend that reads English and Urdu book covers to extract titles and authors. The concept was selected for NIC Karachi Pitch Cohort 14.",
    "github": "https://github.com/Raazia-Imran/KitabiBuddy_Backend",
    "live": "",
    "technologies": [
      "FastAPI",
      "OCR",
      "Gemini"
    ],
    "priority": 39
  },
  {
    "title": "Bol.AI",
    "category": "Technical",
    "type": "Speech interface",
    "description": "A mobile English fluency coach for learners in Pakistan. Spoken practice sessions connect the mobile client to a streaming audio backend.",
    "github": "https://github.com/Raazia-Imran/Bol.AI",
    "live": "",
    "technologies": [
      "React Native",
      "FastAPI"
    ],
    "priority": 40
  },
  {
    "title": "BlueNet+",
    "category": "Technical",
    "type": "Web development internship",
    "description": "A maritime stakeholders’ hub designed to connect government, industry, academia and coastal communities around Pakistan’s blue economy.",
    "github": "https://github.com/Raazia-Imran/BlueNetPlus",
    "live": "",
    "technologies": [
      "Web development"
    ],
    "priority": 41
  },
  {
    "title": "RS International / Studio X",
    "category": "Technical",
    "type": "Web development internship",
    "description": "A corporate web platform developed during a web development internship, with a responsive interface and motion design.",
    "github": "https://github.com/Raazia-Imran/temp",
    "live": "https://rsi-studio-v2.vercel.app/",
    "technologies": [
      "Next.js",
      "TypeScript"
    ],
    "priority": 42
  },
  {
    "title": "Sharing GPUs for inference",
    "category": "Research",
    "type": "Literature review in progress",
    "description": "A group review comparing time-slicing, MPS, MIG and API remoting for concurrent inference, with a focus on latency, utilization and isolation.",
    "github": "https://github.com/Raazia-Imran/os_CEPPPPPP",
    "live": "",
    "technologies": [
      "Systems research"
    ],
    "priority": 43
  },
  {
    "title": "Data Center Cooling and Energy Efficiency Lab",
    "category": "Technical",
    "type": "Research communication",
    "description": "A research project website introducing work on regional power availability and data-centre site selection.",
    "github": "https://github.com/Raazia-Imran/nrpuWEBSITE",
    "live": "https://smart-region-power.lovable.app/",
    "technologies": [
      "Web development"
    ],
    "priority": 44
  },
  {
    "title": "NED Software Engineering study library",
    "category": "Community",
    "type": "Student resources",
    "description": "An organised collection of course materials that Software Engineering students can share across batches.",
    "github": "https://github.com/Raazia-Imran/SE-NED-Study-Material",
    "live": "",
    "technologies": [
      "Open resources"
    ],
    "priority": 45
  },
  {
    "title": "Utility Bill Decoder",
    "category": "Technical",
    "type": "Document AI",
    "description": "A command-line tool that reads bills from three Pakistani electricity providers and exports structured answers to CSV.",
    "github": "https://github.com/Raazia-Imran/10pearl",
    "live": "",
    "technologies": [
      "Python",
      "Gemini"
    ],
    "priority": 46
  },
  {
    "title": "Neighbourly",
    "category": "Technical",
    "type": "Community marketplace",
    "description": "A local services marketplace prototype exploring how neighbours can discover, verify and exchange services.",
    "github": "https://github.com/Raazia-Imran/neighbourly-probattle",
    "live": "",
    "technologies": [
      "Next.js",
      "Prisma",
      "PostgreSQL"
    ],
    "priority": 47
  },
  {
    "title": "Student Stress Management System",
    "category": "Technical",
    "type": "Student wellbeing",
    "description": "A first-place Devpost project that combines a focus timer, productivity tools and daily habits for students.",
    "github": "https://github.com/Raazia-Imran/Stress-Management-System.githib.io",
    "live": "",
    "technologies": [
      "Web development"
    ],
    "relatedGithub": "https://github.com/Raazia-Imran/Student_Stress_Management_System.github.io",
    "priority": 48
  },
  {
    "title": "DevAssist",
    "category": "Technical",
    "type": "Mobile prototype",
    "description": "A mobile productivity companion prototype with sign-in and a voice-oriented interface for quick actions.",
    "github": "https://github.com/Raazia-Imran/GH",
    "live": "",
    "technologies": [
      "React Native",
      "Expo",
      "Supabase"
    ],
    "priority": 49
  },
  {
    "title": "QR vehicle contact",
    "category": "Technical",
    "type": "Product concept",
    "description": "A pre-development plan for QR vehicle tags that let someone alert a driver about a blocked gate while keeping their phone number private.",
    "github": "https://github.com/Raazia-Imran/carQR",
    "live": "",
    "technologies": [
      "Product design"
    ],
    "priority": 50
  },
  {
    "title": "ARMv9 Huffman compression",
    "category": "Technical",
    "type": "Systems programming",
    "description": "A compression experiment with sample tests comparing input size, encoded size and processing time.",
    "github": "https://github.com/Raazia-Imran/armv9_compression",
    "live": "",
    "technologies": [
      "Huffman coding"
    ],
    "priority": 51
  },
  {
    "title": "Beat Safe",
    "category": "Technical",
    "type": "Machine learning prototype",
    "description": "A desktop interface for exploring a heart-disease prediction model with sample health inputs.",
    "github": "https://github.com/Raazia-Imran/Beat-Safe-Heart-Disease-Prediction-System",
    "live": "",
    "technologies": [
      "Python",
      "Tkinter"
    ],
    "priority": 52
  },
  {
    "title": "Stock Portfolio Tracker",
    "category": "Technical",
    "type": "Desktop application",
    "description": "A Python tracker for holdings, portfolio allocation and gains or losses, with JSON persistence and charts.",
    "github": "https://github.com/Raazia-Imran/Stock-Portfolio_tracker",
    "live": "",
    "technologies": [
      "Python",
      "Matplotlib"
    ],
    "priority": 53
  },
  {
    "title": "ChatMate",
    "category": "Technical",
    "type": "Conversational interface",
    "description": "A desktop chatbot for simple arithmetic, jokes and prompts, with a switchable light and dark interface.",
    "github": "https://github.com/Raazia-Imran/ChatMate_ChatBox",
    "live": "",
    "technologies": [
      "Python",
      "Tkinter"
    ],
    "priority": 54
  },
  {
    "title": "Profile App",
    "category": "Technical",
    "type": "Mobile interface",
    "description": "A React Native login and profile interface with theme and language support.",
    "github": "https://github.com/Raazia-Imran/ProfileApp",
    "live": "",
    "technologies": [
      "React Native"
    ],
    "priority": 55
  },
  {
    "title": "FruityFizz",
    "category": "Technical",
    "type": "Frontend design study",
    "description": "A responsive landing page for a fictional drinks brand, built to practise typography, spacing and CSS layouts.",
    "github": "https://github.com/Raazia-Imran/FruityFizz.github.io",
    "live": "",
    "technologies": [
      "HTML",
      "CSS"
    ],
    "priority": 56
  },
  {
    "title": "EduFord",
    "category": "Technical",
    "type": "Frontend design study",
    "description": "A responsive university website concept organising courses, testimonials and contact information.",
    "github": "https://github.com/Raazia-Imran/eduFord.github.io",
    "live": "",
    "technologies": [
      "HTML",
      "CSS",
      "PHP"
    ],
    "priority": 57
  },
  {
    "title": "Minesweeper",
    "category": "Technical",
    "type": "Nostalgic Games series",
    "description": "A Unity remake using grid logic, recursive cell reveals and flags.",
    "github": "https://github.com/Raazia-Imran/Minesweeper-Unity-",
    "live": "",
    "technologies": [
      "Unity",
      "C#"
    ],
    "priority": 58
  },
  {
    "title": "Tetris",
    "category": "Technical",
    "type": "Nostalgic Games series",
    "description": "A falling-block game re-created with Unity’s tilemap system, including wall kicks, ghost pieces and line clearing.",
    "github": "https://github.com/Raazia-Imran/Tetris-Unity",
    "live": "",
    "technologies": [
      "Unity",
      "C#"
    ],
    "priority": 59
  },
  {
    "title": "Super Mario Bros.",
    "category": "Technical",
    "type": "Nostalgic Games series",
    "description": "A side-scrolling platformer study exploring tilemaps, collisions and character movement.",
    "github": "https://github.com/Raazia-Imran/SUPER-MARIO-BROS-Unity",
    "live": "",
    "technologies": [
      "Unity",
      "C#"
    ],
    "priority": 60
  },
  {
    "title": "Flappy Bird",
    "category": "Technical",
    "type": "Nostalgic Games series",
    "description": "A tap-to-fly game recreating obstacle movement, collision detection and scoring in Unity.",
    "github": "https://github.com/Raazia-Imran/FlappyBird-Unity",
    "live": "",
    "technologies": [
      "Unity",
      "C#"
    ],
    "priority": 61
  },
  {
    "title": "Space Invaders",
    "category": "Technical",
    "type": "Game development",
    "description": "An arcade shooter built with Pygame, with moving enemies, scoring and game-over states.",
    "github": "https://github.com/Raazia-Imran/Space-Invaders-",
    "live": "",
    "technologies": [
      "Python",
      "Pygame"
    ],
    "priority": 62
  },
  {
    "title": "Hangman",
    "category": "Technical",
    "type": "Game development",
    "description": "A desktop word game with categories, difficulty settings and player progress saved between sessions.",
    "github": "https://github.com/Raazia-Imran/Hangman_Game",
    "live": "",
    "technologies": [
      "Python",
      "Tkinter"
    ],
    "priority": 63
  },
  {
    "title": "C++ practice journal",
    "category": "Technical",
    "type": "Learning archive",
    "description": "Exercises and small programs documenting ongoing practice with C++.",
    "github": "https://github.com/Raazia-Imran/my-cpp-journal",
    "live": "",
    "technologies": [
      "C++"
    ],
    "priority": 64
  },
  {
    "title": "JavaScript practice journal",
    "category": "Technical",
    "type": "Learning archive",
    "description": "A record of JavaScript exercises and small projects from regular hands-on practice.",
    "github": "https://github.com/Raazia-Imran/my-javascript-journal",
    "live": "",
    "technologies": [
      "JavaScript"
    ],
    "priority": 65
  },
  {
    "title": "MLFQ scheduler",
    "category": "Technical",
    "type": "Operating systems lab",
    "description": "An xv6-style scheduling project exploring time slices, priority queues and how interactive processes behave during I/O.",
    "github": "",
    "live": "",
    "technologies": [
      "Operating systems"
    ],
    "priority": 66
  }
];
