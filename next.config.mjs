/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // The local preview inbox can contain the original CV and private links.
    outputFileTracingExcludes: { '/api/cv': ['./out/cv-outbox/**/*'] },
  },
  async headers() {
    return [{
      source: '/cv/review',
      headers: [
        { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'X-Frame-Options', value: 'DENY' },
      ],
    }]
  },
}

export default nextConfig
