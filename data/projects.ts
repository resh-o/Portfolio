export type ProjectStatus = 'Live' | 'Completed' | 'In Progress'

export interface Metric {
  value: string
  label: string
}

export interface Project {
  /** Print-style running number, 01–06. */
  no: string
  id: string
  name: string
  tagline: string
  description: string
  problem: string
  tech: string[]
  status?: ProjectStatus
  kind?: string
  github?: string
  /** Source is a private repo: show a label instead of a GitHub link. */
  privateRepo?: boolean
  liveSiteUrl?: string
  features: string[]
  contribution?: string
  demo?: { video: string; poster: string }
  learned?: string
  featured: boolean
  year: string
  /** Verified headline numbers, shown only where they exist. */
  metrics?: Metric[]
  /** Visible flag for anything still unconfirmed. Rendered in the UI. */
  todo?: string
}

export const projects: Project[] = [
  {
    no: '01',
    id: 'tradesman',
    name: 'Tradesman',
    tagline: 'A live, AI-powered quoting tool for South African tradespeople.',
    description:
      'Describe a job in plain language and Tradesman returns a professional, itemised quote with realistic local pricing, ready to send in under 30 seconds. Built for the South African trades market and used by real tradespeople.',
    problem:
      'South African tradespeople lose hours building quotes by hand. Tradesman removes that friction: describe the job, the AI generates an accurate itemised quote with local pricing, and you send a professional document minutes later.',
    tech: ['Next.js', 'Supabase', 'Anthropic API', 'Groq API', 'Paystack', 'Resend', 'Google OAuth', 'Vercel'],
    status: 'Live',
    liveSiteUrl: 'https://tradesman.to',
    github: 'https://github.com/resh-o/Tradesman',
    metrics: [
      { value: '98%', label: 'quote accuracy' },
      { value: '<30s', label: 'to a finished quote' },
      { value: 'Live', label: 'at tradesman.to' },
    ],
    features: [
      'AI quote generation from plain-language job descriptions',
      '98% quote accuracy against real job pricing',
      'Finished, itemised quotes in under 30 seconds',
      'Realistic local South African pricing',
      'Google OAuth sign-in and Paystack payments',
      'Automated quote delivery via Resend',
    ],
    learned:
      'End-to-end SaaS architecture, orchestrating multiple AI and payment APIs, and the discipline of shipping a real product that people rely on to get paid.',
    featured: true,
    year: '2026',
  },
  {
    no: '02',
    id: 'smart-hydro',
    name: 'SmartHydro',
    kind: 'Team project',
    tagline: 'An IoT hydroponics system for growers in Namibia.',
    description:
      'SmartHydro connects a growing system to a web dashboard and an Android app. Our team designed it for hydroponic growers in Namibia, with an ESP32 at the growing unit and a shared API behind both apps.',
    problem:
      'Operators need to see what is happening at the growing unit. The device, the web dashboard and the phone app all need a consistent view of the same system.',
    contribution:
      'I mapped the system architecture, designed the web interface mockups and worked with a teammate on the ASP.NET Core API and its PostgreSQL database. On Android, I worked on the operator registration flow.',
    features: [
      'ESP32 integration for the hydroponic growing unit',
      'Web and Android interfaces backed by a shared API',
      'Operator registration in the Android app',
    ],
    tech: ['ESP32', 'ASP.NET Core', 'Android', 'C#', 'PostgreSQL', 'Entity Framework Core'],
    featured: true,
    year: '2026',
  },
  {
    no: '03',
    id: 'smart-x',
    name: 'Smart-X',
    kind: 'University project',
    tagline: 'A satellite operations dashboard with real orbital positions and simulated spacecraft health.',
    description:
      'Smart-X plots satellites on a globe using position data from N2YO. A separate simulation supplies battery, temperature and transponder readings so the same dashboard can show where a satellite is and how it might be performing.',
    problem:
      'A position on a globe tells you where a satellite is. Monitoring a fleet also means tracking changing readings and seeing how a command can reach the ground.',
    contribution:
      'I built the telemetry API and React dashboard, streamed updates with SignalR and batched position requests to work within the source API’s rate limit.',
    features: [
      'Orbital positions from N2YO plotted on a globe',
      'Simulated health readings streamed to the dashboard',
      'A command stream and a network map showing routes to ground stations',
    ],
    tech: ['React', 'SignalR', 'ASP.NET Core', 'C#', 'Azure SQL', 'N2YO'],
    demo: { video: '/demos/smart-x.mp4', poster: '/work/smart-x.webp' },
    featured: true,
    year: '2026',
  },
  {
    no: '04',
    id: 'odyssey',
    name: 'Odyssey',
    kind: 'Team project',
    tagline: 'A shared Android trip planner that keeps working when travellers lose signal.',
    description:
      'Odyssey brings a group’s itinerary, tickets and shared expenses into one Android app. Travellers can draft a day-by-day plan with Gemini, edit it together and carry their boarding passes offline.',
    problem:
      'Group trips often spread across chat threads, spreadsheets and booking emails. That becomes especially awkward when the group needs a ticket or a plan somewhere with poor reception.',
    contribution:
      'My focus was offline mode. I worked on local storage with Room and synchronising changes when the phone reconnects.',
    features: [
      'Editable itineraries with optional AI-assisted planning',
      'An offline ticket wallet and local changes that sync on reconnection',
      'Shared expenses with currency conversion and settlement calculations',
    ],
    tech: ['Kotlin', 'Jetpack Compose', 'Room', 'ASP.NET Core', 'Gemini', 'Mapbox'],
    featured: true,
    year: '2026',
  },
  {
    no: '05',
    id: 'agora',
    name: 'Agora',
    tagline: 'A multi-persona AI debate tool that runs in your terminal.',
    description:
      "Chat one-on-one with 12 philosopher personas, or set them against each other in a live debate on any topic. A colourful terminal application powered by the Google Gemini API.",
    problem:
      'Philosophy lands harder as dialogue than as a textbook. Agora stages a living seminar in the terminal. Pressure-test an idea against Nietzsche, or watch twelve thinkers argue a question out in real time.',
    tech: ['Python', 'Google Gemini API', 'Rich'],
    status: 'Completed',
    github: 'https://github.com/resh-o/Agora',
    features: [
      '12 philosopher personas, each with a distinct voice',
      'Multi-persona debate mode (the philosophers argue with each other)',
      'Persistent, resumable conversation history',
      'Colourful terminal UI built with the Rich library',
      'Clean OOP architecture: models, services, UI, utils',
    ],
    learned:
      'Persona engineering with LLMs and holding a consistent voice across long conversations, plus clean Python architecture for multi-agent session state.',
    featured: false,
    year: '2024',
  },
  {
    no: '06',
    id: 'solar-system',
    name: 'Solar System Simulation',
    tagline: 'Planetary orbits, visualised in vanilla JavaScript.',
    description:
      'A browser-based visualisation of the planets orbiting the sun, built from three files (index.html, script.js, style.css) with no frameworks or dependencies.',
    problem:
      'A focused study in animation and the browser: build something visually satisfying with plain JavaScript and nothing else.',
    tech: ['JavaScript', 'HTML', 'CSS'],
    status: 'Completed',
    github: 'https://github.com/resh-o/Solar-System-Simulation',
    features: [
      'Animated orbits of the planets around the sun',
      'Built in vanilla JavaScript, no frameworks',
      'Self-contained: index.html, script.js, style.css',
    ],
    learned:
      'Animation loops in the browser and why plain JavaScript is often the right tool for small creative-coding projects.',
    featured: false,
    year: '2023',
  },
]

export const featuredProjects = projects.filter((p) => p.featured)
export const moreBuilds = projects.filter((p) => !p.featured)
