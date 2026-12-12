import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'

const hanken = localFont({
  src: '../public/fonts/hanken-grotesk-latin.woff2',
  variable: '--font-hanken',
  display: 'swap',
  weight: '100 900',
})

const title = 'Reshaan Govender, Developer & Builder'
const description =
  'Software projects by Reshaan Govender in Gqeberha, South Africa. Explore SmartHydro, the Smart-X satellite dashboard, Odyssey and Tradesman.'

export const metadata: Metadata = {
  metadataBase: new URL('https://reshaan.com'),
  title,
  description,
  keywords: ['Reshaan Govender', 'developer', 'builder', 'portfolio', 'Next.js', 'AI', 'South Africa', 'Gqeberha', 'SmartHydro', 'Smart-X', 'Odyssey', 'Tradesman'],
  authors: [{ name: 'Reshaan Govender' }],
  creator: 'Reshaan Govender',
  openGraph: {
    type: 'website',
    locale: 'en_ZA',
    url: 'https://reshaan.com',
    title,
    description,
    siteName: 'Reshaan Govender',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
  robots: { index: true, follow: true },
}

const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(t===null&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={hanken.variable}>
        {children}
      </body>
    </html>
  )
}
