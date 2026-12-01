import { artSrc, artStill, loadArtGallery, type ArtItem } from "../lib/art";

// Keep in sync with the art-frame / art-screen decor counts in world.ts.
export const GALLERY_FRAME_COUNT = 5;
export const GALLERY_SCREEN_COUNT = 3;
const CYCLE_MS = 9000;
const PIXEL = 2; // each art pixel is drawn as a 2x2 block for a chunky pixel look
const MAX_CACHED = 48;

type Entry = { item: ArtItem; img: HTMLImageElement | null; ready: boolean };

let started = false;
let stills: Entry[] = [];
let gifs: Entry[] = [];
const cache = new Map<string, HTMLCanvasElement>();

function start(): void {
  if (started) return;
  started = true;
  loadArtGallery()
    .then((data) => {
      const entries = data.items
        .filter((item) => item.kind !== "pdf")
        .map<Entry>((item) => ({ item, img: null, ready: false }));
      stills = entries.filter((entry) => entry.item.kind === "image");
      gifs = entries.filter((entry) => entry.item.kind === "gif");
    })
    .catch(() => {
      started = false; // retry on a later frame
    });
}

function ensureLoaded(entry: Entry): void {
  if (entry.img) return;
  const img = new Image();
  img.decoding = "async";
  img.referrerPolicy = "no-referrer";
  img.onload = () => {
    entry.ready = true;
  };
  img.src = entry.item.kind === "gif" ? artStill(entry.item, 320) : artSrc(entry.item, 320);
  entry.img = img;
}

/**
 * Returns a small, cover-cropped, downscaled canvas for the given slot, or null while
 * artworks are still loading. Drawn with smoothing off it reads as chunky pixel art.
 */
export function getArtCanvas(screen: boolean, ordinal: number, w: number, h: number, now: number): HTMLCanvasElement | null {
  start();
  const pool = screen ? (gifs.length ? gifs : stills) : stills.length ? stills : gifs;
  if (!pool.length) return null;

  const slots = screen ? GALLERY_SCREEN_COUNT : GALLERY_FRAME_COUNT;
  const cycle = Math.floor(now / CYCLE_MS);
  const at = (c: number) => pool[(((ordinal + c * slots) % pool.length) + pool.length) % pool.length];

  // Warm up the next rotation so swaps never flash a placeholder.
  ensureLoaded(at(cycle + 1));

  // Show this rotation's piece once it has loaded; otherwise keep the previous one on the wall.
  const current = at(cycle);
  ensureLoaded(current);
  const entry = current.ready ? current : at(cycle - 1);
  ensureLoaded(entry);
  if (!entry.ready || !entry.img || !entry.img.naturalWidth) return null;

  const key = `${entry.item.id}:${w}x${h}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const cw = Math.max(4, Math.ceil(w / PIXEL));
  const ch = Math.max(4, Math.ceil(h / PIXEL));
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const g = canvas.getContext("2d");
  if (!g) return null;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  const sw = entry.img.naturalWidth;
  const sh = entry.img.naturalHeight;
  const scale = Math.max(cw / sw, ch / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  g.drawImage(entry.img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);

  if (cache.size >= MAX_CACHED) cache.clear();
  cache.set(key, canvas);
  return canvas;
}
