import { PALETTE } from "./palette";
import { getArtCanvas } from "./gallery";
import {
  ELEVATOR_X,
  TILE,
  WORLD_H,
  WORLD_W,
  rooms,
  stations,
  type AirlockDoor,
  type DecorItem,
  type ElevatorState,
  type Particle,
  type PlayerState,
  type Room,
  type Station,
  type StationId,
  type WindowDef,
  type World,
} from "./world";

type Glyph = { w: number; rows: number[] };

const GLYPHS: Record<string, Glyph> = {
  A: { w: 3, rows: [0b010, 0b101, 0b111, 0b101, 0b101] },
  B: { w: 3, rows: [0b110, 0b101, 0b110, 0b101, 0b110] },
  C: { w: 3, rows: [0b011, 0b100, 0b100, 0b100, 0b011] },
  D: { w: 3, rows: [0b110, 0b101, 0b101, 0b101, 0b110] },
  E: { w: 3, rows: [0b111, 0b100, 0b110, 0b100, 0b111] },
  F: { w: 3, rows: [0b111, 0b100, 0b110, 0b100, 0b100] },
  G: { w: 3, rows: [0b011, 0b100, 0b101, 0b101, 0b011] },
  H: { w: 3, rows: [0b101, 0b101, 0b111, 0b101, 0b101] },
  I: { w: 3, rows: [0b111, 0b010, 0b010, 0b010, 0b111] },
  J: { w: 3, rows: [0b001, 0b001, 0b001, 0b101, 0b010] },
  K: { w: 3, rows: [0b101, 0b101, 0b110, 0b101, 0b101] },
  L: { w: 3, rows: [0b100, 0b100, 0b100, 0b100, 0b111] },
  M: { w: 5, rows: [0b10001, 0b11011, 0b10101, 0b10001, 0b10001] },
  N: { w: 4, rows: [0b1001, 0b1101, 0b1011, 0b1001, 0b1001] },
  O: { w: 3, rows: [0b010, 0b101, 0b101, 0b101, 0b010] },
  P: { w: 3, rows: [0b110, 0b101, 0b110, 0b100, 0b100] },
  Q: { w: 4, rows: [0b0110, 0b1001, 0b1001, 0b1011, 0b0111] },
  R: { w: 3, rows: [0b110, 0b101, 0b110, 0b101, 0b101] },
  S: { w: 3, rows: [0b011, 0b100, 0b010, 0b001, 0b110] },
  T: { w: 3, rows: [0b111, 0b010, 0b010, 0b010, 0b010] },
  U: { w: 3, rows: [0b101, 0b101, 0b101, 0b101, 0b111] },
  V: { w: 3, rows: [0b101, 0b101, 0b101, 0b101, 0b010] },
  W: { w: 5, rows: [0b10001, 0b10001, 0b10101, 0b11011, 0b10001] },
  X: { w: 3, rows: [0b101, 0b101, 0b010, 0b101, 0b101] },
  Y: { w: 3, rows: [0b101, 0b101, 0b010, 0b010, 0b010] },
  Z: { w: 3, rows: [0b111, 0b001, 0b010, 0b100, 0b111] },
  "0": { w: 3, rows: [0b111, 0b101, 0b101, 0b101, 0b111] },
  "1": { w: 3, rows: [0b010, 0b110, 0b010, 0b010, 0b111] },
  "2": { w: 3, rows: [0b110, 0b001, 0b010, 0b100, 0b111] },
  "3": { w: 3, rows: [0b110, 0b001, 0b010, 0b001, 0b110] },
  "4": { w: 3, rows: [0b101, 0b101, 0b111, 0b001, 0b001] },
  "5": { w: 3, rows: [0b111, 0b100, 0b110, 0b001, 0b110] },
  "6": { w: 3, rows: [0b011, 0b100, 0b111, 0b101, 0b111] },
  "7": { w: 3, rows: [0b111, 0b001, 0b010, 0b010, 0b010] },
  "8": { w: 3, rows: [0b111, 0b101, 0b111, 0b101, 0b111] },
  "9": { w: 3, rows: [0b111, 0b101, 0b111, 0b001, 0b110] },
  " ": { w: 2, rows: [0, 0, 0, 0, 0] },
  "-": { w: 3, rows: [0b000, 0b000, 0b111, 0b000, 0b000] },
  ".": { w: 1, rows: [0, 0, 0, 0, 1] },
  ":": { w: 1, rows: [0, 1, 0, 1, 0] },
  "/": { w: 3, rows: [0b001, 0b001, 0b010, 0b100, 0b100] },
  "&": { w: 4, rows: [0b0100, 0b1010, 0b0100, 0b1011, 0b0111] },
  "[": { w: 2, rows: [0b11, 0b10, 0b10, 0b10, 0b11] },
  "]": { w: 2, rows: [0b11, 0b01, 0b01, 0b01, 0b11] },
  "!": { w: 1, rows: [1, 1, 1, 0, 1] },
  "+": { w: 3, rows: [0b000, 0b010, 0b111, 0b010, 0b000] },
};

function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  alpha = 1,
): void {
  if (w <= 0 || h <= 0) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  ctx.globalAlpha = 1;
}

function outlinedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  body: string,
  topHighlight: string,
  bottomShadow: string,
  outline: string = PALETTE.hull.ink,
): void {
  pxRect(ctx, x, y, w, h, outline);
  pxRect(ctx, x + 1, y + 1, w - 2, h - 2, body);
  if (w > 2 && h > 3) {
    pxRect(ctx, x + 1, y + 1, w - 2, 1, topHighlight);
    pxRect(ctx, x + 1, y + h - 2, w - 2, 1, bottomShadow);
  }
}

export function measurePixelText(text: string, scale = 1): number {
  const upper = text.toUpperCase();
  let width = 0;
  for (let i = 0; i < upper.length; i += 1) {
    const glyph = GLYPHS[upper[i]] ?? GLYPHS[" "];
    width += glyph.w * scale;
    if (i < upper.length - 1) width += scale;
  }
  return width;
}

export function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  scale = 1,
): void {
  const upper = text.toUpperCase();
  let cursor = Math.round(x);
  const startY = Math.round(y);
  ctx.fillStyle = color;
  for (let i = 0; i < upper.length; i += 1) {
    const glyph = GLYPHS[upper[i]] ?? GLYPHS[" "];
    for (let row = 0; row < 5; row += 1) {
      const bits = glyph.rows[row];
      for (let col = 0; col < glyph.w; col += 1) {
        if ((bits >> (glyph.w - 1 - col)) & 1) {
          ctx.fillRect(cursor + col * scale, startY + row * scale, scale, scale);
        }
      }
    }
    cursor += (glyph.w + 1) * scale;
  }
}

function hash2d(a: number, b: number): number {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function drawStarfieldSlice(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  parallaxX: number,
  parallaxY: number,
  now: number,
  density: number,
): void {
  const cell = 24;
  const startCol = Math.floor((x + parallaxX) / cell) - 1;
  const endCol = Math.floor((x + parallaxX + w) / cell) + 1;
  const startRow = Math.floor((y + parallaxY) / cell) - 1;
  const endRow = Math.floor((y + parallaxY + h) / cell) + 1;

  for (let row = startRow; row <= endRow; row += 1) {
    for (let col = startCol; col <= endCol; col += 1) {
      const r1 = hash2d(col, row);
      if (r1 > density) continue;
      const r2 = hash2d(col + 17, row + 53);
      const sx = Math.round(col * cell + r2 * (cell - 4) - parallaxX);
      const sy = Math.round(row * cell + hash2d(col + 91, row + 13) * (cell - 4) - parallaxY);
      if (sx < x || sx >= x + w || sy < y || sy >= y + h) continue;

      const twinkle = Math.sin(now / 520 + r1 * 24);
      if (r1 < 0.045) {
        // 4-point twinkling pixel star cross (Ref 4)
        const bright = twinkle > 0.2 ? PALETTE.space.starBright : PALETTE.space.starMid;
        pxRect(ctx, sx, sy, 1, 1, PALETTE.space.starBright);
        pxRect(ctx, sx - 1, sy, 1, 1, bright, 0.75);
        pxRect(ctx, sx + 1, sy, 1, 1, bright, 0.75);
        pxRect(ctx, sx, sy - 1, 1, 1, bright, 0.75);
        pxRect(ctx, sx, sy + 1, 1, 1, bright, 0.75);
      } else {
        const color =
          r2 < 0.25
            ? PALETTE.space.starWarm
            : r2 < 0.65
              ? PALETTE.space.starMid
              : PALETTE.space.starDim;
        const alpha = twinkle > 0.55 ? 0.95 : twinkle < -0.55 ? 0.35 : 0.7;
        pxRect(ctx, sx, sy, 1, 1, color, alpha);
      }
    }
  }
}

export function drawSpaceBackdrop(
  ctx: CanvasRenderingContext2D,
  camera: { x: number; y: number },
  view: { w: number; h: number },
  now: number,
): void {
  pxRect(ctx, 0, 0, view.w, view.h, PALETTE.space.void);
  // Soft deep-space horizon band
  pxRect(ctx, 0, Math.round(view.h * 0.52), view.w, Math.round(view.h * 0.48), PALETTE.space.deep, 0.55);
  pxRect(ctx, 0, Math.round(view.h * 0.76), view.w, Math.round(view.h * 0.24), PALETTE.space.nebula, 0.35);

  // Subtle dithered transition seam
  for (let x = 0; x < view.w; x += 2) {
    pxRect(ctx, x, Math.round(view.h * 0.52), 1, 1, PALETTE.space.nebula, 0.45);
  }

  // Parallax star layers
  drawStarfieldSlice(ctx, 0, 0, view.w, view.h, camera.x * 0.14, camera.y * 0.14, now, 0.34);
  drawStarfieldSlice(ctx, 0, 0, view.w, view.h, camera.x * 0.34, camera.y * 0.34, now + 900, 0.16);

  // Distant cratered pixel moon (top-left parallax)
  const moonX = Math.round(78 - camera.x * 0.12);
  const moonY = Math.round(36 - camera.y * 0.1);
  const moonR = 13;
  if (moonX + moonR >= 0 && moonX - moonR <= view.w && moonY + moonR >= 0 && moonY - moonR <= view.h) {
    for (let dy = -moonR; dy <= moonR; dy += 1) {
      for (let dx = -moonR; dx <= moonR; dx += 1) {
        const d2 = dx * dx + dy * dy;
        if (d2 > moonR * moonR) continue;
        let color: string = PALETTE.space.moonMid;
        if (dx + dy < -5) color = PALETTE.space.moonBright;
        else if (dx + dy < 2) color = PALETTE.space.moonLight;
        else if (dx + dy > 8) color = PALETTE.space.moonDark;
        if ((dx + 4) * (dx + 4) + (dy + 3) * (dy + 3) <= 6) color = PALETTE.space.moonDark;
        if ((dx - 3) * (dx - 3) + (dy - 4) * (dy - 4) <= 4) color = PALETTE.space.moonDark;
        pxRect(ctx, moonX + dx, moonY + dy, 1, 1, color);
      }
    }
  }

  // Distant ringed coral-amber planet (top-right parallax)
  const planetX = Math.round(view.w - 64 - camera.x * 0.08);
  const planetY = Math.round(44 - camera.y * 0.08);
  const planetR = 9;
  if (planetX + 18 >= 0 && planetX - 18 <= view.w) {
    for (let dy = -planetR; dy <= planetR; dy += 1) {
      for (let dx = -planetR; dx <= planetR; dx += 1) {
        if (dx * dx + dy * dy > planetR * planetR) continue;
        const color =
          dx + dy < -3
            ? PALETTE.space.planetLight
            : dx + dy > 4
              ? PALETTE.space.planetDark
              : PALETTE.space.planetMid;
        pxRect(ctx, planetX + dx, planetY + dy, 1, 1, color);
      }
    }
    // Tilted pixel ring
    for (let rx = -15; rx <= 15; rx += 1) {
      const ry = Math.round(rx * 0.25);
      if (Math.abs(rx) > 6 || ry >= 0) {
        pxRect(ctx, planetX + rx, planetY + ry, 1, 1, PALETTE.space.ring, 0.85);
      }
    }
  }
}

export function drawShipExteriorHull(
  ctx: CanvasRenderingContext2D,
  world: World,
  now: number,
): void {
  const hullX = 4 * TILE;
  const hullY = 3 * TILE;
  const hullW = 52 * TILE;
  const hullH = 34 * TILE;
  const hullRight = hullX + hullW;
  const hullBottom = hullY + hullH;

  // Outer armored frame shadow + bevel base
  pxRect(ctx, hullX, hullY, hullW, hullH, PALETTE.hull.shadow);
  pxRect(ctx, hullX + 2, hullY + 2, hullW - 4, hullH - 4, PALETTE.hull.dark);

  // Top & bottom armored keel plates (ty 3..4 and ty 35..36)
  for (let tx = 4; tx < 56; tx += 1) {
    const px = tx * TILE;
    // Top roof plate
    outlinedBox(ctx, px, hullY, TILE, TILE * 2, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
    pxRect(ctx, px + 2, hullY + 4, TILE - 4, 2, PALETTE.hull.bevel);
    pxRect(ctx, px + 2, hullY + 22, TILE - 4, 3, PALETTE.hull.stripe);
    pxRect(ctx, px + 2, hullY + 22, TILE - 4, 1, PALETTE.hull.stripeLight);
    pxRect(ctx, px + 3, hullY + 9, 2, 2, PALETTE.hull.bevel);
    pxRect(ctx, px + 11, hullY + 9, 2, 2, PALETTE.hull.bevel);

    // Bottom keel plate
    const by = 35 * TILE;
    outlinedBox(ctx, px, by, TILE, TILE * 2, PALETTE.hull.mid, PALETTE.hull.bevel, PALETTE.hull.shadow);
    pxRect(ctx, px + 2, by + 5, TILE - 4, 3, PALETTE.hull.stripe);
    pxRect(ctx, px + 2, by + 5, TILE - 4, 1, PALETTE.hull.stripeLight);
    pxRect(ctx, px + 3, by + 16, 2, 2, PALETTE.hull.shadow);
    pxRect(ctx, px + 11, by + 16, 2, 2, PALETTE.hull.shadow);
  }

  // Left & right armored side bulkheads (tx 4..5 and tx 54..55)
  for (let ty = 5; ty < 35; ty += 1) {
    const py = ty * TILE;
    outlinedBox(ctx, hullX, py, TILE * 2, TILE, PALETTE.hull.mid, PALETTE.hull.bevel, PALETTE.hull.shadow);
    pxRect(ctx, hullX + 5, py + 4, 3, 8, PALETTE.hull.panel);
    pxRect(ctx, hullX + 18, py + 2, 4, 12, PALETTE.hull.stripe, 0.8);

    const rx = 54 * TILE;
    outlinedBox(ctx, rx, py, TILE * 2, TILE, PALETTE.hull.mid, PALETTE.hull.bevel, PALETTE.hull.shadow);
    pxRect(ctx, rx + 8, py + 4, 4, 8, PALETTE.hull.panel);
    pxRect(ctx, rx + 22, py + 2, 4, 12, PALETTE.hull.bevel);
  }

  // Tapered curved bullet-nose prow extending into space (x: 896..946)
  const noseCenterY = hullY + hullH / 2;
  const noseHalfH = hullH / 2 - 4;
  for (let dx = 0; dx < 50; dx += 2) {
    const t = dx / 50;
    const curHalfH = Math.max(10, Math.round(noseHalfH * Math.sqrt(Math.max(0, 1 - t * t))));
    const topY = Math.round(noseCenterY - curHalfH);
    const sliceH = curHalfH * 2;
    const fill =
      dx < 16 ? PALETTE.hull.mid : dx < 34 ? PALETTE.hull.panel : PALETTE.hull.bevel;
    pxRect(ctx, hullRight + dx, topY, 2, sliceH, fill);
    pxRect(ctx, hullRight + dx, topY, 2, 2, PALETTE.hull.ink);
    pxRect(ctx, hullRight + dx, topY + 2, 2, 2, PALETTE.hull.glint);
    pxRect(ctx, hullRight + dx, topY + sliceH - 2, 2, 2, PALETTE.hull.ink);
    pxRect(ctx, hullRight + dx, topY + sliceH - 4, 2, 2, PALETTE.hull.shadow);
  }
  // Nose cap outline & blinking tip beacon
  const prowBlink = Math.sin(now / 360) > 0;
  pxRect(ctx, hullRight + 50, noseCenterY - 8, 2, 16, PALETTE.hull.ink);
  pxRect(ctx, hullRight + 48, noseCenterY - 4, 4, 8, prowBlink ? PALETTE.accent.lime : PALETTE.accent.emeraldDark);

  // Curved nose racing stripe & upper forward cockpit glass slit
  pxRect(ctx, hullRight, noseCenterY - 4, 46, 8, PALETTE.hull.stripe);
  pxRect(ctx, hullRight, noseCenterY - 4, 46, 2, PALETTE.hull.stripeLight);
  for (let wx = 0; wx < 22; wx += 2) {
    const wh = Math.max(8, 28 - wx);
    pxRect(ctx, hullRight + 6 + wx, hullY + 76 + Math.floor(wx * 0.4), 2, wh, PALETTE.space.void);
    pxRect(ctx, hullRight + 6 + wx, hullY + 76 + Math.floor(wx * 0.4), 2, 2, PALETTE.accent.cyanBright, 0.7);
  }
  // Panel seam lines on prow
  pxRect(ctx, hullRight + 16, hullY + 34, 2, hullH - 68, PALETTE.hull.shadow, 0.7);
  pxRect(ctx, hullRight + 32, hullY + 74, 2, hullH - 148, PALETTE.hull.shadow, 0.7);

  // Carve rounded outer corners on left stern & top/bottom outer caps
  const cornerCutouts = [
    { x: hullX, y: hullY, sx: 1, sy: 1 },
    { x: hullX, y: hullBottom, sx: 1, sy: -1 },
  ];
  cornerCutouts.forEach(({ x, y, sx, sy }) => {
    const steps = [18, 12, 8, 5, 3, 2];
    steps.forEach((len, row) => {
      const py = sy === 1 ? y + row * 2 : y - (row + 1) * 2;
      const px = sx === 1 ? x : x - len;
      pxRect(ctx, px, py, len, 2, PALETTE.space.void);
      pxRect(ctx, px + len, py, 2, 2, PALETTE.hull.ink);
      pxRect(ctx, px + len + 2, py, 2, 2, PALETTE.hull.glint);
    });
  });

  // Top roof sensor mast & antenna array
  const mastX = 42 * TILE;
  pxRect(ctx, mastX, hullY - 14, 4, 14, PALETTE.hull.bevel);
  pxRect(ctx, mastX - 6, hullY - 8, 16, 4, PALETTE.hull.panel);
  pxRect(ctx, mastX + 1, hullY - 24, 2, 10, PALETTE.hull.glint);
  pxRect(ctx, mastX, hullY - 26, 4, 3, prowBlink ? PALETTE.accent.coral : PALETTE.accent.coralDark);

  // Twin rear rocket thruster nacelles & animated flames on the left exterior (x < 64)
  const thrusterYs = [124, 300];
  thrusterYs.forEach((ty, index) => {
    // Engine housing + tapered thruster nozzle bell
    outlinedBox(ctx, hullX - 22, ty, 24, 48, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
    pxRect(ctx, hullX - 18, ty + 6, 14, 6, PALETTE.hull.stripe);
    pxRect(ctx, hullX - 18, ty + 36, 14, 6, PALETTE.hull.stripe);
    outlinedBox(ctx, hullX - 34, ty + 4, 14, 40, PALETTE.hull.dark, PALETTE.hull.bevel, PALETTE.hull.ink);
    pxRect(ctx, hullX - 38, ty + 2, 6, 44, PALETTE.hull.shadow);
    pxRect(ctx, hullX - 38, ty + 2, 2, 44, PALETTE.hull.ink);

    // Multi-layered flickering pixel exhaust plume
    const jitter = Math.round(Math.sin(now / 52 + index * 2.1) * 7);
    const plumeLen = 34 + jitter;
    pxRect(ctx, hullX - 38 - plumeLen, ty + 12, plumeLen, 24, PALETTE.suit.flameOuter, 0.85);
    pxRect(ctx, hullX - 38 - Math.round(plumeLen * 0.74), ty + 15, Math.round(plumeLen * 0.74), 18, PALETTE.suit.flameMid);
    pxRect(ctx, hullX - 38 - Math.round(plumeLen * 0.42), ty + 19, Math.round(plumeLen * 0.42), 10, PALETTE.suit.flameCore);
    // Trailing flame sparks
    const sparkOffset = Math.round((now / 26 + index * 17) % 26);
    pxRect(ctx, hullX - 54 - sparkOffset, ty + 18, 4, 2, PALETTE.suit.flameMid, 0.8);
    pxRect(ctx, hullX - 60 - ((sparkOffset + 12) % 22), ty + 28, 3, 2, PALETTE.accent.coral, 0.75);
  });

  // External corner landing struts on keel
  [10 * TILE, 46 * TILE].forEach((sx) => {
    outlinedBox(ctx, sx, hullBottom - 1, 18, 10, PALETTE.hull.panel, PALETTE.hull.bevel, PALETTE.hull.ink);
    pxRect(ctx, sx - 4, hullBottom + 7, 26, 4, PALETTE.hull.mid);
    pxRect(ctx, sx - 4, hullBottom + 7, 26, 1, PALETTE.hull.glint);
  });

  // Unused parameter guard not needed since world is used below for room doors/windows if desired
  void world;
}

function drawGalleryWall(
  ctx: CanvasRenderingContext2D,
  room: Room,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
): void {
  // Wainscot paneling with chair rail along the lower wall
  const wain = ry + rh - 26;
  pxRect(ctx, rx, wain, rw, 26, PALETTE.hull.shadow, 0.65);
  pxRect(ctx, rx, wain, rw, 2, room.accent, 0.35);
  pxRect(ctx, rx, wain + 2, rw, 1, PALETTE.hull.ink, 0.6);
  for (let gx = rx + 8; gx < rx + rw - 4; gx += 32) {
    pxRect(ctx, gx, wain + 5, 1, 14, PALETTE.hull.ink, 0.5);
    pxRect(ctx, gx + 1, wain + 5, 1, 14, PALETTE.hull.bevel, 0.12);
  }

  // Ceiling track-light rail with spot heads and soft wall washes
  pxRect(ctx, rx, ry + 8, rw, 2, PALETTE.hull.mid);
  pxRect(ctx, rx, ry + 8, rw, 1, PALETTE.hull.glint, 0.4);
  for (let lx = rx + 24; lx < rx + rw - 12; lx += 40) {
    pxRect(ctx, lx - 3, ry + 10, 6, 3, PALETTE.hull.dark);
    pxRect(ctx, lx - 2, ry + 12, 4, 1, PALETTE.accent.amberBright, 0.9);
    pxRect(ctx, lx - 14, ry + 14, 28, 30, room.accent, 0.03);
  }
}

export function drawRoomBackground(
  ctx: CanvasRenderingContext2D,
  room: Room,
  roomWindows: WindowDef[],
  camera: { x: number; y: number },
  now: number,
): void {
  const rx = room.x * TILE;
  const ry = room.y * TILE;
  const rw = room.w * TILE;
  const rh = room.h * TILE;

  // Base bulkhead back wall
  pxRect(ctx, rx, ry, rw, rh, room.wallTint);

  // Subtle horizontal upper header strip (16px tall) & lower baseboard
  pxRect(ctx, rx, ry, rw, 16, PALETTE.hull.shadow, 0.55);
  pxRect(ctx, rx, ry + 15, rw, 2, PALETTE.hull.dark);
  pxRect(ctx, rx, ry + 17, rw, 1, PALETTE.hull.bevel, 0.25);

  pxRect(ctx, rx, ry + rh - 14, rw, 14, PALETTE.hull.shadow, 0.5);
  pxRect(ctx, rx, ry + rh - 15, rw, 1, PALETTE.hull.bevel, 0.22);

  if (room.floorStyle === "gallery") {
    drawGalleryWall(ctx, room, rx, ry, rw, rh);
    return;
  }

  // Vertical structural steel ribs & corner rivets every 4 tiles
  for (let gx = rx + 16; gx < rx + rw - 8; gx += 64) {
    pxRect(ctx, gx, ry + 16, 4, rh - 16, PALETTE.hull.shadow, 0.55);
    pxRect(ctx, gx + 1, ry + 16, 1, rh - 16, PALETTE.hull.bevel, 0.22);
    pxRect(ctx, gx - 2, ry + 20, 2, 2, PALETTE.hull.bevel, 0.45);
    pxRect(ctx, gx + 4, ry + 20, 2, 2, PALETTE.hull.bevel, 0.45);
    pxRect(ctx, gx - 2, ry + rh - 20, 2, 2, PALETTE.hull.bevel, 0.45);
    pxRect(ctx, gx + 4, ry + rh - 20, 2, 2, PALETTE.hull.bevel, 0.45);
  }

  // Horizontal mid-wall conduit pipe
  pxRect(ctx, rx, ry + 54, rw, 4, PALETTE.hull.dark, 0.65);
  pxRect(ctx, rx, ry + 55, rw, 1, PALETTE.hull.bevel, 0.35);

  // Ceiling light fixtures + soft dithered pixel light cones (avoid behind centered plaque)
  const roomCx = rx + Math.round(rw / 2);
  for (let lx = rx + 48; lx < rx + rw - 32; lx += 88) {
    if (Math.abs(lx - roomCx) < 42) continue;
    outlinedBox(ctx, lx - 10, ry, 20, 5, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.ink);
    pxRect(ctx, lx - 7, ry + 4, 14, 2, room.accent, 0.85);
    pxRect(ctx, lx - 12, ry + 6, 24, 14, room.accent, 0.05);
    pxRect(ctx, lx - 18, ry + 20, 36, 26, room.accent, 0.035);
    pxRect(ctx, lx - 24, ry + 46, 48, 36, room.accent, 0.02);
  }

  // Space windows punched into the back wall
  for (const win of roomWindows) {
    const wx = win.tx * TILE;
    const wy = win.ty * TILE;
    const ww = win.wTiles * TILE;
    const wh = win.hTiles * TILE;

    // Beveled outer steel frame
    outlinedBox(ctx, wx - 3, wy - 3, ww + 6, wh + 6, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
    pxRect(ctx, wx - 1, wy - 1, ww + 2, wh + 2, PALETTE.hull.ink);
    // Corner frame bolts
    pxRect(ctx, wx - 2, wy - 2, 2, 2, PALETTE.hull.glint);
    pxRect(ctx, wx + ww, wy - 2, 2, 2, PALETTE.hull.glint);
    pxRect(ctx, wx - 2, wy + wh, 2, 2, PALETTE.hull.bevel);
    pxRect(ctx, wx + ww, wy + wh, 2, 2, PALETTE.hull.bevel);

    // Space viewport interior
    pxRect(ctx, wx, wy, ww, wh, PALETTE.space.void);
    pxRect(ctx, wx, wy + Math.round(wh * 0.58), ww, Math.round(wh * 0.42), PALETTE.space.deep, 0.78);
    drawStarfieldSlice(ctx, wx, wy, ww, wh, camera.x * 0.25, camera.y * 0.25, now, 0.72);

    if (win.style === "bridge") {
      // Distant glowing blue horizon arc + curved panoramic mullion struts (Ref 2 bridge dome)
      pxRect(ctx, wx, wy + wh - 10, ww, 10, PALETTE.accent.cyanDark, 0.14);
      pxRect(ctx, wx + Math.round(ww * 0.33), wy, 3, wh, PALETTE.hull.mid);
      pxRect(ctx, wx + Math.round(ww * 0.67), wy, 3, wh, PALETTE.hull.mid);
      pxRect(ctx, wx, wy + Math.round(wh * 0.55), ww, 2, PALETTE.hull.dark);
    } else if (win.style === "dome") {
      // Arched bio-dome vertical mullions + subtle green sky glow
      pxRect(ctx, wx, wy + wh - 8, ww, 8, PALETTE.accent.emeraldDark, 0.16);
      pxRect(ctx, wx + Math.round(ww * 0.5) - 1, wy, 2, wh, PALETTE.hull.mid);
    } else if (win.style === "panoramic") {
      pxRect(ctx, wx + Math.round(ww * 0.5) - 1, wy, 2, wh, PALETTE.hull.mid);
    }

    // Signature 45-degree diagonal glass glare streaks (Ref 3)
    for (let s = 0; s < wh - 4; s += 2) {
      const gx1 = wx + 5 + s;
      const gx2 = wx + 13 + s;
      if (gx1 < wx + ww - 2) pxRect(ctx, gx1, wy + 2 + s, 2, 2, PALETTE.hull.bright, 0.16);
      if (gx2 < wx + ww - 2) pxRect(ctx, gx2, wy + 2 + s, 1, 2, PALETTE.hull.bright, 0.1);
    }
  }
}

export function drawDeckFloorsAndShafts(
  ctx: CanvasRenderingContext2D,
  world: World,
  now: number,
): void {
  const floorRowDefs = [
    { ty: 11, leftRoom: rooms[0], rightRoom: rooms[1] },
    { ty: 19, leftRoom: rooms[2], rightRoom: rooms[3] },
    { ty: 27, leftRoom: rooms[4], rightRoom: rooms[5] },
    { ty: 35, leftRoom: rooms[6], rightRoom: rooms[7] },
  ];

  for (const row of floorRowDefs) {
    const fy = row.ty * TILE;
    for (let tx = 6; tx < 54; tx += 1) {
      const x = tx * TILE;
      const isCenterWall = tx === 29 || tx === 30;
      const isShaft = tx === 26 || tx === 27 || tx === 34 || tx === 35;

      // Bottom girder soffit + structural pipe on every divider deck (all but the keel floor)
      if (row.ty < 35) {
        pxRect(ctx, x, fy + 16, TILE, 16, PALETTE.floor.beam);
        pxRect(ctx, x, fy + 16, TILE, 2, PALETTE.hull.shadow);
        // Horizontal coolant pipe running beneath floor deck
        pxRect(ctx, x, fy + 21, TILE, 6, PALETTE.hull.dark);
        pxRect(ctx, x, fy + 22, TILE, 2, PALETTE.hull.bevel);
        if (tx % 3 === 0) {
          pxRect(ctx, x + 6, fy + 20, 4, 8, PALETTE.hull.mid);
          pxRect(ctx, x + 7, fy + 21, 2, 2, PALETTE.hull.glint);
        }
      }

      if (isShaft && row.ty < 35) continue;

      const room = tx < 30 ? row.leftRoom : row.rightRoom;
      const nearDoorOrShaft = tx === 25 || tx === 28 || tx === 31 || tx === 33 || tx === 36;

      // Deck walking slab top (16px thick)
      pxRect(ctx, x, fy, TILE, 16, PALETTE.floor.steelDark);
      pxRect(ctx, x, fy, TILE, 1, PALETTE.hull.ink);
      pxRect(ctx, x, fy + 1, TILE, 2, PALETTE.floor.tread);
      pxRect(ctx, x, fy + 14, TILE, 2, PALETTE.hull.ink);

      if (isCenterWall) {
        pxRect(ctx, x, fy + 3, TILE, 11, PALETTE.hull.mid);
        pxRect(ctx, x + 2, fy + 5, TILE - 4, 2, PALETTE.hull.glint);
        continue;
      }

      if (nearDoorOrShaft) {
        // Yellow-black diagonal hazard stripe chevrons (Ref 3)
        for (let hx = 0; hx < TILE; hx += 4) {
          pxRect(ctx, x + hx, fy + 3, 2, 4, PALETTE.floor.hazardYellow);
          pxRect(ctx, x + hx + 2, fy + 3, 2, 4, PALETTE.floor.hazardDark);
          pxRect(ctx, x + hx, fy + 3, 2, 1, PALETTE.floor.hazardBright);
        }
        pxRect(ctx, x, fy + 7, TILE, 7, PALETTE.floor.steelMid);
        continue;
      }

      // Room-specific floor surface craft
      switch (room.floorStyle) {
        case "grate":
          pxRect(ctx, x, fy + 3, TILE, 11, PALETTE.floor.steelMid);
          for (let s = 2; s < TILE; s += 4) {
            pxRect(ctx, x + s, fy + 4, 2, 7, PALETTE.floor.beam);
          }
          pxRect(ctx, x, fy + 12, TILE, 2, PALETTE.accent.cyanDark, 0.5);
          break;
        case "bridge":
          pxRect(ctx, x, fy + 3, TILE, 11, PALETTE.floor.steelMid);
          pxRect(ctx, x + 2, fy + 4, TILE - 4, 2, PALETTE.floor.steelLight);
          pxRect(ctx, x, fy + 11, TILE, 2, PALETTE.accent.coralDark, 0.45);
          break;
        case "airlock":
          pxRect(ctx, x, fy + 3, TILE, 11, PALETTE.floor.steelMid);
          pxRect(ctx, x + 3, fy + 5, 4, 2, PALETTE.floor.tread);
          pxRect(ctx, x + 9, fy + 8, 4, 2, PALETTE.floor.tread);
          break;
        case "lounge":
          // Cozy warm terracotta/amber woven lounge carpet strip
          pxRect(ctx, x, fy + 2, TILE, 4, PALETTE.accent.orange);
          pxRect(ctx, x, fy + 2, TILE, 1, PALETTE.accent.amber);
          pxRect(ctx, x + (tx % 2) * 8, fy + 4, 4, 1, PALETTE.accent.amberDark);
          pxRect(ctx, x, fy + 6, TILE, 8, PALETTE.floor.steelDark);
          break;
        case "bio":
          // Lush moss-emerald bio decking edge
          pxRect(ctx, x, fy + 2, TILE, 4, PALETTE.accent.emeraldDark);
          pxRect(ctx, x + 2, fy + 2, 5, 2, PALETTE.accent.emerald);
          pxRect(ctx, x + 10, fy + 3, 4, 1, PALETTE.accent.emeraldBright, 0.7);
          pxRect(ctx, x, fy + 6, TILE, 8, PALETTE.floor.steelMid);
          break;
        case "gallery":
          // Polished oak parquet with staggered plank seams
          pxRect(ctx, x, fy + 3, TILE, 11, "#4a3220");
          pxRect(ctx, x, fy + 2, TILE, 2, "#7a5632");
          pxRect(ctx, x, fy + 2, TILE, 1, "#a37a4c");
          pxRect(ctx, x + (tx % 2) * 8 + 4, fy + 5, 1, 4, "#2e1e12");
          pxRect(ctx, x, fy + 9, TILE, 1, "#2e1e12", 0.6);
          pxRect(ctx, x + ((tx + 1) % 2) * 8 + 2, fy + 10, 1, 3, "#2e1e12");
          break;
        case "copper":
          // Copper diamond-mesh grating (Ref 3 right bay)
          pxRect(ctx, x, fy + 3, TILE, 11, PALETTE.floor.copperDark);
          for (let cx = 1; cx < TILE; cx += 4) {
            pxRect(ctx, x + cx, fy + 4, 2, 2, PALETTE.floor.copperLight);
            pxRect(ctx, x + cx + 2, fy + 6, 2, 2, PALETTE.floor.copperMid);
            pxRect(ctx, x + cx, fy + 8, 2, 2, PALETTE.floor.copperLight);
          }
          break;
      }
    }
  }

  // Center bulkhead solid upper wall blocks (ty 5..7, 13..15, 21..23, 29..31)
  [5, 13, 21, 29].forEach((topTy) => {
    const bx = 29 * TILE;
    const by = topTy * TILE;
    outlinedBox(ctx, bx, by, TILE * 2, TILE * 3, PALETTE.hull.mid, PALETTE.hull.bevel, PALETTE.hull.shadow);
    pxRect(ctx, bx + 4, by + 6, TILE * 2 - 8, TILE * 3 - 14, PALETTE.hull.dark);
    pxRect(ctx, bx + 6, by + 8, 4, 4, PALETTE.hull.bevel);
    pxRect(ctx, bx + 22, by + 8, 4, 4, PALETTE.hull.bevel);
  });

  // Vertical Ladder Shafts (Port tx 26..27 & Starboard tx 34..35)
  for (const shaft of world.shafts) {
    const sx = shaft.tx * TILE;
    const sw = shaft.widthTiles * TILE;
    const topY = shaft.topFloorTy * TILE;
    const bottomY = shaft.bottomFloorTy * TILE;

    // Dark recessed shaft shaftwell
    pxRect(ctx, sx, topY, sw, bottomY - topY, PALETTE.hull.ink, 0.88);
    pxRect(ctx, sx + 2, topY, 2, bottomY - topY, PALETTE.hull.shadow);
    pxRect(ctx, sx + sw - 4, topY, 2, bottomY - topY, PALETTE.hull.shadow);

    // Steel rails centered inside 2-tile shaft
    const ladderLeft = sx + 8;
    const ladderRight = sx + sw - 10;
    pxRect(ctx, ladderLeft, topY + 2, 2, bottomY - topY - 2, PALETTE.hull.bevel);
    pxRect(ctx, ladderLeft, topY + 2, 1, bottomY - topY - 2, PALETTE.hull.bright);
    pxRect(ctx, ladderRight, topY + 2, 2, bottomY - topY - 2, PALETTE.hull.bevel);
    pxRect(ctx, ladderRight, topY + 2, 1, bottomY - topY - 2, PALETTE.hull.bright);

    // Warm orange rungs (Ref 1 ladders)
    for (let ry = topY + 4; ry < bottomY - 2; ry += 6) {
      pxRect(ctx, ladderLeft + 2, ry, ladderRight - ladderLeft - 2, 2, PALETTE.accent.orange);
      pxRect(ctx, ladderLeft + 2, ry, ladderRight - ladderLeft - 2, 1, PALETTE.accent.orangeLight);
    }

    // Beveled hatch ledges at decks 3, 2 and 1 (ty 11, 19, 27)
    [11 * TILE, 19 * TILE, 27 * TILE].forEach((hy) => {
      pxRect(ctx, sx, hy, 7, 4, PALETTE.floor.tread);
      pxRect(ctx, sx + sw - 7, hy, 7, 4, PALETTE.floor.tread);
      pxRect(ctx, sx + 7, hy, sw - 14, 2, PALETTE.accent.amber, 0.45);
    });
  }

  void now;
}

export function drawDecor(
  ctx: CanvasRenderingContext2D,
  item: DecorItem,
  now: number,
): void {
  const { kind, x, floorY, variant = 0 } = item;
  const pulse = 0.6 + 0.4 * Math.sin(now / 360 + x * 0.05);

  switch (kind) {
    case "lab-tanks": {
      // Twin glowing green & cyan vertical containment tanks (Ref 2)
      const colors = [
        { liquid: PALETTE.accent.emerald, bright: PALETTE.accent.emeraldBright },
        { liquid: PALETTE.accent.cyan, bright: PALETTE.accent.cyanBright },
      ];
      colors.forEach((c, idx) => {
        const tx = x + idx * 18;
        outlinedBox(ctx, tx, floorY - 40, 14, 40, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
        pxRect(ctx, tx + 3, floorY - 34, 8, 26, PALETTE.hull.ink);
        pxRect(ctx, tx + 4, floorY - 33, 6, 24, c.liquid, 0.85);
        pxRect(ctx, tx + 5, floorY - 32, 2, 22, c.bright, 0.65);
        // Animated bubbles
        for (let b = 0; b < 3; b += 1) {
          const rise = Math.round(((now / 190 + b * 7 + idx * 4) % 20));
          pxRect(ctx, tx + 6 + (b % 2) * 2, floorY - 12 - rise, 1, 2, PALETTE.suit.white, 0.9);
        }
        pxRect(ctx, tx + 2, floorY - 5, 10, 2, PALETTE.accent.amber);
      });
      break;
    }

    case "lab-desk": {
      // Research desk with dual monitors + microscope + sample flasks
      outlinedBox(ctx, x, floorY - 14, 34, 14, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, x + 4, floorY - 10, 26, 8, PALETTE.hull.dark);
      // Dual blue screens
      outlinedBox(ctx, x + 3, floorY - 27, 13, 12, PALETTE.hull.dark, PALETTE.hull.bevel, PALETTE.hull.ink);
      pxRect(ctx, x + 5, floorY - 25, 9, 8, PALETTE.space.nebula);
      pxRect(ctx, x + 6, floorY - 23, 7, 1, PALETTE.accent.cyan, pulse);
      pxRect(ctx, x + 6, floorY - 20, 5, 1, PALETTE.accent.emeraldBright, 0.85);
      // Microscope on right side of desk
      pxRect(ctx, x + 22, floorY - 24, 6, 10, PALETTE.hull.glint);
      pxRect(ctx, x + 24, floorY - 27, 3, 4, PALETTE.suit.white);
      pxRect(ctx, x + 20, floorY - 18, 4, 2, PALETTE.accent.cyan, pulse);
      break;
    }

    case "med-cabinet": {
      outlinedBox(ctx, x, floorY - 32, 20, 32, PALETTE.hull.panel, PALETTE.hull.bright, PALETTE.hull.shadow);
      pxRect(ctx, x + 3, floorY - 28, 14, 11, PALETTE.suit.bright);
      pxRect(ctx, x + 9, floorY - 26, 2, 7, PALETTE.accent.red);
      pxRect(ctx, x + 7, floorY - 24, 6, 3, PALETTE.accent.red);
      pxRect(ctx, x + 3, floorY - 14, 14, 10, PALETTE.hull.mid);
      pxRect(ctx, x + 14, floorY - 10, 2, 2, PALETTE.accent.amber);
      break;
    }

    case "light-pillar": {
      // Glowing vertical light column (Ref 3)
      outlinedBox(ctx, x, floorY - 26, 10, 26, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, x + 3, floorY - 23, 4, 18, PALETTE.accent.amberBright, pulse);
      pxRect(ctx, x + 4, floorY - 22, 2, 16, PALETTE.suit.white, 0.9);
      // Soft floor spill
      pxRect(ctx, x - 6, floorY - 3, 22, 3, PALETTE.accent.amber, 0.14 * pulse);
      break;
    }

    case "pipe-elbow": {
      // Heavy industrial riveted steel pipe anchored floor-to-ceiling (Ref 3)
      const dir = variant === 1 ? -1 : 1;
      const px = dir === 1 ? x : x - 14;
      outlinedBox(ctx, px, floorY - 96, 12, 96, PALETTE.hull.panel, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, px + 3, floorY - 94, 2, 92, PALETTE.hull.bright, 0.65);
      // Horizontal elbow branch + flanged bolt collars
      const armX = dir === 1 ? x : x - 26;
      outlinedBox(ctx, armX, floorY - 62, 24, 12, PALETTE.hull.panel, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, px - 1, floorY - 22, 14, 4, PALETTE.hull.bevel);
      pxRect(ctx, px - 1, floorY - 44, 14, 4, PALETTE.hull.bevel);
      pxRect(ctx, px - 1, floorY - 80, 14, 4, PALETTE.hull.bevel);
      pxRect(ctx, px + 4, floorY - 34, 4, 6, PALETTE.accent.amber, 0.85);
      break;
    }

    case "airlock-hatch": {
      // Recessed background circular bulkhead hatch with wheel
      outlinedBox(ctx, x, floorY - 46, 30, 46, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, x + 4, floorY - 42, 22, 38, PALETTE.hull.dark);
      pxRect(ctx, x + 6, floorY - 38, 18, 12, PALETTE.hull.panel);
      // Orange locking wheel
      pxRect(ctx, x + 11, floorY - 22, 8, 8, PALETTE.accent.orange);
      pxRect(ctx, x + 13, floorY - 20, 4, 4, PALETTE.hull.dark);
      pxRect(ctx, x + 12, floorY - 44, 6, 2, PALETTE.accent.lime, pulse);
      break;
    }

    case "eva-bay": {
      // Hanging white spacesuit inside glass EVA locker (Ref 2)
      outlinedBox(ctx, x, floorY - 38, 22, 38, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, x + 3, floorY - 34, 16, 30, PALETTE.space.deep);
      // Hanging white EVA suit silhouette
      pxRect(ctx, x + 8, floorY - 31, 6, 6, PALETTE.suit.white);
      pxRect(ctx, x + 9, floorY - 29, 4, 3, PALETTE.suit.visorGold);
      pxRect(ctx, x + 6, floorY - 24, 10, 10, PALETTE.suit.bright);
      pxRect(ctx, x + 7, floorY - 22, 8, 2, PALETTE.suit.trim);
      pxRect(ctx, x + 7, floorY - 14, 3, 8, PALETTE.suit.mid);
      pxRect(ctx, x + 12, floorY - 14, 3, 8, PALETTE.suit.mid);
      // Glass diagonal glare
      pxRect(ctx, x + 5, floorY - 32, 2, 12, PALETTE.hull.bright, 0.22);
      break;
    }

    case "wall-terminal": {
      outlinedBox(ctx, x, floorY - 30, 18, 22, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, x + 3, floorY - 27, 12, 11, PALETTE.space.void);
      const scroll = Math.floor(now / 380) % 3;
      pxRect(ctx, x + 4, floorY - 25, 10, 1, PALETTE.accent.cyan, pulse);
      pxRect(ctx, x + 4, floorY - 22, 7 + scroll, 1, PALETTE.accent.emerald);
      pxRect(ctx, x + 4, floorY - 19, 9 - scroll, 1, PALETTE.accent.amber);
      pxRect(ctx, x + 4, floorY - 13, 4, 2, PALETTE.accent.lime, pulse);
      pxRect(ctx, x + 11, floorY - 13, 4, 2, PALETTE.accent.coral);
      break;
    }

    case "bridge-console": {
      // Wide helm command desk with multiple glowing flight displays (Ref 2)
      outlinedBox(ctx, x, floorY - 18, 44, 18, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, x + 4, floorY - 14, 36, 5, PALETTE.hull.dark);
      // Glowing slanted monitor bank
      outlinedBox(ctx, x + 4, floorY - 29, 16, 12, PALETTE.hull.dark, PALETTE.hull.bevel, PALETTE.hull.ink);
      pxRect(ctx, x + 6, floorY - 27, 12, 8, PALETTE.space.nebula);
      pxRect(ctx, x + 7, floorY - 25, 10, 2, PALETTE.accent.cyanBright, pulse);
      pxRect(ctx, x + 7, floorY - 21, 6, 1, PALETTE.accent.coral);
      outlinedBox(ctx, x + 23, floorY - 28, 17, 11, PALETTE.hull.dark, PALETTE.hull.bevel, PALETTE.hull.ink);
      pxRect(ctx, x + 25, floorY - 26, 13, 7, PALETTE.space.nebula);
      pxRect(ctx, x + 27, floorY - 24, 9, 3, PALETTE.accent.amber, pulse);
      // Indicator switches along console lip
      for (let i = 0; i < 6; i += 1) {
        pxRect(ctx, x + 6 + i * 6, floorY - 12, 3, 2, i % 2 === 0 ? PALETTE.accent.lime : PALETTE.accent.coral);
      }
      break;
    }

    case "captain-chair": {
      outlinedBox(ctx, x, floorY - 24, 16, 18, PALETTE.accent.orange, PALETTE.accent.orangeLight, PALETTE.floor.copperDark);
      pxRect(ctx, x + 3, floorY - 22, 10, 10, PALETTE.accent.amber);
      pxRect(ctx, x + 2, floorY - 11, 12, 4, PALETTE.accent.orange);
      pxRect(ctx, x + 6, floorY - 6, 4, 6, PALETTE.hull.bevel);
      pxRect(ctx, x + 3, floorY - 2, 10, 2, PALETTE.hull.mid);
      break;
    }

    case "holo-radar": {
      outlinedBox(ctx, x, floorY - 16, 22, 16, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, x + 2, floorY - 13, 18, 3, PALETTE.hull.dark);
      // Hovering glowing cyan holographic planet projection
      const bob = Math.round(Math.sin(now / 320));
      pxRect(ctx, x + 4, floorY - 32 + bob, 14, 12, PALETTE.accent.cyan, 0.25);
      pxRect(ctx, x + 6, floorY - 30 + bob, 10, 8, PALETTE.accent.cyanBright, 0.55);
      pxRect(ctx, x + 8, floorY - 28 + bob, 6, 4, PALETTE.suit.white, 0.85);
      pxRect(ctx, x + 5, floorY - 19, 12, 2, PALETTE.accent.cyan, pulse);
      break;
    }

    case "orange-sofa": {
      // Cozy orange lounge sofa (Ref 1 & Ref 0)
      outlinedBox(ctx, x, floorY - 18, 34, 18, PALETTE.accent.orange, PALETTE.accent.orangeLight, PALETTE.floor.copperDark);
      pxRect(ctx, x + 2, floorY - 16, 30, 6, PALETTE.accent.amberDark);
      pxRect(ctx, x + 4, floorY - 10, 12, 6, PALETTE.accent.orangeLight);
      pxRect(ctx, x + 18, floorY - 10, 12, 6, PALETTE.accent.orangeLight);
      pxRect(ctx, x + 3, floorY - 3, 4, 3, PALETTE.hull.dark);
      pxRect(ctx, x + 27, floorY - 3, 4, 3, PALETTE.hull.dark);
      break;
    }

    case "coffee-table": {
      outlinedBox(ctx, x, floorY - 10, 24, 10, PALETTE.hull.panel, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, x + 4, floorY - 6, 16, 6, PALETTE.hull.ink);
      // Steaming mug + open notebook
      pxRect(ctx, x + 5, floorY - 14, 5, 4, PALETTE.suit.white);
      pxRect(ctx, x + 6, floorY - 13, 3, 1, PALETTE.accent.orange);
      const steam = Math.round((now / 260) % 4);
      pxRect(ctx, x + 7, floorY - 16 - steam, 1, 2, PALETTE.suit.white, 0.65);
      pxRect(ctx, x + 13, floorY - 12, 7, 2, PALETTE.accent.amberBright);
      break;
    }

    case "bookshelf": {
      outlinedBox(ctx, x, floorY - 40, 22, 40, PALETTE.floor.copperDark, PALETTE.floor.copperLight, PALETTE.hull.ink);
      const bookColors = [
        PALETTE.accent.coral,
        PALETTE.accent.cyan,
        PALETTE.accent.amber,
        PALETTE.accent.emerald,
        PALETTE.accent.orangeLight,
      ];
      for (let row = 0; row < 3; row += 1) {
        const sy = floorY - 35 + row * 11;
        pxRect(ctx, x + 3, sy + 7, 16, 2, PALETTE.floor.copperMid);
        for (let b = 0; b < 5; b += 1) {
          const bc = bookColors[(row * 3 + b) % bookColors.length];
          pxRect(ctx, x + 3 + b * 3, sy, 2, 7, bc);
          pxRect(ctx, x + 3 + b * 3, sy + 1, 2, 1, PALETTE.suit.white, 0.55);
        }
      }
      break;
    }

    case "potted-plant": {
      outlinedBox(ctx, x, floorY - 10, 12, 10, PALETTE.floor.copperMid, PALETTE.floor.copperLight, PALETTE.floor.copperDark);
      const sway = Math.round(Math.sin(now / 520 + x));
      pxRect(ctx, x + 2, floorY - 22 + sway, 3, 12, PALETTE.accent.emerald);
      pxRect(ctx, x + 5, floorY - 26 + sway, 3, 16, PALETTE.accent.lime);
      pxRect(ctx, x + 8, floorY - 20 - sway, 3, 10, PALETTE.accent.emeraldDark);
      pxRect(ctx, x + 6, floorY - 27 + sway, 2, 2, PALETTE.accent.coral);
      break;
    }

    case "floor-lamp": {
      pxRect(ctx, x + 5, floorY - 30, 2, 28, PALETTE.hull.glint);
      pxRect(ctx, x + 2, floorY - 3, 8, 3, PALETTE.hull.mid);
      outlinedBox(ctx, x, floorY - 38, 12, 9, PALETTE.accent.amber, PALETTE.accent.amberBright, PALETTE.accent.amberDark);
      pxRect(ctx, x - 10, floorY - 28, 32, 28, PALETTE.accent.amber, 0.08 * pulse);
      break;
    }

    case "coffee-bar": {
      outlinedBox(ctx, x, floorY - 20, 32, 20, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, x + 2, floorY - 19, 28, 3, PALETTE.hull.bright);
      // Espresso machine + purple mugs (Ref 0 coffee counter)
      outlinedBox(ctx, x + 4, floorY - 32, 12, 13, PALETTE.hull.dark, PALETTE.hull.bevel, PALETTE.hull.ink);
      pxRect(ctx, x + 6, floorY - 29, 8, 3, PALETTE.accent.cyan, pulse);
      pxRect(ctx, x + 20, floorY - 24, 4, 4, PALETTE.accent.violet);
      pxRect(ctx, x + 25, floorY - 24, 4, 4, PALETTE.accent.coral);
      break;
    }

    case "hydro-bed": {
      // Elevated hydroponic greenhouse planter bed (Ref 1 & Ref 0)
      outlinedBox(ctx, x, floorY - 14, 38, 14, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, x + 3, floorY - 13, 32, 4, PALETTE.floor.copperDark);
      const sway = Math.round(Math.sin(now / 540 + variant));
      for (let i = 0; i < 4; i += 1) {
        const px = x + 5 + i * 8;
        pxRect(ctx, px, floorY - 24 + (i % 2) * sway, 5, 11, i % 2 === 0 ? PALETTE.accent.emerald : PALETTE.accent.lime);
        pxRect(ctx, px + 1, floorY - 25 + (i % 2) * sway, 3, 2, i === 2 ? PALETTE.accent.coral : PALETTE.accent.emeraldBright);
      }
      break;
    }

    case "bio-tree": {
      // Lush hydroponic space tree inside rounded planter with layered leaf puffs
      outlinedBox(ctx, x + 6, floorY - 10, 20, 10, PALETTE.floor.copperMid, PALETTE.floor.copperLight, PALETTE.floor.copperDark);
      pxRect(ctx, x + 13, floorY - 34, 6, 24, PALETTE.floor.copperDark);
      pxRect(ctx, x + 14, floorY - 32, 2, 20, PALETTE.floor.copperMid);
      // Multi-lobed organic pixel canopy
      const lobes = [
        { ox: 4, oy: -52, w: 24, h: 18, c: PALETTE.accent.emeraldDark },
        { ox: 0, oy: -46, w: 32, h: 14, c: PALETTE.accent.emeraldDark },
        { ox: 8, oy: -58, w: 16, h: 10, c: PALETTE.accent.emerald },
      ];
      lobes.forEach((l) => {
        pxRect(ctx, x + l.ox - 1, floorY + l.oy - 1, l.w + 2, l.h + 2, PALETTE.hull.ink);
      });
      lobes.forEach((l) => {
        pxRect(ctx, x + l.ox, floorY + l.oy, l.w, l.h, l.c);
      });
      pxRect(ctx, x + 4, floorY - 50, 22, 14, PALETTE.accent.emerald);
      pxRect(ctx, x + 7, floorY - 55, 16, 12, PALETTE.accent.lime);
      pxRect(ctx, x + 10, floorY - 56, 8, 5, PALETTE.accent.emeraldBright);
      pxRect(ctx, x + 3, floorY - 43, 8, 6, PALETTE.accent.lime);
      // Blossoms
      pxRect(ctx, x + 6, floorY - 46, 3, 3, PALETTE.accent.coral);
      pxRect(ctx, x + 22, floorY - 48, 3, 3, PALETTE.accent.amberBright);
      pxRect(ctx, x + 16, floorY - 40, 2, 2, PALETTE.accent.coral);
      break;
    }

    case "grow-rack": {
      outlinedBox(ctx, x, floorY - 42, 28, 42, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, x + 3, floorY - 39, 22, 36, PALETTE.hull.ink);
      for (let shelf = 0; shelf < 3; shelf += 1) {
        const sy = floorY - 36 + shelf * 12;
        pxRect(ctx, x + 4, sy, 20, 2, PALETTE.accent.violet, 0.85);
        pxRect(ctx, x + 4, sy + 8, 20, 2, PALETTE.hull.bevel);
        for (let p = 0; p < 4; p += 1) {
          pxRect(ctx, x + 5 + p * 5, sy + 4, 3, 4, PALETTE.accent.lime);
        }
      }
      break;
    }

    case "plasma-core": {
      // Glowing vertical thruster/reactor column in Engine & Comms bay
      outlinedBox(ctx, x, floorY - 54, 24, 54, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, x + 4, floorY - 48, 16, 40, PALETTE.hull.ink);
      const band = Math.floor(now / 150 + variant * 2) % 4;
      for (let r = 0; r < 6; r += 1) {
        const active = (r + band) % 3 === 0;
        pxRect(
          ctx,
          x + 6,
          floorY - 45 + r * 6,
          12,
          4,
          active ? PALETTE.accent.orangeLight : PALETTE.accent.orange,
          active ? 0.95 : 0.55,
        );
        if (active) pxRect(ctx, x + 8, floorY - 44 + r * 6, 8, 2, PALETTE.suit.flameCore);
      }
      pxRect(ctx, x + 3, floorY - 52, 18, 3, PALETTE.accent.amber);
      break;
    }

    case "crate-stack": {
      outlinedBox(ctx, x, floorY - 14, 16, 14, PALETTE.floor.copperMid, PALETTE.accent.amber, PALETTE.floor.copperDark);
      pxRect(ctx, x + 3, floorY - 10, 10, 2, PALETTE.accent.amber);
      outlinedBox(ctx, x + 15, floorY - 12, 12, 12, PALETTE.hull.panel, PALETTE.hull.glint, PALETTE.hull.shadow);
      outlinedBox(ctx, x + 4, floorY - 24, 12, 10, PALETTE.accent.amberDark, PALETTE.accent.amber, PALETTE.floor.copperDark);
      break;
    }

    case "fire-ext": {
      // Wall-mounted red fire extinguisher (Ref 2)
      pxRect(ctx, x + 1, floorY - 26, 6, 2, PALETTE.hull.bevel);
      outlinedBox(ctx, x, floorY - 24, 8, 14, PALETTE.accent.red, PALETTE.accent.coral, PALETTE.accent.redDark);
      pxRect(ctx, x + 2, floorY - 27, 4, 3, PALETTE.hull.glint);
      pxRect(ctx, x + 6, floorY - 24, 2, 6, PALETTE.hull.ink);
      break;
    }

    case "comms-rig": {
      outlinedBox(ctx, x, floorY - 20, 32, 20, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
      outlinedBox(ctx, x + 4, floorY - 36, 16, 15, PALETTE.hull.dark, PALETTE.hull.bevel, PALETTE.hull.ink);
      pxRect(ctx, x + 6, floorY - 34, 12, 10, PALETTE.space.void);
      // Radio waveform bars
      for (let w = 0; w < 5; w += 1) {
        const barH = 2 + ((Math.floor(now / 140) + w * 2) % 6);
        pxRect(ctx, x + 7 + w * 2, floorY - 25 - barH, 1, barH, PALETTE.accent.lime);
      }
      // Mini dish antenna on right
      pxRect(ctx, x + 23, floorY - 30, 3, 10, PALETTE.hull.bevel);
      pxRect(ctx, x + 21, floorY - 35, 8, 6, PALETTE.hull.glint);
      pxRect(ctx, x + 24, floorY - 37, 2, 3, PALETTE.accent.orangeLight, pulse);
      break;
    }
    case "art-frame":
      drawArtPiece(ctx, item, now, false);
      break;
    case "art-screen":
      drawArtPiece(ctx, item, now, true);
      break;
    case "gallery-bench": {
      outlinedBox(ctx, x, floorY - 11, 36, 6, PALETTE.floor.copperMid, PALETTE.floor.copperLight, PALETTE.floor.copperDark);
      pxRect(ctx, x + 3, floorY - 5, 3, 5, PALETTE.hull.dark);
      pxRect(ctx, x + 30, floorY - 5, 3, 5, PALETTE.hull.dark);
      pxRect(ctx, x + 5, floorY - 9, 26, 1, PALETTE.accent.amberBright, 0.18);
      break;
    }
    case "sculpture": {
      const bob = Math.round(Math.sin(now / 500 + x));
      outlinedBox(ctx, x, floorY - 14, 20, 14, PALETTE.hull.panel, PALETTE.hull.glint, PALETTE.hull.shadow);
      pxRect(ctx, x + 8, floorY - 9, 4, 2, PALETTE.accent.amber, 0.8);
      pxRect(ctx, x - 3, floorY - 46, 26, 34, PALETTE.accent.amberBright, 0.04);
      if (variant === 1) {
        // Orbiting-sphere piece
        pxRect(ctx, x + 6, floorY - 27 + bob, 8, 8, PALETTE.accent.cyan);
        pxRect(ctx, x + 7, floorY - 26 + bob, 3, 3, PALETTE.accent.cyanBright);
        pxRect(ctx, x + 2, floorY - 24 + bob, 16, 1, PALETTE.suit.white, 0.7);
      } else {
        // Faceted violet crystal
        pxRect(ctx, x + 8, floorY - 30 + bob, 4, 4, PALETTE.accent.violet);
        pxRect(ctx, x + 5, floorY - 26 + bob, 10, 7, PALETTE.accent.violet);
        pxRect(ctx, x + 7, floorY - 19 + bob, 6, 3, PALETTE.accent.coralDark);
        pxRect(ctx, x + 7, floorY - 25 + bob, 3, 3, PALETTE.suit.white, 0.75);
      }
      break;
    }
  }
}

function drawArtPiece(
  ctx: CanvasRenderingContext2D,
  item: DecorItem,
  now: number,
  screen: boolean,
): void {
  const w = item.w ?? 36;
  const h = item.h ?? 28;
  const x = item.x;
  const top = item.floorY - 52 - Math.round(h / 2);
  const cx = x + Math.round(w / 2);

  // Spotlight wash on the wall + track lamp
  pxRect(ctx, x - 8, top - 6, w + 16, h + 26, PALETTE.accent.amberBright, 0.035);
  pxRect(ctx, x - 4, top - 4, w + 8, h + 14, PALETTE.accent.amberBright, 0.035);
  pxRect(ctx, cx - 6, top - 12, 12, 3, PALETTE.hull.mid);
  pxRect(ctx, cx - 4, top - 9, 8, 2, PALETTE.accent.amberBright, 0.9);

  if (screen) {
    outlinedBox(ctx, x - 3, top - 3, w + 6, h + 6, PALETTE.hull.dark, PALETTE.accent.cyan, PALETTE.hull.ink);
  } else {
    outlinedBox(ctx, x - 4, top - 4, w + 8, h + 8, PALETTE.accent.amberDark, PALETTE.accent.amber, PALETTE.hull.ink);
    pxRect(ctx, x - 2, top - 2, w + 4, h + 4, "#e8dfc8");
  }

  const art = getArtCanvas(screen, item.variant ?? 0, w, h, now);
  if (art) {
    ctx.drawImage(art, x, top, w, h);
  } else {
    // Placeholder while the artwork streams in
    pxRect(ctx, x, top, w, h, "#1a1330");
    const sweep = Math.floor((now / 40) % (w + 12)) - 6;
    const left = Math.max(x, x + sweep);
    const right = Math.min(x + w, x + sweep + 6);
    pxRect(ctx, left, top, right - left, h, PALETTE.accent.violet, 0.22);
  }

  // Glass glint + wall label
  pxRect(ctx, x + 2, top + 2, 6, 1, PALETTE.suit.white, 0.3);
  pxRect(ctx, x + 2, top + 3, 3, 1, PALETTE.suit.white, 0.2);
  const labelY = top + h + (screen ? 6 : 7);
  pxRect(ctx, cx - 8, labelY, 16, 4, PALETTE.hull.ink);
  pxRect(ctx, cx - 6, labelY + 1, 12, 2, screen ? PALETTE.accent.cyan : PALETTE.accent.amber, 0.8);
  if (screen && Math.sin(now / 420 + x) > 0) {
    pxRect(ctx, x + w - 4, top + 2, 2, 2, PALETTE.accent.red);
  }
}

export function drawElevatorShaft(
  ctx: CanvasRenderingContext2D,
  elevator: ElevatorState,
  now: number,
): void {
  const shaftX = ELEVATOR_X - TILE;
  const shaftW = TILE * 2;
  const topY = 5 * TILE;
  const bottomY = 35 * TILE;

  // Recessed lift shaft core + subtle cyan guide rails
  pxRect(ctx, shaftX + 2, topY, shaftW - 4, bottomY - topY, PALETTE.space.void, 0.88);
  pxRect(ctx, shaftX + 3, topY, 1, bottomY - topY, PALETTE.accent.cyanDark, 0.55);
  pxRect(ctx, shaftX + shaftW - 4, topY, 1, bottomY - topY, PALETTE.accent.cyanDark, 0.55);

  // Suspension cable down to cab roof
  const cabTop = Math.round(elevator.cabY) - 46;
  const cabLeft = shaftX + 2;
  const cabW = shaftW - 4;
  if (cabTop > topY) {
    pxRect(ctx, ELEVATOR_X - 1, topY, 2, cabTop - topY, PALETTE.hull.bevel);
  }

  // Moving illuminated elevator cab (28 x 46)
  const cabH = 46;
  outlinedBox(ctx, cabLeft, cabTop, cabW, cabH, PALETTE.hull.dark, PALETTE.hull.glint, PALETTE.hull.ink);
  pxRect(ctx, cabLeft + 3, cabTop + 4, cabW - 6, cabH - 8, "#162840");
  // Interior cyan strip light + back rail
  const active = elevator.riding && elevator.phase === "moving";
  const glow = active ? 0.95 : 0.65 + 0.25 * Math.sin(now / 360);
  pxRect(ctx, cabLeft + 5, cabTop + 5, cabW - 10, 2, PALETTE.accent.cyanBright, glow);
  pxRect(ctx, cabLeft + 5, cabTop + 18, cabW - 10, 2, PALETTE.hull.bevel, 0.55);
  // Steel cab floor sill
  pxRect(ctx, cabLeft + 1, cabTop + cabH - 4, cabW - 2, 3, PALETTE.hull.bevel);
  if (active) {
    pxRect(ctx, cabLeft + 4, cabTop + cabH - 1, cabW - 8, 2, PALETTE.accent.cyan, 0.7);
  }
}

export function drawAirlockDoor(
  ctx: CanvasRenderingContext2D,
  door: AirlockDoor,
  openAmount: number,
  elevator: ElevatorState,
  now: number,
): void {
  const dx = door.tx * TILE;
  const dy = door.topTy * TILE;
  const dw = TILE * 2;
  const dh = (door.floorTy - door.topTy) * TILE;

  // Heavy outer steel doorway frame
  pxRect(ctx, dx, dy, 2, dh, PALETTE.hull.mid);
  pxRect(ctx, dx + dw - 2, dy, 2, dh, PALETTE.hull.mid);
  pxRect(ctx, dx + 2, dy, dw - 4, 3, PALETTE.hull.bevel);

  // Illuminated floor display above door (03 / 02 / 01) + elevator call beacons
  const cabHere = elevator.deck === door.deck && !elevator.riding;
  const targetHere = elevator.riding && elevator.targetDeck === door.deck;
  outlinedBox(
    ctx,
    dx + 6,
    dy - 14,
    20,
    11,
    PALETTE.ui.pillBg,
    cabHere ? PALETTE.accent.cyan : targetHere ? PALETTE.accent.amber : PALETTE.hull.bevel,
    PALETTE.hull.ink,
  );
  drawPixelText(
    ctx,
    `0${door.deck}`,
    dx + 12,
    dy - 11,
    cabHere ? PALETTE.accent.cyanBright : targetHere ? PALETTE.accent.amberBright : PALETTE.hull.glint,
    1,
  );

  // Overhead door status beacon
  const isOpen = openAmount > 0.35;
  const beaconColor = isOpen
    ? PALETTE.accent.lime
    : elevator.riding
      ? PALETTE.accent.amber
      : Math.sin(now / 420) > 0
        ? PALETTE.accent.coral
        : PALETTE.accent.redDark;
  pxRect(ctx, dx + dw / 2 - 4, dy - 3, 8, 3, PALETTE.hull.ink);
  pxRect(ctx, dx + dw / 2 - 3, dy - 2, 6, 2, beaconColor);

  // Door jamb call arrow lights (up/down indicators)
  if (door.deck < 3) {
    pxRect(ctx, dx + dw - 4, dy + 11, 2, 2, cabHere ? PALETTE.accent.cyan : PALETTE.hull.bevel);
  }
  if (door.deck > 0) {
    pxRect(ctx, dx + dw - 4, dy + 15, 2, 2, cabHere ? PALETTE.accent.cyan : PALETTE.hull.bevel);
  }

  // Retractable sliding blast leaves with narrow vertical glass viewing slits
  const leafMaxW = dw / 2 - 2;
  const leafW = Math.max(0, Math.round(leafMaxW * (1 - openAmount)));
  if (leafW > 0) {
    outlinedBox(ctx, dx + 2, dy + 3, leafW, dh - 3, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
    pxRect(ctx, dx + 2, dy + Math.round(dh * 0.45), leafW, 4, PALETTE.accent.red);
    if (leafW >= 7) {
      pxRect(ctx, dx + 5, dy + 8, 3, 12, PALETTE.space.void, 0.45);
    }

    const rx = dx + dw - 2 - leafW;
    outlinedBox(ctx, rx, dy + 3, leafW, dh - 3, PALETTE.hull.mid, PALETTE.hull.glint, PALETTE.hull.shadow);
    pxRect(ctx, rx, dy + Math.round(dh * 0.45), leafW, 4, PALETTE.accent.red);
    if (leafW >= 7) {
      pxRect(ctx, rx + leafW - 8, dy + 8, 3, 12, PALETTE.space.void, 0.45);
    }
  }
}

export function drawElevatorBubble(
  ctx: CanvasRenderingContext2D,
  floorY: number,
  isTouch: boolean,
  now: number,
): void {
  const label = isTouch ? "[LIFT] DECK" : "[W/S] LIFT";
  const textW = measurePixelText(label, 1);
  const pillW = textW + 12;
  const pillH = 13;
  const bob = Math.round(Math.sin(now / 260));
  const px = ELEVATOR_X - Math.round(pillW / 2);
  const py = floorY - 62 + bob;

  const rim = Math.sin(now / 220) > 0 ? PALETTE.accent.cyan : PALETTE.accent.lime;
  outlinedBox(ctx, px, py, pillW, pillH, PALETTE.ui.pillBg, rim, rim, PALETTE.hull.ink);
  pxRect(ctx, ELEVATOR_X - 2, py + pillH, 4, 2, rim);
  pxRect(ctx, ELEVATOR_X - 1, py + pillH + 2, 2, 1, rim);

  const keyLen = isTouch ? 6 : 5;
  const keyText = label.slice(0, keyLen);
  const restText = label.slice(keyLen);
  const keyW = measurePixelText(keyText, 1);
  drawPixelText(ctx, keyText, px + 6, py + 4, PALETTE.accent.cyanBright, 1);
  drawPixelText(ctx, restText, px + 6 + keyW + 1, py + 4, PALETTE.suit.white, 1);
}

export function drawRoomPlaque(
  ctx: CanvasRenderingContext2D,
  room: Room,
  isCurrent: boolean,
): void {
  const textW = measurePixelText(room.name, 1);
  const plaqueW = textW + 14;
  const plaqueH = 10;
  const cx = Math.round((room.x + room.w / 2) * TILE);
  const px = cx - Math.round(plaqueW / 2);
  const py = room.y * TILE + 2;

  outlinedBox(
    ctx,
    px,
    py,
    plaqueW,
    plaqueH,
    PALETTE.ui.pillBg,
    isCurrent ? room.accent : PALETTE.ui.pillBorder,
    PALETTE.hull.ink,
    PALETTE.hull.ink,
  );
  pxRect(ctx, px + 3, py + 4, 3, 2, room.accent);
  drawPixelText(ctx, room.name, px + 9, py + 2, isCurrent ? PALETTE.suit.white : PALETTE.hull.bright, 1);
}

function drawStationHologram(
  ctx: CanvasRenderingContext2D,
  id: StationId,
  cx: number,
  cy: number,
  color: string,
): void {
  switch (id) {
    case "about":
      // Mini rocket icon
      pxRect(ctx, cx - 1, cy - 4, 2, 7, PALETTE.suit.white);
      pxRect(ctx, cx - 2, cy - 2, 4, 4, color);
      pxRect(ctx, cx - 3, cy + 1, 6, 2, color);
      pxRect(ctx, cx - 1, cy + 3, 2, 2, PALETTE.accent.amber);
      break;
    case "research":
      // Beaker / flask icon
      pxRect(ctx, cx - 1, cy - 4, 2, 3, PALETTE.hull.bright);
      pxRect(ctx, cx - 3, cy - 1, 6, 4, color);
      pxRect(ctx, cx - 2, cy + 1, 4, 2, PALETTE.accent.cyanBright);
      break;
    case "projects":
      // Folder / mission file icon
      pxRect(ctx, cx - 4, cy - 3, 4, 1, color);
      pxRect(ctx, cx - 4, cy - 2, 8, 5, color);
      pxRect(ctx, cx - 3, cy - 1, 6, 3, PALETTE.suit.white, 0.75);
      break;
    case "writing":
      // Log page icon
      pxRect(ctx, cx - 3, cy - 4, 6, 8, PALETTE.accent.amberBright);
      pxRect(ctx, cx - 2, cy - 2, 4, 1, PALETTE.accent.amberDark);
      pxRect(ctx, cx - 2, cy, 4, 1, PALETTE.accent.amberDark);
      pxRect(ctx, cx - 2, cy + 2, 3, 1, PALETTE.accent.amberDark);
      break;
    case "experience":
      // Star / badge icon
      pxRect(ctx, cx - 1, cy - 4, 2, 8, color);
      pxRect(ctx, cx - 4, cy - 1, 8, 2, color);
      pxRect(ctx, cx - 2, cy - 2, 4, 4, PALETTE.suit.white, 0.85);
      break;
    case "gallery":
      // Framed picture icon
      pxRect(ctx, cx - 4, cy - 4, 8, 8, PALETTE.accent.amber);
      pxRect(ctx, cx - 3, cy - 3, 6, 6, PALETTE.hull.ink);
      pxRect(ctx, cx - 2, cy - 2, 4, 2, color);
      pxRect(ctx, cx - 2, cy, 2, 2, PALETTE.accent.cyanBright);
      pxRect(ctx, cx, cy, 2, 2, PALETTE.suit.white, 0.85);
      break;
    case "contact":
      // Signal dish / wave icon
      pxRect(ctx, cx - 3, cy + 1, 6, 2, color);
      pxRect(ctx, cx - 1, cy - 1, 2, 2, PALETTE.suit.white);
      pxRect(ctx, cx - 3, cy - 3, 2, 2, color);
      pxRect(ctx, cx + 1, cy - 3, 2, 2, color);
      break;
  }
}

export function drawStationTerminal(
  ctx: CanvasRenderingContext2D,
  station: Station,
  isNear: boolean,
  isVisited: boolean,
  now: number,
): void {
  const sx = Math.round(station.tx * TILE);
  const sy = station.floorTy * TILE;
  const pulse = 0.65 + 0.35 * Math.sin(now / 260);
  const bob = Math.round(Math.sin(now / 340) * 1.5);

  // Subtle floor pad glow
  pxRect(ctx, sx - 13, sy - 2, 26, 2, station.color, isNear ? 0.9 : 0.4);

  // Pedestal base + screen casing (22 x 26)
  outlinedBox(
    ctx,
    sx - 11,
    sy - 26,
    22,
    26,
    PALETTE.hull.mid,
    isNear ? PALETTE.accent.lime : station.color,
    PALETTE.hull.shadow,
  );
  // Keyboard / console shelf
  pxRect(ctx, sx - 12, sy - 11, 24, 4, PALETTE.hull.bevel);
  pxRect(ctx, sx - 10, sy - 10, 6, 2, PALETTE.accent.amber);
  pxRect(ctx, sx + 4, sy - 10, 6, 2, isVisited ? PALETTE.accent.lime : PALETTE.accent.coral);

  // Glowing screen bay
  pxRect(ctx, sx - 8, sy - 23, 16, 11, PALETTE.space.void);
  pxRect(ctx, sx - 7, sy - 22, 14, 9, station.color, 0.25 * pulse);

  // Floating hologram emblem above pedestal
  drawStationHologram(ctx, station.id, sx, sy - 33 + bob, station.color);

  // Visited checkmark pixel badge
  if (isVisited) {
    pxRect(ctx, sx + 6, sy - 28, 6, 6, PALETTE.hull.ink);
    pxRect(ctx, sx + 7, sy - 27, 4, 4, PALETTE.accent.lime);
  }
}

export function drawStationBubble(
  ctx: CanvasRenderingContext2D,
  station: Station,
  isTouch: boolean,
  now: number,
): void {
  const sx = Math.round(station.tx * TILE);
  const sy = station.floorTy * TILE;
  const label = `${isTouch ? "[USE]" : "[ENTER]"} ${station.shortLabel}`;
  const textW = measurePixelText(label, 1);
  const pillW = textW + 12;
  const pillH = 13;
  const bob = Math.round(Math.sin(now / 240));
  const px = sx - Math.round(pillW / 2);
  const py = sy - 58 + bob;

  const rim = Math.sin(now / 220) > 0 ? PALETTE.accent.lime : PALETTE.accent.amber;
  outlinedBox(ctx, px, py, pillW, pillH, PALETTE.ui.pillBg, rim, rim, PALETTE.hull.ink);

  // Pointer caret
  pxRect(ctx, sx - 2, py + pillH, 4, 2, rim);
  pxRect(ctx, sx - 1, py + pillH + 2, 2, 1, rim);

  const keyLen = isTouch ? 5 : 7;
  const keyText = label.slice(0, keyLen);
  const restText = label.slice(keyLen);
  const keyW = measurePixelText(keyText, 1);
  drawPixelText(ctx, keyText, px + 6, py + 4, PALETTE.accent.lime, 1);
  drawPixelText(ctx, restText, px + 6 + keyW + 1, py + 4, PALETTE.suit.white, 1);
}

export function drawAstronaut(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  now: number,
  showYouTag: boolean,
): void {
  const px = Math.round(player.x);
  const py = Math.round(player.y);
  const f = player.facing;

  // Ground shadow when on deck
  if (player.grounded) {
    pxRect(ctx, px - 5, py - 1, 10, 2, PALETTE.hull.ink, 0.45);
  }

  if (player.climbing) {
    const step = Math.floor(player.animPhase) % 2;
    // Helmet back view
    outlinedBox(ctx, px - 5, py - 21, 10, 9, PALETTE.suit.bright, PALETTE.suit.white, PALETTE.suit.shadow);
    pxRect(ctx, px - 3, py - 19, 6, 4, PALETTE.suit.mid);
    // Backpack + antenna + blinking LED
    outlinedBox(ctx, px - 4, py - 12, 8, 8, PALETTE.suit.packMid, PALETTE.hull.glint, PALETTE.suit.packDark);
    pxRect(ctx, px + 1, py - 10, 2, 2, Math.sin(now / 260) > 0 ? PALETTE.accent.lime : PALETTE.accent.emeraldDark);
    // Arms gripping rungs alternately
    pxRect(ctx, px - 7, py - 14 - step * 2, 3, 5, PALETTE.suit.bright);
    pxRect(ctx, px + 4, py - 16 + step * 2, 3, 5, PALETTE.suit.bright);
    // Boots climbing alternately
    pxRect(ctx, px - 4, py - 5 + step * 2, 3, 5, PALETTE.suit.mid);
    pxRect(ctx, px + 1, py - 3 - step * 2, 3, 5, PALETTE.suit.mid);
    return;
  }

  const running = player.grounded && Math.abs(player.vx) > 2;
  const frame = running ? Math.floor(player.animPhase) % 4 : 0;
  const bob = running ? (frame % 2 === 1 ? -1 : 0) : Math.sin(now / 520) > 0.65 ? -1 : 0;
  const y0 = py + bob;

  // Jetpack flame when boosting in air
  if (player.jetpacking || (!player.grounded && player.vy < -10)) {
    const flameH = 5 + (Math.floor(now / 55) % 4);
    const fx = px - f * 5;
    pxRect(ctx, fx - 1, y0 - 5, 3, flameH, PALETTE.suit.flameOuter);
    pxRect(ctx, fx, y0 - 5, 2, Math.max(2, flameH - 2), PALETTE.suit.flameMid);
    pxRect(ctx, fx, y0 - 5, 1, 2, PALETTE.suit.flameCore);
  }

  // Life-support backpack behind astronaut
  const packX = f === 1 ? px - 7 : px + 3;
  outlinedBox(ctx, packX, y0 - 13, 4, 9, PALETTE.suit.packMid, PALETTE.hull.glint, PALETTE.suit.packDark);
  pxRect(ctx, packX + 1, y0 - 16, 1, 3, PALETTE.hull.glint);
  pxRect(ctx, packX + 1, y0 - 11, 2, 2, Math.sin(now / 320) > 0 ? PALETTE.accent.lime : PALETTE.accent.emeraldDark);

  // Legs & boots
  if (!player.grounded) {
    pxRect(ctx, px - 4, y0 - 6, 3, 5, PALETTE.suit.mid);
    pxRect(ctx, px + 1, y0 - 7, 3, 5, PALETTE.suit.bright);
    pxRect(ctx, px - 4, y0 - 2, 3, 2, PALETTE.suit.packDark);
    pxRect(ctx, px + 1, y0 - 3, 3, 2, PALETTE.suit.packDark);
  } else if (running) {
    const stride = frame === 0 ? 1 : frame === 2 ? -1 : 0;
    pxRect(ctx, px - 4 + stride, y0 - 5, 3, 5, PALETTE.suit.mid);
    pxRect(ctx, px + 1 - stride, y0 - 5, 3, 5, PALETTE.suit.bright);
    pxRect(ctx, px - 4 + stride, y0 - 2, 3, 2, PALETTE.suit.packDark);
    pxRect(ctx, px + 1 - stride, y0 - 2, 3, 2, PALETTE.suit.packDark);
  } else {
    pxRect(ctx, px - 4, y0 - 5, 3, 5, PALETTE.suit.mid);
    pxRect(ctx, px + 1, y0 - 5, 3, 5, PALETTE.suit.bright);
    pxRect(ctx, px - 4, y0 - 2, 3, 2, PALETTE.suit.packDark);
    pxRect(ctx, px + 1, y0 - 2, 3, 2, PALETTE.suit.packDark);
  }

  // Torso suit + coral chest stripe + articulated front arm
  outlinedBox(ctx, px - 5, y0 - 13, 10, 9, PALETTE.suit.bright, PALETTE.suit.white, PALETTE.suit.shadow);
  pxRect(ctx, px - 4, y0 - 10, 8, 2, PALETTE.suit.trim);
  const armSwing = running ? (frame === 1 ? -1 : frame === 3 ? 1 : 0) : 0;
  pxRect(ctx, f === 1 ? px + 2 : px - 5, y0 - 12 + armSwing, 3, 6, PALETTE.suit.white);

  // Helmet + amber reflective visor
  outlinedBox(ctx, px - 5, y0 - 21, 10, 9, PALETTE.suit.bright, PALETTE.suit.white, PALETTE.suit.mid);
  const visorX = f === 1 ? px - 2 : px - 4;
  pxRect(ctx, visorX, y0 - 19, 6, 5, PALETTE.suit.visorDark);
  pxRect(ctx, visorX + (f === 1 ? 1 : 0), y0 - 18, 5, 4, PALETTE.suit.visorGold);
  // Crisp white visor glare pixel
  pxRect(ctx, visorX + (f === 1 ? 2 : 1), y0 - 18, 2, 1, PALETTE.suit.visorBright);

  // Optional "YOU" Ref-0 floating indicator tag during first few seconds
  if (showYouTag) {
    const tagW = 24;
    const tagX = px - 12;
    const tagY = y0 - 34;
    outlinedBox(ctx, tagX, tagY, tagW, 10, PALETTE.ui.pillBg, PALETTE.ui.pillBorder, PALETTE.hull.ink);
    pxRect(ctx, tagX + 3, tagY + 4, 2, 2, PALETTE.accent.lime);
    drawPixelText(ctx, "YOU", tagX + 8, tagY + 2, PALETTE.suit.white, 1);
  }
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  for (const p of particles) {
    const alpha = Math.max(0.15, Math.min(1, p.life / p.maxLife));
    pxRect(ctx, p.x, p.y, p.size, p.size, p.color, alpha);
  }
}

export function drawPixelRadar(
  ctx: CanvasRenderingContext2D,
  world: World,
  player: PlayerState,
  elevator: ElevatorState,
  visited: ReadonlySet<StationId>,
  view: { w: number; h: number },
  now: number,
): void {
  const r = view.w < 260 ? 18 : 22;
  const cx = view.w - r - 8;
  const cy = r + 8;

  // Stepped pixel circle disc + outer dark outline + bright green rim (Ref 4)
  for (let dy = -r - 1; dy <= r + 1; dy += 1) {
    for (let dx = -r - 1; dx <= r + 1; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > r + 1.2) continue;
      if (dist > r + 0.1) {
        pxRect(ctx, cx + dx, cy + dy, 1, 1, PALETTE.hull.ink);
      } else if (dist > r - 1.4) {
        pxRect(ctx, cx + dx, cy + dy, 1, 1, PALETTE.ui.radarRim);
      } else if (dist > r - 2.3) {
        pxRect(ctx, cx + dx, cy + dy, 1, 1, PALETTE.ui.radarRimDark);
      } else {
        const isGrid = (dx + r) % 6 === 0 || (dy + r) % 6 === 0;
        pxRect(ctx, cx + dx, cy + dy, 1, 1, isGrid ? PALETTE.ui.radarGrid : PALETTE.ui.radarBg);
      }
    }
  }

  // Rotating radar sweep wedge inside disc
  const sweepAngle = (now / 950) % (Math.PI * 2);
  for (let a = 0; a < 0.55; a += 0.12) {
    const ang = sweepAngle - a;
    for (let step = 3; step < r - 3; step += 2) {
      const rx = Math.round(Math.cos(ang) * step);
      const ry = Math.round(Math.sin(ang) * step);
      pxRect(ctx, cx + rx, cy + ry, 2, 2, PALETTE.ui.radarRim, 0.16 * (1 - a / 0.6));
    }
  }

  // Miniature ship blueprint centered inside radar
  const mapW = r * 1.45;
  const mapH = mapW * (WORLD_H / WORLD_W);
  const mx0 = Math.round(cx - mapW / 2);
  const my0 = Math.round(cy - mapH / 2);

  // Draw the 3 deck lines & 2 vertical shafts
  [11, 19, 27, 35].forEach((floorTy) => {
    const y = my0 + Math.round(((floorTy * TILE) / WORLD_H) * mapH);
    const x1 = mx0 + Math.round(((6 * TILE) / WORLD_W) * mapW);
    const x2 = mx0 + Math.round(((54 * TILE) / WORLD_W) * mapW);
    pxRect(ctx, x1, y, x2 - x1, 1, PALETTE.hull.glint, 0.55);
  });
  for (const shaft of world.shafts) {
    const x = mx0 + Math.round((((shaft.tx + 1) * TILE) / WORLD_W) * mapW);
    const y1 = my0 + Math.round(((11 * TILE) / WORLD_H) * mapH);
    const y2 = my0 + Math.round(((35 * TILE) / WORLD_H) * mapH);
    pxRect(ctx, x, y1, 1, y2 - y1, PALETTE.accent.orangeLight, 0.7);
  }
  // Center elevator shaft & cab indicator
  const ex = mx0 + Math.round((ELEVATOR_X / WORLD_W) * mapW);
  const ey1 = my0 + Math.round(((5 * TILE) / WORLD_H) * mapH);
  const ey2 = my0 + Math.round(((35 * TILE) / WORLD_H) * mapH);
  pxRect(ctx, ex, ey1, 1, ey2 - ey1, PALETTE.accent.cyan, 0.55);
  const cabDotY = my0 + Math.round(((elevator.cabY - 12) / WORLD_H) * mapH);
  pxRect(ctx, ex - 1, cabDotY, 3, 2, PALETTE.accent.cyanBright);

  // Station blips
  const blipOn = Math.sin(now / 260) > -0.2;
  for (const station of stations) {
    const bx = mx0 + Math.round(((station.tx * TILE) / WORLD_W) * mapW);
    const by = my0 + Math.round((((station.floorTy - 1) * TILE) / WORLD_H) * mapH);
    if (visited.has(station.id)) {
      pxRect(ctx, bx, by, 2, 2, PALETTE.ui.radarRim);
    } else if (blipOn) {
      pxRect(ctx, bx, by, 2, 2, station.color);
    }
  }

  // Live astronaut position blip
  const px = mx0 + Math.round((player.x / WORLD_W) * mapW);
  const py = my0 + Math.round(((player.y - 8) / WORLD_H) * mapH);
  pxRect(ctx, px - 1, py - 1, 3, 3, PALETTE.ui.radarPlayer);
  pxRect(ctx, px, py, 1, 1, PALETTE.suit.white);
}
