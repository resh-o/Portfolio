export type SceneChapter = {
  id: 'tradesman' | 'smart-hydro' | 'smart-x' | 'odyssey'
  name: string
  theme: string
  meta: string
  headline: string
  summary: string
  stack: readonly string[]
  liveUrl?: string
  liveLabel?: string
}

export const sceneChapters: readonly SceneChapter[] = [
  {
    id: 'tradesman',
    name: 'Tradesman',
    theme: 'cottage-study',
    meta: 'Live product · 2026',
    headline: 'Turn a job description into an itemised quote in under 30 seconds.',
    summary:
      'Built solo for South African tradespeople, pairing plain-language job pricing with local material rates, Paystack billing, and email delivery.',
    stack: ['Next.js', 'Supabase', 'Anthropic API', 'Groq API', 'Paystack', 'Resend'],
    liveUrl: 'https://tradesman.to',
    liveLabel: 'tradesman.to',
  },
  {
    id: 'smart-hydro',
    name: 'Smart Hydro',
    theme: 'hydro-study',
    meta: 'IoT & backend · 2026',
    headline: 'Check greenhouse water conditions from a phone or browser.',
    summary:
      'I mapped how readings would travel from the ESP32 to both apps, designed the web interface mockups and co-built the API and database with a teammate.',
    stack: ['ESP32', 'ASP.NET Core', 'PostgreSQL', 'Android', 'C#'],
  },
  {
    id: 'smart-x',
    name: 'Smart-X',
    theme: 'smart-x-study',
    meta: 'Real-time telemetry · 2026',
    headline: 'Live orbital positions and simulated spacecraft health in one dashboard.',
    summary:
      'I built the telemetry API and React dashboard, batching N2YO position requests within rate limits and streaming health readings over SignalR.',
    stack: ['React', 'SignalR', 'ASP.NET Core', 'Azure SQL', 'N2YO'],
  },
  {
    id: 'odyssey',
    name: 'Odyssey',
    theme: 'odyssey-study',
    meta: 'Offline-first Android · 2026',
    headline: 'Group itineraries, tickets, and shared expenses that keep working offline.',
    summary:
      'I built the local storage and sync layer with Room so boarding passes and itinerary edits stay available without reception and sync on reconnect.',
    stack: ['Kotlin', 'Jetpack Compose', 'Room', 'ASP.NET Core', 'Gemini'],
  },
]

export function chapterAnchor(id: string) {
  return `work-${id}`
}
