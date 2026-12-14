import { Braces, Database, Cpu, Smartphone, Terminal, PanelsTopLeft } from 'lucide-react'

export const skillGroups = [
  {
    label: 'Web development',
    icon: PanelsTopLeft,
    skills: ['TypeScript', 'JavaScript', 'React', 'Next.js', 'HTML', 'CSS'],
    project: 'tradesman',
    example: 'Built the quoting workflow in Tradesman',
  },
  {
    label: 'Backend & data',
    icon: Database,
    skills: ['C#', 'ASP.NET Core', 'Node.js', 'SQL', 'PostgreSQL', 'Supabase', 'SignalR'],
    project: 'smart-x',
    example: 'Streamed telemetry to the Smart-X dashboard',
  },
  {
    label: 'Android',
    icon: Smartphone,
    skills: ['Kotlin', 'Java', 'Jetpack Compose', 'Room'],
    project: 'odyssey',
    example: 'Kept tickets available offline in Odyssey',
  },
  {
    label: 'Hardware & IoT',
    icon: Cpu,
    skills: ['ESP32', 'Arduino', 'Embedded prototyping', 'REST APIs'],
    project: 'smart-hydro',
    example: 'Co-built the API behind Smart Hydro',
  },
  {
    label: 'AI & automation',
    icon: Braces,
    skills: ['Python', 'Gemini', 'Anthropic API', 'Groq', 'Applied machine learning'],
    project: 'agora',
    example: 'Built a terminal debate simulator in Agora',
  },
  {
    label: 'Tools & cloud',
    icon: Terminal,
    skills: ['Git', 'Docker', 'Azure', 'AWS', 'Vercel'],
    project: 'tradesman',
    example: 'Deployed Tradesman on Vercel',
  },
]
