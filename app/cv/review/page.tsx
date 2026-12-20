import Decision from './Decision'

export const metadata = {
  title: 'Review CV request',
  robots: { index: false, follow: false },
  referrer: 'no-referrer' as const,
}

export default function ReviewPage() {
  return <main className="cv-review">
    <section className="cv-box"><div className="cv-inner">
      <div className="cv-kicker">Reshaan Govender</div>
      <h1>CV request</h1>
      <Decision/>
    </div></section>
  </main>
}
