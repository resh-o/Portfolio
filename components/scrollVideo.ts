// A segment starts at an IDR frame. The nine little-endian offsets written by
// pack_video.py delimit up to eight Annex B packets, already in display order.
const groupSize = 8
const headerSize = (groupSize + 1) * 4

type Group = {
  controller: AbortController
  frames: Map<number, VideoFrame>
  decoder?: VideoDecoder
}

export function scrollVideo(root: string, revision: string, count: number, onChange: () => void) {
  if (typeof VideoDecoder === 'undefined' || typeof EncodedVideoChunk === 'undefined') return
  const groups = new Map<number, Group>()
  let failed = false

  function discard(index: number, group: Group) {
    groups.delete(index)
    group.controller.abort()
    if (group.decoder && group.decoder.state !== 'closed') group.decoder.close()
    for (const frame of group.frames.values()) frame.close()
    group.frames.clear()
  }

  function clear() {
    for (const [index, group] of groups) discard(index, group)
  }

  async function read(index: number) {
    if (index < 0 || index * groupSize >= count || groups.has(index) || failed) return
    const group: Group = { controller: new AbortController(), frames: new Map() }
    groups.set(index, group)
    const { signal } = group.controller
    const fail = () => {
      if (signal.aborted) return
      failed = true
      clear()
      onChange()
    }
    try {
      const response = await fetch(`${root}/clip-${index}.bin?v=${revision}`, { signal })
      if (!response.ok) return fail()
      const bytes = await response.arrayBuffer()
      if (signal.aborted) return
      const offsets = new DataView(bytes, 0, headerSize)
      const decoder = new VideoDecoder({
        output(frame) {
          if (signal.aborted) return frame.close()
          const position = Math.round(frame.timestamp * 30 / 1e6)
          group.frames.set(position, frame)
          onChange()
        },
        error: fail,
      })
      group.decoder = decoder
      decoder.configure({ codec: 'avc1.640032', optimizeForLatency: true })
      const size = Math.min(groupSize, count - index * groupSize)
      for (let n = 0; n < size; n++) {
        const offset = offsets.getUint32(n * 4, true)
        const length = offsets.getUint32((n + 1) * 4, true) - offset
        decoder.decode(new EncodedVideoChunk({
          type: n === 0 ? 'key' : 'delta',
          timestamp: Math.round((index * groupSize + n) * 1e6 / 30),
          data: new Uint8Array(bytes, headerSize + offset, length),
        }))
      }
      await decoder.flush()
      if (!signal.aborted && group.frames.size !== size) fail()
    } catch {
      fail()
    } finally {
      if (group.decoder && group.decoder.state !== 'closed') group.decoder.close()
    }
  }

  return {
    clear,
    prepare(frame: number, target: number, direction: number) {
      if (failed) return false
      const current = Math.floor(frame / groupSize)
      const next = Math.floor(target / groupSize)
      // Keep one group either side for quick reversals. During a large jump
      // give priority to the destination instead of queuing every crossed frame.
      const needed = [current, next === current ? current - direction : next, current + direction]
      for (const [index, group] of groups) {
        if (!needed.includes(index)) discard(index, group)
      }
      for (const index of needed) void read(index)
      return true
    },
    get(frame: number) {
      return groups.get(Math.floor(frame / groupSize))?.frames.get(frame)
    },
  }
}
