"""Configure Blender's Cycles pass for the native 1080p web sequence.

Open Odyssey.blend in background mode before running this script. Use
ODYSSEY_METAL=1 to opt into Metal on an Apple Silicon machine.
"""
import os

import bpy

scene = bpy.context.scene
scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.cycles.samples = 8
scene.cycles.use_denoising = True
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_min_samples = 3
scene.cycles.adaptive_threshold = .12
scene.render.use_persistent_data = True


if os.environ.get('ODYSSEY_METAL') == '1':
    preferences = bpy.context.preferences.addons['cycles'].preferences
    preferences.compute_device_type = 'METAL'
    preferences.refresh_devices()
    devices = [device for device in preferences.devices if device.type == 'METAL']
    if not devices:
        raise RuntimeError('No Metal device found. Run without ODYSSEY_METAL=1 for a CPU render.')
    for device in preferences.devices:
        device.use = device.type == 'METAL'
    scene.cycles.device = 'GPU'
else:
    scene.cycles.device = 'CPU'
