<p align="center">
  <img src="docs/brand/header.png" width="640" alt="Grain: icon and dot-matrix name">
</p>

<p align="center">A monochrome, film-grain gallery of 3D discs for twelve films that don't exist.</p>

<p align="center">
  <img src="notes/enhance/discs-after-hero.jpg" width="820" alt="Grain: the 'Low Tide Hours' disc in the 3D shelf beside its credits, under a film-grain overlay">
</p>

## What it is

Grain is a study of 3D disc gallery animation, rebuilt as our own page in `replica/`. It began from
a study of the A24 disc pages at a24.raviklaassens.com; the rebuild now uses its own discs,
catalog and identity.

- **A WebGL disc shelf** (three.js): drag, wheel, arrow keys or click a side disc to change film.
  The shelf has inertia, a snap spring, hover push and press physics, and an idle sway.
- **Procedural discs**: every disc face is painted at runtime in a Worker (`disc-worker.js`,
  OffscreenCanvas) from a surface study, a label layout, a seed and a toned-print palette
  (cyanotype, sepia, selenium and others). Discs show in luminance until focused.
- **An invented catalog** of twelve films (`discs.js`): titles, people, quotes and outlets are all
  made up; no real films or names are used.
- **Film grain** from a generated tile; press `G` to toggle it (the choice is remembered).
- Reveal and scroll animation with GSAP, smooth scroll with Lenis, a trailer lightbox, an index
  dropdown, and a catalog grid.
- Accessible controls, a live region that announces the film, focus handling in the lightbox, and a
  full `prefers-reduced-motion` path.

<p align="center">
  <img src="notes/enhance/discs-after-catalog.jpg" width="400" alt="Grain catalog grid">
  &nbsp;
  <img src="notes/enhance/discs-after-index.jpg" width="400" alt="Grain index dropdown">
</p>

## Run it

No build step. Serve the folder and open the printed URL in a browser with WebGL:

```sh
python3 -m http.server --directory replica
```

Keys: `←` / `→` change film, `Home` / `End` jump to the first or last film when the gallery has
focus, `G` toggles the grain.

## Structure

| Path | What it holds |
|---|---|
| `replica/index.html`, `styles.css`, `app.js` | The page, styles, and the gallery, animation and interaction code (ES module) |
| `replica/discs.js`, `disc-worker.js` | The invented catalog and the procedural disc painter (Worker with a main-thread fallback) |
| `replica/assets/vendor/` | three.js r178 (the official `three.module.min.js` and `three.core.min.js` from the npm package), GSAP 3.13 with CustomEase, ScrollTrigger and SplitText, and Lenis, all vendored |
| `replica/assets/noise.svg` | Fallback grain tile (the page normally generates its own) |
| `replica/icons/` | Favicon and touch icons generated from `docs/brand/icon.svg` |
| `ENHANCEMENTS.md` | Current state, ranked improvements, researched libraries, what was built and owner decisions |
| `notes/AUDIT.md` | Our written analysis of how a 3D disc gallery works, with the parameters we matched |
| `notes/enhance/` | Screenshots of the current version |
| `docs/brand/` | Icon masters (`symbol.svg`, `icon.svg`, `icon-full-bleed.svg`), `icon.png` (1024), `header.png`, `concepts.png` (the three concepts and why one was chosen) and `explorations/` (earlier image-model sketches) |

## Credits and licences

- **Licence**: our code is MIT licensed (see [LICENSE](LICENSE)).
- **Vendored libraries** (`replica/assets/vendor/`, licence texts beside them):
  [three.js](https://github.com/mrdoob/three.js) r178 (MIT),
  [Lenis](https://github.com/darkroomengineering/lenis) (MIT), and
  [GSAP](https://gsap.com) 3.13 with CustomEase, ScrollTrigger and SplitText, which is free to use
  under the GreenSock Standard License. GSAP is not open source and is not covered by our MIT
  licence.
- **Inspiration**: the A24 disc pages at a24.raviklaassens.com. Grain is an independent rebuild with
  its own discs, catalog and identity; this repository contains none of that site's code, artwork,
  film data or branding. The captured material we studied is not ours to redistribute and is kept
  out of the repository.
- The icon is our own dot-matrix drawing, built as SVG following the [logo-design skill](https://github.com/kaankiziltug/logo-design-skill) (MIT); see `docs/brand/`.
