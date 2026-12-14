'use client'

import ScrollMotionScene, { nativeMotionSettings } from './ScrollMotionScene'

const beats = [
  { position: 0, name: 'Inside the greenhouse', detail: 'How can a grower in Namibia check the water without a trip to the greenhouse?' },
  { position: 40 / 144, name: 'Testing the water', detail: 'As water returns from the growing beds, sensors in the reservoir measure its pH and temperature.' },
  { position: 76 / 144, name: 'From sensor to server', detail: 'An ESP32 sends those readings to the API I built with a teammate.' },
  { position: 110 / 144, name: 'One reading, two screens', detail: 'Growers can see the same readings on the web dashboard and in the Android app.' },
]

// Follow the probe, then the controller, when the sides of the shot are cropped.
const settings = nativeMotionSettings('/work/smart-hydro', 'greenhouse-2', beats, [
  [0, 69], [38, 39], [69, 23], [79, 26], [107, 89], [134, 53], [144, 53],
])

export default function SmartHydroLoop({ priority }: { priority?: boolean }) {
  return (
    <ScrollMotionScene
      priority={priority}
      project="Smart Hydro"
      staticCaption="Smart Hydro lets growers check the pH and temperature of their reservoir from a web dashboard or Android phone."
      beats={beats}
      settings={settings}
    />
  )
}
