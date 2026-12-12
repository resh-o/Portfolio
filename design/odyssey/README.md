# Odyssey night crossing

The proof of concept lives at `/playground/odyssey`. It holds the ferry scene in view for a stretch of normal page scroll. Scrubbing works in either direction, and the chapter releases into the case-study link. The greeting and arrival are also available with reduced motion.

The editable Blender scene is in `out/odyssey/Odyssey.blend`. The `Ferry • animated approach` object carries the vessel, deck lights, and wake. The camera and ferry have four key poses marked on the Blender timeline.

`build_scene.py` generates the entire scene with no external asset dependencies. To recreate the HD browser assets, open the Blender scene in background mode, run `render_hd.py`, and render frames 1 through 73 with a step of six as PNGs named `ferry_0001.png`, `ferry_0007.png`, and so on. From the repo root, run `sh design/odyssey/interpolate_hd_frames.sh <keyframe-directory> <frame-directory>`, then `sh design/odyssey/encode_hd_frames.sh <frame-directory>`. The interpolation script preserves the original Blender renders at all 13 authored frames. The poster uses frame 1.

The canvas draws native 1920 × 1080 frames from a rolling set of four-frame WebP sheets. It can use the original 768 × 432 sequence while a newly requested HD sheet decodes. Use `encode_frames.sh` for the original-resolution export.

This version scrubs Cycles-rendered frames in a browser canvas. It tests the shot and scroll direction before committing to a real-time 3D renderer.
