// Renders the pictures for the sample listings (public/images/dev) from 3D
// scenes built from each listing's own details. They are synthetic: no real
// property is shown as for sale.
//   node scripts/render-listings.mjs            all listings
//   node scripts/render-listings.mjs hm-102     one listing
//   PREVIEW=1 node scripts/render-listings.mjs  small and quick
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { isMainThread, parentPort, Worker } from 'node:worker_threads';
import { devListings } from '../src/data/dev/listings.ts';
import { encodeJpeg } from './render/jpeg.mjs';
import { makeScene } from './render/scene.mjs';
import { render } from './render/tracer.mjs';

const preview = !!process.env.PREVIEW;
const [WIDTH, HEIGHT, SAMPLES] = preview ? [480, 360, 16] : [960, 720, 49];
const BAND = 8;

if (!isMainThread) {
  let key = '';
  let scene;
  parentPort.on('message', ({ id, view, y0 }) => {
    const index = devListings.findIndex((l) => l.id === id);
    if (key !== `${id}-${view}`) {
      key = `${id}-${view}`;
      scene = makeScene(devListings[index], view, index);
    }
    const pixels = render(scene, WIDTH, HEIGHT, y0, Math.min(HEIGHT, y0 + BAND), SAMPLES, index * 31 + view);
    parentPort.postMessage({ y0, pixels }, [pixels.buffer]);
  });
} else {
  const out = fileURLToPath(new URL('../public/images/dev/', import.meta.url));
  mkdirSync(out, { recursive: true });
  const only = process.argv.slice(2);
  const workers = Array.from({ length: Math.max(1, availableParallelism() - 4) }, () => new Worker(new URL(import.meta.url)));
  for (const listing of devListings.filter((l) => !only.length || only.includes(l.id))) {
    for (const view of listing.photos.map((_, i) => i + 1)) {
      const started = Date.now();
      const image = new Uint8Array(WIDTH * HEIGHT * 3);
      const bands = Array.from({ length: Math.ceil(HEIGHT / BAND) }, (_, i) => i * BAND);
      let remaining = bands.length;
      await new Promise((resolve, reject) => {
        const next = (worker) => {
          const y0 = bands.shift();
          if (y0 === undefined) return;
          worker.once('message', ({ y0, pixels }) => {
            image.set(pixels, y0 * WIDTH * 3);
            if (--remaining === 0) resolve();
            else next(worker);
          });
          worker.postMessage({ id: listing.id, view, y0 });
        };
        workers.forEach((w) => w.once('error', reject));
        workers.forEach(next);
      });
      workers.forEach((w) => w.removeAllListeners('error'));
      writeFileSync(`${out}${listing.id}-${view}.jpg`, encodeJpeg(image, WIDTH, HEIGHT));
      console.log(`${listing.id}-${view}.jpg ${((Date.now() - started) / 1000).toFixed(1)}s`);
    }
  }
  await Promise.all(workers.map((w) => w.terminate()));
}
