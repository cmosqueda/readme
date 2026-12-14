import { DECKS, EXHIBITS, HALLWAYS, ROOM_POSITIONS, ROOM_SIZE, TANK, pilotHeight, stationDetails, type Exhibit, type Fixture, type FlightDeck, type FlightDeckId, type Pilot, type Point } from "./flightDeck";
import { crewTint, RELATION_COLORS, type Npc } from "./crew";
import { PALETTE } from "./palette";
import { drawAstronaut, drawPixelText, drawSpaceBackdrop, measurePixelText } from "./sprites";

export const ROOM_VIEW = { width: 384, height: 256 };
type ViewSize = { width: number; height: number };
const { accent, floor, hull, space, suit, ui } = PALETTE;
const WINDOW = { x: 8.13, y: .5, width: 3.02, top: 42, bottom: 15 };

export function project(x: number, y: number, height = 0): Point {
  return { x: Math.round(171 + (x - y) * 14), y: Math.round(66 + (x + y) * 8 - height) };
}

export type Camera = Point & { zoom: number };

export function worldFromScreen(point: Point, camera: Camera, view: ViewSize): Point {
  const diagonal = ((point.x - view.width / 2) / camera.zoom + camera.x - 171) / 14;
  const depth = ((point.y - view.height / 2) / camera.zoom + camera.y - 66) / 8;
  return { x: (depth + diagonal) / 2, y: (depth - diagonal) / 2 };
}

export function exhibitAt(point: Point, camera: Camera, view: ViewSize) {
  return [...EXHIBITS].sort((a, b) => b.x + b.y - a.x - a.y).find((item) => {
    const foot = project(item.x, item.y);
    const dx = (point.x - view.width / 2) / camera.zoom + camera.x - foot.x;
    const dy = (point.y - view.height / 2) / camera.zoom + camera.y - foot.y;
    return Math.abs(dx) <= (item.width + item.depth) * 7 + 2 && dy >= -31 && dy <= 5;
  });
}

/** The crew member or pilot under a screen point, frontmost first. */
export function characterAt<T extends Point>(characters: T[], point: Point, camera: Camera, view: ViewSize): T | undefined {
  return [...characters].sort((a, b) => b.x + b.y - a.x - a.y).find((character) => {
    const foot = project(character.x, character.y);
    const dx = (point.x - view.width / 2) / camera.zoom + camera.x - foot.x;
    const dy = (point.y - view.height / 2) / camera.zoom + camera.y - foot.y;
    return Math.abs(dx) <= 10 && dy >= -32 && dy <= 4;
  });
}

function polygon(ctx: CanvasRenderingContext2D, color: string, points: Point[]) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
  ctx.closePath();
  ctx.fill();
}

function box(
  ctx: CanvasRenderingContext2D, x: number, y: number,
  width: number, depth: number, base: number, height: number,
  top: string, front: string, side: string,
) {
  const tip = base + height;
  const a = project(x, y, tip);
  const b = project(x + width, y, tip);
  const c = project(x + width, y + depth, tip);
  const d = project(x, y + depth, tip);
  const groundB = project(x + width, y, base);
  const groundC = project(x + width, y + depth, base);
  const groundD = project(x, y + depth, base);

  polygon(ctx, front, [d, c, groundC, groundD]);
  polygon(ctx, side, [b, c, groundC, groundB]);
  polygon(ctx, top, [a, b, c, d]);
}

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, top: number, bottom: number, color: string) {
  polygon(ctx, color, [project(x, y, top), project(x + width, y, top), project(x + width, y, bottom), project(x, y, bottom)]);
}

function pixel(ctx: CanvasRenderingContext2D, point: Point, width: number, height: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(point.x, point.y, width, height);
}

function shine(ctx: CanvasRenderingContext2D, point: Point, radius: number, color: string, alpha: number, squash = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(point.x, point.y);
  ctx.scale(1, squash);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.restore();
}

function drawFloor(ctx: CanvasRenderingContext2D, deck: FlightDeck) {
  box(ctx, 0, 0, ROOM_SIZE.width, ROOM_SIZE.depth, -12, 12, floor.beam, hull.dark, hull.shadow);
  box(ctx, 0, 0, ROOM_SIZE.width, ROOM_SIZE.depth, -7, 3, hull.panel, hull.bevel, hull.mid);
  box(ctx, .06, .06, ROOM_SIZE.width - .12, ROOM_SIZE.depth - .12, -2, 2, hull.dark, hull.glint, hull.panel);

  for (let y = 0; y < ROOM_SIZE.depth; y += 1) {
    for (let x = 0; x < ROOM_SIZE.width; x += 1) {
      const seed = x * 23 + y * 17 + x * y;
      const trim = x === 0 || y === 0 || x === ROOM_SIZE.width - 1 || y === ROOM_SIZE.depth - 1;
      const plate = trim ? floor.steelDark : seed % 5 === 0 ? hull.dark : floor.steelMid;
      box(ctx, x + .045, y + .045, .91, .91, 0, 1, plate, floor.beam, hull.shadow);
      const rivet = project(x + .19, y + .2, 1);
      pixel(ctx, rivet, 1, 1, trim ? floor.tread : hull.bevel);
      if (seed % 3 === 0) pixel(ctx, project(x + .7, y + .69, 1), 3, 1, hull.shadow);
      if (seed % 4 === 0) pixel(ctx, project(x + .19, y + .65, 1), 2, 1, hull.panel);
    }
  }

  for (let x = .65; x < 11.6; x += .6) {
    box(ctx, x, 8.52, .28, .14, 1, 1, x > 4.6 && x < 7.2 ? floor.hazardYellow : hull.bevel, hull.shadow, hull.ink);
    pixel(ctx, project(x + .12, 8.95, -6), 2, 1, hull.glint);
  }

  for (const y of [1.95, 2.28, 2.61]) {
    box(ctx, 5.72, y, .19, .13, 1, 1, deck.accent, hull.dark, hull.shadow);
  }
}

type WallSide = "north" | "west";

function drawWall(ctx: CanvasRenderingContext2D, deck: FlightDeck, side: WallSide) {
  const north = side === "north";
  const hasDoor = north ? ROOM_POSITIONS[deck.id].y > 0 : ROOM_POSITIONS[deck.id].x > 0;
  const gapStart = north ? 4.5 : 3.25;
  const gapEnd = north ? 7.5 : 5.75;
  const length = north ? ROOM_SIZE.width : ROOM_SIZE.depth;
  const ranges = hasDoor ? [[0, gapStart], [gapEnd, length]] : [[0, length]];

  for (const [start, end] of ranges) {
    if (north) {
      box(ctx, start, 0, end - start, .48, 0, 51, hull.panel, hull.dark, hull.shadow);
      box(ctx, start, .45, end - start, .12, 46, 4, hull.bevel, hull.mid, hull.dark);
    } else {
      box(ctx, 0, start, .46, end - start, 0, 49, hull.panel, hull.dark, hull.mid);
      box(ctx, .45, start, .12, end - start, 45, 4, hull.bevel, hull.mid, hull.dark);
    }
    for (const height of [8, 28]) {
      if (north) box(ctx, start + .05, .56, end - start - .1, .07, height, 2, hull.panel, hull.mid, hull.shadow);
      else box(ctx, .55, start + .05, .075, end - start - .1, height, 2, hull.panel, hull.mid, hull.shadow);
    }
  }

  for (let along = .6; along < length - .25; along += .9) {
    if (hasDoor && along >= gapStart - .1 && along <= gapEnd) continue;
    if (north) {
      box(ctx, along, .48, .075, .12, 2, 43, hull.bevel, hull.shadow, hull.mid);
      pixel(ctx, project(along + .09, .61, 42), 2, 2, hull.glint);
      pixel(ctx, project(along + .09, .61, 8), 2, 2, hull.bevel);
    } else {
      box(ctx, .48, along, .1, .08, 2, 43, hull.bevel, hull.mid, hull.shadow);
      pixel(ctx, project(.6, along + .12, 39), 2, 2, hull.glint);
      pixel(ctx, project(.6, along + .12, 7), 2, 2, hull.bevel);
    }
  }

  for (const along of north ? [1.05, 3.13, 7.65, 10.84] : [1.25, 2.6, 6.35, 8.12]) {
    if (north) {
      box(ctx, along, .55, .65, .29, 39, 4, hull.glint, hull.mid, hull.shadow);
      box(ctx, along + .06, .83, .53, .09, 39, 1, suit.white, deck.accent, hull.dark);
    } else {
      box(ctx, .54, along, .27, .62, 37, 4, hull.glint, hull.mid, hull.shadow);
      box(ctx, .81, along + .08, .05, .46, 37, 1, suit.white, deck.accent, hull.dark);
    }
  }
}

function drawWindow(ctx: CanvasRenderingContext2D, elapsed: number, deck: FlightDeck) {
  const { x, y, width, top, bottom } = WINDOW;
  panel(ctx, x - .14, y + .31, width + .28, top + 1, bottom - 2, hull.ink);
  panel(ctx, x - .07, y + .32, width + .14, top, bottom, hull.bevel);
  panel(ctx, x, y + .33, width, top - 2, bottom + 2, space.void);
  panel(ctx, x, y + .34, width, bottom + 10, bottom + 2, space.nebula);

  for (let star = 0; star < 15; star += 1) {
    const along = ((star * .49 + elapsed * .00011) % (width - .21)) + .11;
    const height = bottom + 4 + (star * 7) % 19;
    pixel(ctx, project(x + along, y + .35, height), 1, 1, star % 5 === 0 ? space.starBright : space.starMid);
  }

  for (const start of [x + .28, x + .46, x + 1.84]) {
    const glare = [project(start, y + .37, top - 4), project(start + .11, y + .37, top - 4),
      project(start + .62, y + .37, bottom + 3), project(start + .53, y + .37, bottom + 3)];
    ctx.globalAlpha = .34;
    polygon(ctx, hull.bevel, glare);
    ctx.globalAlpha = 1;
  }
  if (deck.id === "research") panel(ctx, x + 1.45, y + .4, .09, top - 2, bottom + 2, hull.panel);
  for (const location of [x - .055, x + width + .035]) {
    pixel(ctx, project(location, y + .39, top - 1), 2, 2, hull.glint);
    pixel(ctx, project(location, y + .39, bottom + 2), 2, 2, hull.glint);
  }
}

function drawCrate(ctx: CanvasRenderingContext2D, crate: Fixture) {
  const { width, depth } = crate;
  const x = crate.x - width / 2;
  const y = crate.y - depth / 2;
  box(ctx, x, y, width, depth, 0, 13, hull.bevel, hull.mid, hull.dark);
  box(ctx, x + .08, y + .08, width - .16, depth - .16, 13, 1, hull.panel, hull.glint, hull.bevel);
  for (const strap of [x + .11, x + width - .2]) {
    box(ctx, strap, y, .095, depth, 0, 14.5, hull.glint, hull.panel, hull.shadow);
  }
  panel(ctx, x + .25, y + depth + .025, .21, 8.5, 5, accent.amber);
}

function drawGalleryFrames(ctx: CanvasRenderingContext2D) {
  const colors = [accent.cyan, accent.indigo, accent.sky];
  colors.forEach((color, index) => {
    const x = 1.02 + index * 1.14;
    panel(ctx, x, .72, .88, 40, 14, hull.ink);
    panel(ctx, x + .05, .74, .79, 38.5, 15.5, hull.bevel);
    panel(ctx, x + .13, .75, .63, 35.5, 18.5, space.deep);
    panel(ctx, x + .2, .76, .5, 29, 19, color);
    panel(ctx, x + .31, .77, .22, 33, 25, accent.amberBright);
    pixel(ctx, project(x + .22, .78, 12.5), 6, 1, hull.glint);
  });
}

function drawConsole(ctx: CanvasRenderingContext2D, station: FlightDeck["consoles"][number], elapsed: number, active: boolean, visited: boolean) {
  const { x, y, width, depth } = station;
  const color = active ? accent.amberBright : visited ? accent.lime : stationDetails[station.id].color;
  box(ctx, x - width / 2, y - depth / 2, width, depth, 0, 18, hull.panel, hull.dark, hull.shadow);
  box(ctx, x - width / 2, y - depth / 2, width, depth, 13, 3, hull.glint, hull.panel, hull.mid);
  box(ctx, x - width * .42, y - depth * .45, width * .84, depth * .29, 18, 9, hull.bevel, hull.panel, hull.dark);
  panel(ctx, x - width * .35, y - depth * .13, width * .7, 24.5, 18.5, space.void);
  panel(ctx, x - width * .24, y - depth * .12, width * .49, 22.7, 20.6, color);
  panel(ctx, x - width * .29, y + depth * .51, width * .56, 10.5, 8.5, color);
  box(ctx, x - .24, y + .11, .45, .11, 18.2, 1, hull.bright, hull.mid, hull.shadow);

  for (let i = 0; i < 3; i += 1) {
    const lit = Math.floor(elapsed / 160) % 3 === i;
    pixel(ctx, project(x - .26 + i * .2, y + .22, 19.5), 2, 1, lit ? color : hull.bevel);
  }
  if (active) {
    const marker = project(x, y, 41 + Math.sin(elapsed / 160) * 2.2);
    pixel(ctx, { x: marker.x - 3, y: marker.y - 2 }, 7, 2, color);
    pixel(ctx, { x: marker.x - 2, y: marker.y }, 5, 1, color);
    pixel(ctx, { x: marker.x - 1, y: marker.y + 1 }, 3, 1, color);
  }
}

function drawAquarium(ctx: CanvasRenderingContext2D, elapsed: number, active: boolean) {
  const { x, y, width, depth } = TANK;
  const left = x - width / 2;
  const rear = y - depth / 2;
  box(ctx, left, rear, width, depth, 0, 9, hull.panel, hull.mid, hull.dark);
  box(ctx, left + .08, rear + .09, width - .16, depth - .18, 9, 18, "#399db0", "#15546e", "#0e394e");
  box(ctx, left + .14, rear + .16, width - .28, depth - .32, 26, 1, "#236b85", accent.cyanDark, hull.panel);
  for (let leaf = 0; leaf < 5; leaf += 1) {
    const sway = Math.sin(elapsed / 390 + leaf) * .09;
    box(ctx, left + .22 + leaf * .36, rear + depth - .31, .11 + sway, .14, 9, 4 + (leaf % 3) * 3, accent.emeraldBright, accent.emeraldDark, "#075947");
  }
  for (let fish = 0; fish < 4; fish += 1) {
    const phase = elapsed / (650 + fish * 150) + fish * 2.1;
    const position = project(x + Math.sin(phase) * .74, y + .54, 16.5 + Math.cos(phase + fish) * 4.8);
    const color = [accent.amber, accent.sky, accent.cyanBright, accent.lime][fish];
    pixel(ctx, position, 4, 2, color);
    pixel(ctx, { x: position.x + (Math.cos(phase) > 0 ? -1 : 4), y: position.y - 1 }, 1, 2, color);
  }
  for (let bubble = 0; bubble < 4; bubble += 1) {
    const position = project(left + .34 + bubble * .38, y + .57, 11 + (bubble * 5 + elapsed / 88) % 15);
    pixel(ctx, position, 1, 1, accent.cyanBright);
  }
  box(ctx, left - .03, rear - .04, width + .06, depth + .08, 27, 2, hull.bevel, active ? accent.cyanBright : accent.cyanDark, hull.dark);
  for (const post of [left + .03, left + width - .11]) {
    box(ctx, post, rear + depth - .07, .08, .06, 8, 19, hull.glint, hull.bevel, hull.shadow);
  }
}

function drawPilot(ctx: CanvasRenderingContext2D, pilot: Pilot, elapsed: number, reduceMotion: boolean) {
  const ground = project(pilot.x, pilot.y);
  const lift = pilotHeight(pilot);
  ctx.globalAlpha = .48 - lift / 80;
  pixel(ctx, { x: ground.x - 6, y: ground.y - 1 }, 12, 3, hull.ink);
  ctx.globalAlpha = 1;

  drawAstronaut(ctx, {
    x: ground.x, y: ground.y - lift, facing: pilot.facing, moving: pilot.moving,
    grounded: lift < 1, jetpacking: pilot.boost > 0 && !reduceMotion, animPhase: pilot.stride,
  }, elapsed);
}

function drawBanner(ctx: CanvasRenderingContext2D, deck: FlightDeck, point: Point) {
  const label = deck.name.toUpperCase();
  const w = measurePixelText(label) + 21;
  const x = Math.round(point.x - w / 2);
  const y = Math.max(2, Math.round(point.y));
  pixel(ctx, { x, y }, w, 13, hull.ink);
  pixel(ctx, { x: x + 1, y: y + 1 }, w - 2, 11, hull.panel);
  pixel(ctx, { x: x + 2, y: y + 2 }, w - 4, 9, ui.pillBg);
  pixel(ctx, { x: x + 5, y: y + 5 }, 4, 3, deck.accent);
  drawPixelText(ctx, label, x + 12, y + 4, suit.white);
}

function drawCrewMember(ctx: CanvasRenderingContext2D, npc: Npc, position: Point, elapsed: number) {
  // Room actors are drawn inside a translated room layer, so use coordinates local to that room.
  const foot = project(npc.x - position.x, npc.y - position.y);
  drawAstronaut(ctx, {
    x: foot.x, y: foot.y, facing: npc.facing, moving: npc.moving && elapsed > 0,
    grounded: true, jetpacking: false, animPhase: npc.stride, tint: crewTint(npc),
  }, elapsed && elapsed + npc.seed % 3000);
}

// Tags sit above the head and grow with the camera, so zooming in makes them easier to read.
function drawNameTag(ctx: CanvasRenderingContext2D, name: string, head: Point, size: number, color: string) {
  const width = measurePixelText(name) + 6;
  const x = -Math.round(width / 2);
  ctx.save();
  ctx.translate(Math.round(head.x), Math.round(head.y));
  ctx.scale(size, size);
  ctx.globalAlpha = .85;
  pixel(ctx, { x, y: -9 }, width, 9, ui.pillBg);
  ctx.globalAlpha = 1;
  pixel(ctx, { x, y: 0 }, width, 1, color);
  drawPixelText(ctx, name, x + 3, -7, suit.white);
  ctx.restore();
}

function drawHallwayRail(ctx: CanvasRenderingContext2D, hall: Fixture, farEdge: boolean) {
  const { x, y, width, depth } = hall;
  const thickness = .08;
  if (width > depth) {
    box(ctx, x, y + (farEdge ? depth - thickness : 0), width, thickness, 0, 4, hull.glint, hull.mid, hull.dark);
  } else {
    box(ctx, x + (farEdge ? width - thickness : 0), y, thickness, depth, 0, 4, hull.glint, hull.mid, hull.dark);
  }
}

function drawHallways(ctx: CanvasRenderingContext2D, time: number, pilot: Pilot, mask: CanvasRenderingContext2D | null) {
  for (const hall of HALLWAYS) {
    const { x, y, width, depth } = hall;
    box(ctx, x, y, width, depth, -10, 10, floor.steelDark, hull.mid, hull.shadow);
    const horizontal = width > depth;
    const length = horizontal ? width : depth;
    for (let step = .15; step < length - .12; step += .43) {
      const color = Math.floor(step / .43) % 2 ? hull.panel : hull.bevel;
      if (horizontal) {
        box(ctx, x + step, y + .065, .19, depth - .13, 0, 1, color, hull.dark, hull.shadow);
      } else {
        box(ctx, x + .065, y + step, width - .13, .19, 0, 1, color, hull.dark, hull.shadow);
      }
    }
    for (const end of [0, 1]) {
      if (horizontal) {
        box(ctx, x + end * (width - .26), y + .02, .26, depth - .04, 1, 1, floor.hazardYellow, hull.dark, hull.shadow);
      } else {
        box(ctx, x + .02, y + end * (depth - .26), width - .04, .26, 1, 1, floor.hazardYellow, hull.dark, hull.shadow);
      }
    }
    const pilotAcross = horizontal ? pilot.y : pilot.x;
    const railStart = horizontal ? y : x;
    const span = horizontal ? depth : width;
    for (const farEdge of [false, true]) {
      drawHallwayRail(ctx, hall, farEdge);
      // A rail can hide the pilot’s boots just like the taller bulkheads can hide the sprite.
      if (mask && pilotAcross < railStart + (farEdge ? span - .08 : 0)) {
        drawHallwayRail(mask, hall, farEdge);
      }
    }
    for (let step = 0; step < 5; step += 1) {
      const along = .34 + .77 * step;
      const color = Math.floor(time / 115) % 5 === step ? accent.cyanBright : accent.cyanDark;
      pixel(ctx, horizontal ? project(x + along, y + depth / 2, 1) : project(x + width / 2, y + along, 1), 2, 1, color);
    }
  }
}

const roomOrder: FlightDeckId[] = ["central", "bio", "research", "gallery"];

type RoomFrame = {
  pilot: Pilot;
  camera: Camera;
  near: Exhibit | null;
  visited: ReadonlySet<Exhibit>;
  elapsed: number;
  target: Point | null;
  reduceMotion: boolean;
  crew: Npc[];
  captain: string;
};

export function createRoomRenderer(ctx: CanvasRenderingContext2D) {
  const rooms = new Map<FlightDeckId, { floor: HTMLCanvasElement; north: HTMLCanvasElement; west: HTMLCanvasElement }>();
  const playerLayer = document.createElement("canvas");
  playerLayer.width = 36;
  playerLayer.height = 48;
  const playerContext = playerLayer.getContext("2d");

  function layer(draw: (context: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement("canvas");
    canvas.width = ROOM_VIEW.width;
    canvas.height = ROOM_VIEW.height;
    const context = canvas.getContext("2d");
    if (context) draw(context);
    return canvas;
  }

  function backdrop(deck: FlightDeck) {
    const cached = rooms.get(deck.id);
    if (cached) return cached;
    const layers = {
      floor: layer((context) => drawFloor(context, deck)),
      north: layer((context) => {
        drawWall(context, deck, "north");
        if (deck.id === "gallery") drawGalleryFrames(context);
      }),
      west: layer((context) => drawWall(context, deck, "west")),
    };
    rooms.set(deck.id, layers);
    return layers;
  }

  return ({ pilot, camera, near, visited, elapsed, target, reduceMotion, crew, captain }: RoomFrame) => {
    const view = { w: ctx.canvas.width, h: ctx.canvas.height };
    const time = reduceMotion ? 0 : elapsed;
    const parallax = reduceMotion ? { x: 0, y: 0 } : { x: (camera.x - 170) * .14, y: (camera.y - 125) * .12 };
    const ground = project(pilot.x, pilot.y);
    const spriteLeft = ground.x - 18;
    const spriteTop = ground.y - 42;
    ctx.imageSmoothingEnabled = false;
    drawSpaceBackdrop(ctx, parallax, view, time);
    ctx.save();
    ctx.translate(Math.round(view.w / 2 - camera.x * camera.zoom), Math.round(view.h / 2 - camera.y * camera.zoom));
    ctx.scale(camera.zoom, camera.zoom);
    if (playerContext) {
      playerContext.clearRect(0, 0, playerLayer.width, playerLayer.height);
      playerContext.save();
      playerContext.translate(-spriteLeft, -spriteTop);
      drawPilot(playerContext, pilot, time, reduceMotion);
      // Mirror the rendered foreground geometry onto the sprite mask so doorway gaps remain clear.
      playerContext.globalCompositeOperation = "destination-out";
    }
    drawHallways(ctx, time, pilot, playerContext);

    for (const id of roomOrder) {
      const deck = DECKS[id];
      const position = ROOM_POSITIONS[id];
      const offset = project(position.x, position.y, 0);
      const left = offset.x - 171;
      const top = offset.y - 66;
      const room = backdrop(deck);
      ctx.save();
      ctx.translate(left, top);
      ctx.drawImage(room.floor, 0, 0);
      ctx.drawImage(room.north, 0, 0);
      ctx.drawImage(room.west, 0, 0);
      if (playerContext) {
        if (pilot.y < position.y + .48) playerContext.drawImage(room.north, left, top);
        if (pilot.x < position.x + .46) playerContext.drawImage(room.west, left, top);
      }
      drawWindow(ctx, time, deck);
      const lit = .14 + Math.sin(time / 620) * .025;
      for (const station of deck.consoles) {
        shine(ctx, project(station.x, station.y), 30, stationDetails[station.id].color, near === station.id ? .31 : lit, .47);
      }
      if (id === "bio") shine(ctx, project(TANK.x, TANK.y), 36, accent.cyan, .24, .48);

      const actors = [
        ...deck.crates.map((crate) => ({ point: crate, depth: crate.x + crate.y + crate.depth / 2, draw: (context: CanvasRenderingContext2D) => drawCrate(context, crate) })),
        ...deck.consoles.map((station) => ({
          point: station,
          depth: station.x + station.y + .34,
          draw: (context: CanvasRenderingContext2D) => drawConsole(context, station, time, near === station.id, visited.has(station.id)),
        })),
      ];
      if (id === "bio") actors.push({ point: TANK, depth: TANK.x + TANK.y + .76, draw: (context) => drawAquarium(context, time, near === "aquarium") });
      for (const npc of crew) {
        if (npc.room !== id) continue;
        const point = { x: npc.x - position.x, y: npc.y - position.y, width: 0, depth: 0 };
        actors.push({ point, depth: point.x + point.y, draw: (context) => drawCrewMember(context, npc, position, time) });
      }
      for (const actor of actors.sort((a, b) => a.depth - b.depth)) {
        actor.draw(ctx);
        const foot = project(position.x + actor.point.x, position.y + actor.point.y);
        if (playerContext && Math.abs(foot.x - ground.x) < 48 && Math.abs(foot.y - ground.y) < 48 &&
            position.x + position.y + actor.depth > pilot.x + pilot.y) {
          playerContext.save();
          playerContext.translate(left, top);
          actor.draw(playerContext);
          playerContext.restore();
        }
      }
      ctx.restore();
    }
    if (target) {
      const marker = project(target.x, target.y, 1);
      polygon(ctx, accent.cyanBright, [
        { x: marker.x, y: marker.y - 4 }, { x: marker.x + 7, y: marker.y },
        { x: marker.x, y: marker.y + 4 }, { x: marker.x - 7, y: marker.y },
      ]);
    }
    if (playerContext) {
      playerContext.restore();
      ctx.drawImage(playerLayer, spriteLeft, spriteTop);
    }
    ctx.restore();
    const onScreen = (foot: Point, lift: number) => ({
      x: view.w / 2 + (foot.x - camera.x) * camera.zoom,
      y: view.h / 2 + (foot.y - lift - camera.y) * camera.zoom,
    });
    if (camera.zoom >= .64) {
      const size = Math.max(1, camera.zoom);
      for (const npc of [...crew].sort((a, b) => a.x + a.y - b.x - b.y)) {
        const tag = onScreen(project(npc.x, npc.y), 23);
        if (tag.x > -60 && tag.x < view.w + 60 && tag.y > -12 && tag.y < view.h) drawNameTag(ctx, npc.login, tag, size, RELATION_COLORS[npc.relation]);
      }
      drawNameTag(ctx, captain, onScreen(ground, 23 + pilotHeight(pilot)), size, accent.cyanBright);
    }
    if (camera.zoom < .64) {
      for (const id of roomOrder) {
        const origin = ROOM_POSITIONS[id];
        const anchor = project(origin.x, origin.y, 63);
        drawBanner(ctx, DECKS[id], {
          x: view.w / 2 + (anchor.x - camera.x) * camera.zoom,
          y: view.h / 2 + (anchor.y - camera.y) * camera.zoom,
        });
      }
    }
  };
}
