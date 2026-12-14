'use client'

import ScrollMotionScene, { nativeMotionSettings } from './ScrollMotionScene'

const beats = [
  { position: 0, name: 'The island crossing', detail: 'You’re on the last ferry to the island. Your tickets and the group’s itinerary are in Odyssey.' },
  { position: 38 / 144, name: 'No signal on board', detail: 'You can still open your boarding pass and check the plan. I used Room to store both on the phone.' },
  { position: 74 / 144, name: 'Dinner moves to eight', detail: 'The ferry is running late. You change dinner from 7 to 8 and Odyssey saves the edit offline.' },
  { position: 109 / 144, name: 'Back in sync', detail: 'As reception returns in the harbour, Odyssey syncs the new dinner time with the rest of the group.' },
]

// Keep the stern in view during the turn, then open the frame toward the lighthouse.
const settings = nativeMotionSettings('/work/odyssey', 'harbour-1', beats, [
  [0, 52], [38, 65], [74, 79], [109, 72], [144, 43],
])

export default function OdysseyApproach({ priority }: { priority?: boolean }) {
  return (
    <ScrollMotionScene
      priority={priority}
      project="Odyssey"
      staticCaption="Odyssey keeps boarding passes and trip plans on your phone and syncs offline edits with the group when reception returns."
      beats={beats}
      settings={settings}
    />
  )
}
