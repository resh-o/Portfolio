import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Reshaan Govender · Developer and builder in Gqeberha'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OG() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#292724', color: '#f4f1eb', padding: 60 }}>
      <div style={{ display: 'flex', fontSize: 26, color: '#e1ad90' }}>Developer &amp; builder</div>
      <div style={{ display: 'flex', flexDirection: 'column', fontSize: 140, letterSpacing: -8, lineHeight: 0.94 }}><span>Reshaan</span><div style={{ display: 'flex' }}>Govender<span style={{ color: '#e1ad90' }}>.</span></div></div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 25 }}><span>Gqeberha, South Africa</span><span>reshaan.com</span></div>
    </div>, size)
}
