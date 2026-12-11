import { PALETTE } from "./palette";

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

  // Distant ringed blue planet (top-right parallax)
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

type AstronautSprite = { x: number; y: number; facing: -1 | 1; grounded: boolean;
  moving: boolean; jetpacking: boolean; animPhase: number };

export function drawAstronaut(
  ctx: CanvasRenderingContext2D,
  player: AstronautSprite,
  now: number,
): void {
  const px = Math.round(player.x);
  const py = Math.round(player.y);
  const f = player.facing;

  // Ground shadow when on deck
  if (player.grounded) {
    pxRect(ctx, px - 5, py - 1, 10, 2, PALETTE.hull.ink, 0.45);
  }

  const running = player.grounded && player.moving;
  const frame = running ? Math.floor(player.animPhase) % 4 : 0;
  const bob = running ? (frame % 2 === 1 ? -1 : 0) : Math.sin(now / 520) > 0.65 ? -1 : 0;
  const y0 = py + bob;

  // Jetpack flame when boosting in air
  if (player.jetpacking) {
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

  // Torso suit, blue chest stripe, and articulated front arm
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

}
