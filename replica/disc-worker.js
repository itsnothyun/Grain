// Paints the disc faces off the main thread. Each face comes back twice: an
// ImageBitmap for the WebGL texture (pre-flipped, so no re-encode is needed)
// and a small encoded thumbnail for the catalog card.
import { CATALOG, paintDisc, discOutputs } from './discs.js';

self.onmessage = async ({ data: { size, thumb } }) => {
  for (let i = 0; i < CATALOG.length; i++) {
    const canvas = new OffscreenCanvas(size, size);
    paintDisc(canvas.getContext('2d', { willReadFrequently: true }), CATALOG[i], size);
    const { bitmap, blob } = await discOutputs(canvas, thumb);
    self.postMessage({ i, bitmap, blob }, [bitmap]);
  }
};
