# Grain: how a 3D disc gallery works

Our own written analysis, made while studying the A24 disc pages at a24.raviklaassens.com
(2026-11-30) and while building `replica/`. It describes the techniques in our words and records
the numbers we tuned against. It contains no code from the reference; the captured reference files
are kept outside this repository. Grain uses its own discs and an invented catalog.

## Overall approach

One animation loop moves a small pool of 3D discs towards targets computed from a fractional
"current film" index. Dragging, the mouse wheel and the keyboard change that index; a spring snaps
it to a whole film when input stops. A tweening library handles only discrete moments (snaps,
flips, text reveals), not the continuous motion. Smooth scrolling, scroll-linked parallax and a
film-grain overlay sit around the gallery.

## The disc shelf

- **Rendering**: WebGL with a transparent background, filmic tone mapping (exposure about 0.86) and
  a pixel ratio capped at 2 (1.5 on phones). The scene has light fog, a 40° perspective camera at a
  distance of about 4.4 units, and the whole shelf group turned about 30° on two axes.
- **Lighting**: a weak ambient light, a warm key light, a soft fill, a rim light from behind and a
  long rectangular area light above that draws a highlight stripe across the discs. A painted
  gradient with a few bright strips, prefiltered into an environment map, gives the metal its
  reflections.
- **Disc build**: a ring for each face with a centre hole, a thin turned edge, a clear hub, and an
  invisible flat circle used for pointer picking. Physically based materials: a dark metallic back
  with clearcoat, a bright metal edge, a translucent hub and a printed front face.
- **Layout**: discs sit on an arc. For each disc's distance from the current index, the angle grows
  by about 0.35 rad per step, which sets its sideways and depth position; inactive discs shrink a
  little and follow their targets more loosely than the active disc.
- **Feel**: inertia with strong per-frame damping; a snap spring (frequency about 9.5, damping 12);
  a slow hover tilt; a press-and-wipe push that decays exponentially; a wheel envelope of about
  550 ms with a step threshold; a 5 px drag threshold and a flick threshold for fast swipes.
- **Efficiency**: the loop pauses when the gallery is off-screen or the tab is hidden, and steps the
  resolution down in tiers when the average frame time stays above about 26 ms.

## Text and page motion

- Titles and credits are split into lines; each line slides up from below a mask with small
  staggers (about 0.05 s per line). On a film change the reveal plays backwards quickly and then
  forwards with the new text.
- General reveals wait for fonts (up to 3 s) and for the element to be visible.
- Hover labels hold two stacked copies of the text; on hover the second copy wipes in from below
  while the first wipes out, with slight scale and offset changes.
- Smooth scrolling is driven from the animation ticker (lerp about 0.165, wheel multiplier 1.25),
  and parallax moves images between +20% and −20% of their height across the viewport.
- Page changes fade the old view out over about 0.4 s and the new one in.
- A trailer lightbox opens in strips, scales the stage from 0.94 to 1, and closes with a cell
  dissolve.

## Grain

The reference grain is a noise tile larger than the screen that jumps between a few offsets in a
stepped CSS animation (about 0.6 s per cycle). Our rebuild generates its own tile, blends it so
blacks stay black, steps it faster so it reads as grain rather than jitter, and lets the visitor
turn it off with `G`.

## What our rebuild changes

Our own procedurally painted discs (surface studies, label layouts and toned-print palettes painted
in a Worker), an invented catalog of twelve films, a monochrome identity, accessibility fixes
(real buttons and links, focus handling, a live region, full reduced-motion support) and several
correctness fixes. See `ENHANCEMENTS.md`.

## Run

```sh
python3 -m http.server --directory replica
```

Then open the printed URL in a browser with WebGL.
