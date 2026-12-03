# Grain: enhancements

> **Note (2026-12-03, before publishing):** the captured reference code, the beautified copies of it and the screenshots that showed the reference site were moved out of this repository, and the history was rewritten. Paths to them and commit hashes quoted below may no longer resolve.

Written 2026-12-03. Line references marked `911e71d:` point at the code before this pass (`git show 911e71d:replica/app.js`). Unmarked references point at the current tree.

## 1. Current state

### What exists

- `replica/`: our rebuild. It is a static page with no build step: `index.html`, `styles.css`, `app.js` (an ES module of about 900 lines) and vendored libraries under `assets/vendor/`.
- `source/`: the captured reference bundle, kept for study only. `notes/AUDIT.md` records how the reference works and lists every parameter we took from it.
- `notes/`: the audit, a beautified copy of the reference's `main.js`, earlier screenshots, and `notes/enhance/` (before and after screenshots from this pass).

### Stack

| Piece | Version | Licence | Use |
| --- | --- | --- | --- |
| three.js | r178, vendored | MIT | WebGL disc gallery: MeshPhysicalMaterial, PMREM environment, RectAreaLight |
| GSAP + CustomEase, SplitText, ScrollTrigger | 3.13, vendored | GSAP Standard "no charge" licence (not OSI) | All tweens, line reveals, scroll reveals and parallax |
| Lenis | vendored | MIT | Smooth scroll, driven from the GSAP ticker |
| Python `http.server` | n/a | n/a | Local serving only |

### What already worked before this pass

- The disc shelf: float-index layout, inertia, a snap spring, wheel, drag and arrow keys, hover push/press physics, spawn-in, and the idle sway (`911e71d:replica/app.js:369-455`).
- The reveal timeline with reverse-then-replay on film change, and the SplitText revert-order fix recorded in the audit.
- The preloader, the Barba-style wipe, the lightbox open, the nav dot, the index dropdown, the catalog parallax and the theme swap.

### What was rough or broken (found while reading the code and confirmed in the browser)

1. **Catalog cards stuck at opacity 0.** The hover handler used `gsap.to(card, {..., overwrite: true})` (`911e71d:app.js:138`). When a card passed under the cursor during scrolling, that tween killed the card's scroll-reveal `from` tween (`:590`) and left it invisible. Screenshot `notes/enhance/before-catalog.jpg` shows two empty slots. A probe confirmed the inline style ended at `opacity: 0`.
2. **The lightbox close animation was never seen.** CSS made the layer visible only for `opening` and `active`, but close sets `closing` (`911e71d:app.js:666`, `styles.css:250`), so the 0.85 s dissolve ran on a hidden element.
3. **Home and End hijacked the page.** A global `keydown` listener (`911e71d:app.js:362-367`) changed the film on Home/End and did not prevent the default, so End both jumped to the last film and scrolled the page to the bottom.
4. **The index label lost its hover after the first swap.** GSAP writes inline `translate: none; scale: none` when it parses CSS individual transforms. That overrode the hover-swap rules on the new label span (`:84`).
5. **The info panel centring fought GSAP.** The panel was centred with `transform: translateY(-50%)`, and the reveal tween owns `transform` on the same element (`:514`).
6. **Accessibility gaps.** Index rows and catalog cards were `div`s with no action. The dropdown had no `aria-expanded`, and its hidden rows stayed tabbable. The lightbox had no dialog role, no focus move or return, and no scroll lock. Nothing announced the film change. Focus styles were the browser defaults. `prefers-reduced-motion` was read once (`:41`) and never covered the lightbox, the dropdown or Lenis.
7. **Performance.** The render loop drew every frame even when the gallery was scrolled away. It looked up `[data-disc-progress]` and wrote `style.width` every frame (`:451`). The adaptive resolution tiers listed in the audit were missing, and the pixel ratio was fixed at boot.
8. **Identity.** The page read as an A24 copy: the A24 wordmark and preloader glyph, brand red (`--brand: #891a20` for the stars, text selection and the trailer gradient), the warm key light, the blue rim light, and full iridescence on the disc backs.
9. **Grain.** The single SVG tile used `mix-blend-mode: screen` at 0.16 opacity. That raised the blacks to grey and barely showed on the light catalog. The tile stepped at about 8 fps (5 steps in 0.6 s), which reads as jitter rather than grain. The inset of `-1em` was also smaller than some offsets, so a bare edge could show.
10. **Disc clicks.** Clicking a side disc only snapped back to the current disc (`:353-357`). Touch devices never raycast, because picking happened only on `pointermove`.

## 2. Ranked improvements

The ranking weighs value against effort. Status: **built** means it is in commit `61c5d71` and verified in Chromium.

| # | Improvement | Kind | Evidence | Status |
| --- | --- | --- | --- | --- |
| 1 | Fix catalog cards stuck invisible: the reveal runs on the `<li>` and the hover on the button | correctness | rough #1 | **built** |
| 2 | Monochrome identity: Grain wordmark, neutral light rig, no brand red, monospace labels | polish | rough #8 | **built** |
| 3 | Colour only on the focused disc: a saturation uniform injected into the front material through `onBeforeCompile`, eased per film | polish / identity | rough #8 | **built** |
| 4 | Bipolar generated grain at about 24 fps, plus a G-key and nav toggle remembered per viewer, static under reduced motion | polish / a11y | rough #9 | **built** |
| 5 | Scope the keys: arrows act while the gallery is on screen; Home, End, Enter and Space act only while the gallery has focus; G toggles grain; Escape closes the index | correctness / a11y | rough #3 | **built** |
| 6 | Lightbox as a modal dialog: focus moves in and returns, Tab is trapped, Lenis stops while open; the close dissolve is now visible | a11y / correctness | rough #2, #6 | **built** |
| 7 | Index rows and catalog cards become buttons that jump to their film; tapping a side disc brings it forward (picking on pointerdown, so touch works) | feature | rough #6, #10 | **built** |
| 8 | Live region for the film change, focusable gallery, skip link, `aria-expanded` and `inert` on the index, visible monochrome focus rings, prev/next disabled at the ends, an `01 / 12` counter | a11y | rough #6 | **built** |
| 9 | Live reduced motion: Lenis `smoothWheel`, the lightbox (two 0.3 s fades), the dropdown and the label swap | a11y | rough #6 | **built** |
| 10 | Idle the render loop offscreen; adaptive resolution tiers `[1, .85, .7, .55]`; progress bar as a `scaleX` transition | performance | rough #7 | **built** |
| 11 | Clear GSAP's inline props after the label swap; flex-centre the info panel; left scrim for legibility | correctness / polish | rough #4, #5 | **built** |
| 12 | Replace the A24 artwork and film data with our own monochrome disc art (generated in a canvas or worker, or commissioned) | identity / legal | the artwork is A24's | **built** (§6): procedural discs + invented catalog |
| 13 | Procedural normal and roughness maps in a Worker (grain, print, scratches), as the audit describes, so the disc surface itself carries the film texture | polish | AUDIT §1 "Blob Worker" | partly: the Worker now paints grain into the albedo (§6); normal/roughness maps still open |
| 14 | A grain pass in WebGL: a full-screen post-process with luminance-weighted grain (stronger in the midtones, after Newson et al.), replacing the DOM overlay over the canvas | polish / perf | rough #9 | open |
| 15 | A self-hosted typeface (Geist or Inter with JetBrains Mono, all OFL) for consistent rendering across systems; at the moment it is the system Helvetica and SF Mono | typography | `styles.css` `--font-*` | open (needs a font choice) |
| 16 | Re-split the catalog heading on resize (SplitText lines are measured once) | correctness | `app.js` catalog heading | open |
| 17 | Visual regression: a Playwright script under `tools/` that serves the replica and captures hero, index, catalog and reduced-motion views | dev-experience | this pass used an ad-hoc script | open |
| 18 | Mobile layout: the info panel sits on top of the disc at 390 px; consider a stacked layout with the disc below the copy | polish | `notes/enhance/after-mobile.jpg` | open |
| 19 | Remove `source/` from the shipped tree, or keep it out of anything we publish (it is captured third-party code) | legal | README | open: **owner decision** |

## 3. Research: libraries and references

The stars, licences and last-push dates were checked with the GitHub API on 2026-12-03.

| Project | Stars | Licence | Last push | What it would give us |
| --- | --- | --- | --- | --- |
| [mrdoob/three.js](https://github.com/mrdoob/three.js) | 120k | MIT | 2026-12 | Already used. Its examples' `FilmPass`, `EffectComposer` and `OutputPass` are the reference path for #14. |
| [pmndrs/postprocessing](https://github.com/pmndrs/postprocessing) | 3.0k | Zlib | 2026-11 | A merged-pass post stack with `NoiseEffect` and blend modes. It is cheaper than chaining the three.js example passes, and is the best fit for #14 if we add a build step or vendor the ESM build. |
| [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis) | 17.6k | MIT | 2026-12 | Already used. `smoothWheel` can be toggled at runtime, which the live reduced-motion switch relies on. |
| [greensock/GSAP](https://github.com/greensock/GSAP) | 31.7k | GSAP Standard licence (free, not OSI; GitHub shows no SPDX) | 2026-11 | Already used. It is free for this use, but it is the one dependency that is not MIT, Apache or BSD. **Owner decision** if we ever redistribute the code as open source. |
| [motiondivision/motion](https://github.com/motiondivision/motion) | 36k | MIT | 2026-12 | An MIT alternative to GSAP if the licence matters. A port would cost a lot: SplitText and ScrollTrigger have no direct equivalent. |
| [shshaw/Splitting](https://github.com/shshaw/Splitting) | 1.8k | MIT | 2024-06 | An MIT line and word splitter: a partial SplitText replacement for the same reason. |
| [barbajs/barba](https://github.com/barbajs/barba) | 13k | MIT | 2024-12 | What the reference uses for real page transitions, if Grain grows past one page. The View Transitions API is the dependency-free alternative. |
| [ashima/webgl-noise](https://github.com/ashima/webgl-noise), [stegu/webgl-noise](https://github.com/stegu/webgl-noise) | 3.0k, 0.6k | MIT | 2024-11, 2025-04 | GLSL simplex and cellular noise for procedural disc surfaces (#13) and shader grain (#14). |
| [mattdesl/glsl-film-grain](https://github.com/mattdesl/glsl-film-grain) | 0.2k | MIT | 2016 (stable, small) | A compact, luminance-aware film grain shader. It is small enough to learn from and write our own (#14). |
| [sarathsaleem/grained](https://github.com/sarathsaleem/grained) | 0.3k | MIT | 2024-06 | A DOM grain overlay library. We studied the approach and wrote our own generated tile instead: it adds no dependency and the grain is bipolar. |
| [cocopon/tweakpane](https://github.com/cocopon/tweakpane) | 4.8k | MIT | 2026-03 | A dev-only tuning panel for `C` (grain strength, saturation rate, follow constants) without editing code. |
| [mrdoob/stats.js](https://github.com/mrdoob/stats.js) | 9.2k | MIT | 2024-10 | A frame-time readout for tuning the adaptive resolution tiers. |
| [microsoft/playwright](https://github.com/microsoft/playwright) | 102k | Apache-2.0 | 2026-12 | Visual regression for #17. It is already in the local npx cache. |
| [dequelabs/axe-core](https://github.com/dequelabs/axe-core) | 8.0k | MPL-2.0 | 2026-12 | Automated accessibility checks in that Playwright run. MPL is fine for a dev tool we don't ship. |
| [vercel/geist-font](https://github.com/vercel/geist-font), [rsms/inter](https://github.com/rsms/inter), [JetBrains/JetBrainsMono](https://github.com/JetBrains/JetBrainsMono) | 3.8k, 20k, 13k | OFL-1.1 | 2026-11, 2024-11, 2025-01 | Self-hosted fonts for #15. OFL allows bundling. |

Papers and specs (technique only; we write our own code):

- A. Newson, J. Delon, B. Galerne, *A Stochastic Film Grain Model for Resolution-Independent Rendering*, Computer Graphics Forum 2017 (IPOL demo). Grain as a Boolean model of silver crystals. It explains why grain is strongest in the midtones, which is the basis for the luminance weighting in #14.
- AV1 Film Grain Synthesis (AOMedia AV1 spec §7.18.3): an autoregressive grain pattern with a piecewise-linear intensity scaling. It is a cheap, well-specified model for a shader version.

Not used: `stats-gl` (no licence file) and anything without a clear licence. No code was copied from any repo in this pass.

## 4. What this pass built (commit 61c5d71)

Every item was verified in headless Chromium 1255 (Metal ANGLE) at 1440×900 and 390×844, with both motion settings:

- Keys: End without gallery focus scrolls the page and leaves the film alone; with focus it jumps to film 12. Home returns to film 1.
- Pointer and picking: clicking the right-hand side disc moves to film 2. Clicking the tenth index row picks film 10 and closes the index (`aria-expanded` goes `true` then `false`). Clicking the eleventh catalog card scrolls back up and picks film 11.
- Live region: it reads, for example, "<title>, <year>. Film 11 of 12."
- Lightbox: focus lands on CLOSE, Tab stays on it, Escape closes it and focus returns to WATCH TRAILER. The close dissolve is now visible (`notes/enhance/after-trailer-closing.jpg`).
- Grain: G sets `is-grain-off` and stores `grain=off`. The generated tile loads as a `blob:` URL.
- Reduced motion: no preloader, static grain, an instant film swap, and the lightbox opens straight to `active`.
- Catalog: all 12 cards are visible after scrolling under the cursor (the stuck-card bug is gone).
- Console: no errors.

Before and after: `notes/enhance/before-*.jpg` and `after-*.jpg` (hero, film3, index, catalog, trailer, mobile), plus `after-reduced-motion.jpg`.

## 5. Owner decisions

1. **Artwork and film data.** Decided 2026-12-03: replaced with our own procedural discs and an invented catalog (§6). `replica/` holds no A24 artwork, titles, names or branding; `source/` and `notes/` keep the reference as study material only.
2. **GSAP licence.** It is free to use, but it is not open source. Keep it, or plan a port to Motion and Splitting if Grain is ever published as open source.
3. **Colour on the active disc.** Kept, now with a reason: every disc is a toned silver print (cyanotype, sepia, selenium...), shown in luminance until it is focused. For a strictly monochrome look, set `C.activeSaturation = 0` in `replica/app.js`.
4. **Typeface.** Keep the system Helvetica and SF Mono, or self-host Geist or Inter with JetBrains Mono (#15).

## 6. Own discs and catalog (2026-12-03, owner decision #1)

- **Catalog.** `replica/discs.js` exports `CATALOG`: twelve invented films (titles, years, runtimes, directors, cast, outlets, quotes). None of them is a real film, and no real names are used on purpose. `app.js` uses it as `FILMS`; the hero's static fallback text in `index.html` matches entry 1.
- **Disc art.** `paintDisc()` paints each face at runtime, nothing is shipped as an image. Each disc has a surface study (`horizon`, `grooves`, `eclipse`, `scratches`, `blinds`, `sprockets`, `contour`, `moire`, `smoke`, `halftone`, `bokeh`, `leak`), a label layout (`block`, `arc`, `stack`: title, rim credits, a `GRN 00x` catalogue number, year and runtime) and a seed. A pixel pass then adds midtone-weighted grain, a soft rim vignette, the clear hub with its hole, and a three-stop tone.
- **Tone = the colour idea.** Seven tones (`cyanotype`, `sepia`, `selenium`, `platinum`, `verdigris`, `redlight`, `gold`) colour the midtones the way a toned print does. The existing saturation uniform shows them in luminance; only the focused disc shows its tone, and catalog cards show it on hover or focus.
- **Where it runs.** `disc-worker.js` paints in a module Worker on an OffscreenCanvas and returns a pre-flipped `ImageBitmap` (the WebGL texture, no re-encode) plus a 384 px WebP for the catalog card. Without OffscreenCanvas it paints on the main thread, one disc per frame. Fronts sit dark grey until their face arrives. `performance.mark('grain:discs-ready')` fires when all twelve are in. Encoding the full 1024 px face as WebP cost 0.4 to 1.9 s per disc, which is why only the thumbnail is encoded.
- **Removed.** `replica/assets/discs/*.webp` (the twelve A24 faces), the A24 titles, credits and quotes, and the last A24 mention in `styles.css`. The nav link "Television" became "Collection" (it points at the catalog).
- Screenshots: `notes/enhance/discs-before-*.jpg` and `discs-after-*.jpg`.
