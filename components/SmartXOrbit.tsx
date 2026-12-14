'use client'

import ScrollMotionScene, { nativeMotionSettings } from './ScrollMotionScene'

const beats = [
  { position: 0, name: 'Where is the satellite?', detail: 'Smart-X plots live positions from N2YO so an operator can follow a satellite around Earth.' },
  { position: 37 / 144, name: 'Out of Earth’s shadow', detail: 'As the panels catch sunlight, operators can check simulated battery and temperature readings.' },
  { position: 75 / 144, name: 'Streaming telemetry', detail: 'I built the API and React dashboard. SignalR keeps the readings up to date as the satellite moves.' },
  { position: 110 / 144, name: 'Back to the ground', detail: 'Operators can track commands in the feed and trace routes to ground stations on the network map.' },
]

// Keep the sunrise in view, then follow the dish through the close pass.
const settings = nativeMotionSettings('/work/smart-x', 'sunrise-1', beats, [
  [0, 62], [28, 81], [57, 58], [89, 56], [117, 66], [144, 68],
])

export default function SmartXOrbit({ priority }: { priority?: boolean }) {
  return (
    <ScrollMotionScene
      priority={priority}
      project="Smart-X"
      staticCaption="Smart-X plots live satellite positions alongside simulated battery and temperature readings."
      beats={beats}
      settings={settings}
    />
  )
}
