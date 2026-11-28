# Omnify animation investigation

Source: https://github.com/ra-rafayahmed/omnify
Inspected commit: a40fc92a4a299aae124f6a96af9cb3bf7a05566f (OMNIFY VERSION 1).
Date: 2026-11-25.

## Observed pipeline

- `media/mascots/raw/` contains existing artwork, including Four Arms and Heatblast.
- `tools/bakeSprites.js` locates frame boundaries from opacity profiles and transparent gaps. It merges nearby content runs or splits touching runs at low-opacity seams. Despite its header mentioning dynamic programming, the implementation uses these merge/split heuristics.
- When neighboring frames touch, connected-component analysis keeps the central creature and nearby pieces.
- The baker calculates a feet center using the bottom 35% of content (at least 30 pixels), chooses one common scale across the sheet, and plants every frame at a shared baseline with a 12px gutter.
- Output is a transparent 1080x720 sheet: six columns, four rows, 24 cells of 180x180.
- `src/data/matrix.ts` declares 24 frames at 120ms per frame: a 2.88-second loop.
- `src/ui/spriteRuntime.ts` displays a fixed-size background viewport and moves backgroundPosition across the grid using setInterval. It displays existing poses; it does not synthesize movement.
- Visual inspection of Four Arms shows idle poses, an attack/punch sequence, then return to idle. Whole-body poses include coordinated torso and limb changes.

## Unknowns

No animation-generation model, prompts, animation editor source, skeletal rig, or pose-generation program was found in the inspected source tree. The artwork's original creation process cannot be established from this repository. Rough raw frame placement alone does not establish AI generation.

## Difference from our implementation

The portfolio's original Four Arms pixel selection uses frames 18 through 23 at 150ms: only the final six poses, rather than the full action sequence.
The current cartoon Four Arms uses cut-out arm rotations from one pose, causing disconnected shapes. This is a different technique from Omnify.
Our general canvas renderer trims and centers individual frames. Omnify instead preserves a common cell origin and feet baseline, which avoids recentering a character when an arm extends.

## Application to the cartoon design

Keep the approved classic character design and fixed card layout. Produce 12–24 complete, consistent poses: guard, anticipation, upper-arm strike, lower-arm follow-through, recovery, pause. Include the torso and shoulders in each redraw, with a stable feet position, scale, face, costume, and camera. Pack those frames into equal-size cells and play them with explicit holds. For larger cartoon artwork, retain higher-resolution cells instead of shrinking to 180px. Review a contact sheet and one animated loop before replacing the website's artwork.

The method is reusable; it cannot infer missing cartoon poses from the existing still image. No website changes were made during this investigation.

## Code reuse

Omnify declares its own code GPL-3.0-or-later. This investigation copied no implementation code into the portfolio. A separately written fixed-cell player can follow the general sprite-sheet technique without importing the repository implementation.
