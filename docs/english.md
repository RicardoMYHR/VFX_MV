# Three Years? Three Lines!!

[中文](../README.md) · [Gallery](gallery.md) · [Eight UE inserts](shots.md) · [Source](../src/)

A VFX artist spends three years learning to direct every spark. His AI rival raises three fingers. By the end, he knows exactly where to set the lifetime of a particle, and keeps searching for his own.

![The pen meets the pointing finger](../gallery/duel.jpg)

This is a production study of a **4:31.60 hand-drawn lyric video** spanning 186 shots and 16,296 frames at 1080p60. Canvas 2D and WebGL 2 handle characters, ink and type. Blender supplies camera movement. Unreal material graphs and Niagara captures become part of the drawing.

## Inspect the transition

![A material wire becomes a burst of sparks](../gallery/weave.webp)

The final wire of shot 127 and the first sparks of shot 128 share a screen coordinate, (1009, 519). [Download the repository](https://github.com/RicardoMYHR/VFX_MV/archive/refs/heads/main.zip), unzip it, and open `demo/index.html` offline. Toggle the eight layers, isolate the streaks and slide the divider to compare the layer stack with the graded frame. The shot index below uses one step per cut.

## Run the checks

From the repository root, run `node tests/check.cjs` with Node.js 18 or later. No npm dependencies. The test checks the edit boundaries, all eight inserts, the two sets of plates and the trajectory of nine sparks near the character’s hand.

Rebuild all six Blender scenes from source with Blender 5.3.1. These commands write native files beside the scene scripts. Save edits under different names before rebuilding.

```sh
blender -b --factory-startup --python-exit-code 1 -P src/三维分段/blender_run.py -- 1 2 3 4 5 6
blender -b --factory-startup --python-exit-code 1 -P src/三维分段/check_blends.py
```

The production renderers are provided for study. The full film, recording, full-resolution artwork, UE project, machine-specific tools and render caches are omitted. The public sample covers the layer viewer, timing and particle tests, and procedural Blender scenes. No redistribution rights are granted for the artwork or music.
