import { PALETTE } from "./palette";

export const TILE = 16;
export const GRID_W = 60;
export const GRID_H = 38;
export const WORLD_W = GRID_W * TILE;
export const WORLD_H = GRID_H * TILE;

export const TILE_SPACE = 0;
export const TILE_AIR = 1;
export const TILE_SOLID = 2;
export const TILE_LADDER = 3;
export const TILE_LADDER_HATCH = 4;
export const TILE_DOOR = 5;

export const PLAYER_HALF_W = 5;
export const PLAYER_H = 20;

// Deck 0 is the art gallery basement; decks 1-3 are the original three levels.
export type DeckId = 0 | 1 | 2 | 3;

export const DECK_FLOORS = [11 * TILE, 19 * TILE, 27 * TILE, 35 * TILE] as const;

export const ELEVATOR_X = 30 * TILE;
export const ELEVATOR_HALF_W = 20;

export type ElevatorPhase = "idle" | "closing" | "moving" | "opening";

export type ElevatorState = {
  cabY: number;
  deck: DeckId;
  targetDeck: DeckId;
  phase: ElevatorPhase;
  phaseTimer: number;
  riding: boolean;
};

export type StationId =
  | "about"
  | "research"
  | "projects"
  | "experience"
  | "writing"
  | "contact"
  | "gallery";

export type Station = {
  id: StationId;
  tx: number;
  floorTy: number;
  deck: DeckId;
  roomId: string;
  label: string;
  shortLabel: string;
  hint: string;
  color: string;
};

export type FloorStyle = "grate" | "bridge" | "airlock" | "lounge" | "bio" | "copper" | "gallery";

export type Room = {
  id: string;
  name: string;
  deck: DeckId;
  x: number;
  y: number;
  w: number;
  h: number;
  wallTint: string;
  floorStyle: FloorStyle;
  accent: string;
  stationId: StationId;
};

export type AirlockDoor = {
  id: string;
  tx: number;
  topTy: number;
  floorTy: number;
  deck: DeckId;
};

export type LadderShaft = {
  id: string;
  tx: number;
  widthTiles: number;
  topFloorTy: number;
  bottomFloorTy: number;
};

export type WindowStyle = "porthole" | "panoramic" | "dome" | "bridge";

export type WindowDef = {
  tx: number;
  ty: number;
  wTiles: number;
  hTiles: number;
  style: WindowStyle;
  roomId: string;
};

export type DecorKind =
  | "lab-tanks"
  | "lab-desk"
  | "med-cabinet"
  | "light-pillar"
  | "pipe-elbow"
  | "airlock-hatch"
  | "eva-bay"
  | "wall-terminal"
  | "bridge-console"
  | "captain-chair"
  | "holo-radar"
  | "orange-sofa"
  | "coffee-table"
  | "bookshelf"
  | "potted-plant"
  | "floor-lamp"
  | "coffee-bar"
  | "hydro-bed"
  | "bio-tree"
  | "grow-rack"
  | "plasma-core"
  | "crate-stack"
  | "fire-ext"
  | "comms-rig"
  | "art-frame"
  | "art-screen"
  | "gallery-bench"
  | "sculpture";

export type DecorItem = {
  kind: DecorKind;
  x: number;
  floorY: number;
  roomId: string;
  variant?: number;
  /** Art frames/screens: left edge `x`, size in world px. */
  w?: number;
  h?: number;
};

export type PlayerState = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: -1 | 1;
  grounded: boolean;
  climbing: boolean;
  jetpacking: boolean;
  jetpackFuel: number;
  coyoteTimer: number;
  jumpBuffer: number;
  animPhase: number;
  stepDustTimer: number;
};

export type MoveInput = {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpPressed: boolean;
  jumpHeld: boolean;
};

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
};

export type GameSoundEvent =
  | "step"
  | "ladder"
  | "jump"
  | "land"
  | "jetpack"
  | "lift-start"
  | "lift-arrive";

export type World = {
  grid: Uint8Array;
  spawn: { x: number; y: number };
  doors: AirlockDoor[];
  shafts: LadderShaft[];
  windows: WindowDef[];
  decor: DecorItem[];
};

export const rooms: Room[] = [
  {
    id: "research-lab",
    name: "RESEARCH LAB",
    deck: 3,
    x: 6,
    y: 5,
    w: 23,
    h: 6,
    wallTint: "#16263a",
    floorStyle: "grate",
    accent: PALETTE.accent.cyan,
    stationId: "research",
  },
  {
    id: "cockpit",
    name: "BRIDGE",
    deck: 3,
    x: 31,
    y: 5,
    w: 23,
    h: 6,
    wallTint: "#1d1a33",
    floorStyle: "bridge",
    accent: PALETTE.accent.coral,
    stationId: "projects",
  },
  {
    id: "hub",
    name: "CENTRAL DECK",
    deck: 2,
    x: 6,
    y: 13,
    w: 23,
    h: 6,
    wallTint: "#1b2436",
    floorStyle: "airlock",
    accent: PALETTE.accent.orangeLight,
    stationId: "about",
  },
  {
    id: "lounge",
    name: "CREW LOUNGE",
    deck: 2,
    x: 31,
    y: 13,
    w: 23,
    h: 6,
    wallTint: "#251f33",
    floorStyle: "lounge",
    accent: PALETTE.accent.amber,
    stationId: "writing",
  },
  {
    id: "bio-dome",
    name: "HYDRO BIO-DOME",
    deck: 1,
    x: 6,
    y: 21,
    w: 23,
    h: 6,
    wallTint: "#132927",
    floorStyle: "bio",
    accent: PALETTE.accent.emerald,
    stationId: "experience",
  },
  {
    id: "engine-bay",
    name: "ENGINE & COMMS",
    deck: 1,
    x: 31,
    y: 21,
    w: 23,
    h: 6,
    wallTint: "#231d2b",
    floorStyle: "copper",
    accent: PALETTE.accent.orangeLight,
    stationId: "contact",
  },
  {
    id: "gallery-west",
    name: "ART GALLERY",
    deck: 0,
    x: 6,
    y: 29,
    w: 23,
    h: 6,
    wallTint: "#1f1730",
    floorStyle: "gallery",
    accent: PALETTE.accent.violet,
    stationId: "gallery",
  },
  {
    id: "gallery-east",
    name: "EXHIBITION HALL",
    deck: 0,
    x: 31,
    y: 29,
    w: 23,
    h: 6,
    wallTint: "#181a31",
    floorStyle: "gallery",
    accent: PALETTE.accent.violet,
    stationId: "gallery",
  },
];

export const stations: Station[] = [
  {
    id: "about",
    tx: 14.5,
    floorTy: 19,
    deck: 2,
    roomId: "hub",
    label: "MISSION BRIEF",
    shortLabel: "BRIEF",
    hint: "About Rocket Puncher",
    color: PALETTE.accent.orangeLight,
  },
  {
    id: "research",
    tx: 15.5,
    floorTy: 11,
    deck: 3,
    roomId: "research-lab",
    label: "RESEARCH TERMINAL",
    shortLabel: "RESEARCH",
    hint: "Workflow approach",
    color: PALETTE.accent.cyan,
  },
  {
    id: "projects",
    tx: 44.5,
    floorTy: 11,
    deck: 3,
    roomId: "cockpit",
    label: "MISSION ARCHIVE",
    shortLabel: "ARCHIVE",
    hint: "Projects and case studies",
    color: PALETTE.accent.coral,
  },
  {
    id: "writing",
    tx: 43.5,
    floorTy: 19,
    deck: 2,
    roomId: "lounge",
    label: "FIELD NOTES",
    shortLabel: "NOTES",
    hint: "Writing and articles",
    color: PALETTE.accent.amber,
  },
  {
    id: "experience",
    tx: 15.5,
    floorTy: 27,
    deck: 1,
    roomId: "bio-dome",
    label: "FLIGHT LOG",
    shortLabel: "LOG",
    hint: "Experience and roles",
    color: PALETTE.accent.emerald,
  },
  {
    id: "contact",
    tx: 43.5,
    floorTy: 27,
    deck: 1,
    roomId: "engine-bay",
    label: "COMMS RELAY",
    shortLabel: "COMMS",
    hint: "Direct transmissions and links",
    color: PALETTE.accent.orangeLight,
  },
  {
    id: "gallery",
    tx: 15.5,
    floorTy: 35,
    deck: 0,
    roomId: "gallery-west",
    label: "GALLERY KIOSK",
    shortLabel: "GALLERY",
    hint: "Art gallery and creative works",
    color: PALETTE.accent.violet,
  },
];

const doors: AirlockDoor[] = [
  { id: "door-deck-3", tx: 29, topTy: 8, floorTy: 11, deck: 3 },
  { id: "door-deck-2", tx: 29, topTy: 16, floorTy: 19, deck: 2 },
  { id: "door-deck-1", tx: 29, topTy: 24, floorTy: 27, deck: 1 },
  { id: "door-deck-0", tx: 29, topTy: 32, floorTy: 35, deck: 0 },
];

const shafts: LadderShaft[] = [
  { id: "port-shaft", tx: 26, widthTiles: 2, topFloorTy: 11, bottomFloorTy: 35 },
  { id: "starboard-shaft", tx: 34, widthTiles: 2, topFloorTy: 11, bottomFloorTy: 35 },
];

const windows: WindowDef[] = [
  { tx: 11, ty: 6, wTiles: 7, hTiles: 2, style: "panoramic", roomId: "research-lab" },
  { tx: 21, ty: 6, wTiles: 3, hTiles: 2, style: "porthole", roomId: "research-lab" },

  { tx: 37, ty: 6, wTiles: 3, hTiles: 2, style: "porthole", roomId: "cockpit" },
  { tx: 42, ty: 6, wTiles: 10, hTiles: 4, style: "bridge", roomId: "cockpit" },

  { tx: 17, ty: 14, wTiles: 4, hTiles: 2, style: "porthole", roomId: "hub" },
  { tx: 22, ty: 14, wTiles: 3, hTiles: 2, style: "porthole", roomId: "hub" },

  { tx: 38, ty: 14, wTiles: 8, hTiles: 2, style: "panoramic", roomId: "lounge" },
  { tx: 48, ty: 14, wTiles: 3, hTiles: 2, style: "porthole", roomId: "lounge" },

  { tx: 8, ty: 22, wTiles: 7, hTiles: 3, style: "dome", roomId: "bio-dome" },
  { tx: 17, ty: 22, wTiles: 7, hTiles: 3, style: "dome", roomId: "bio-dome" },

  { tx: 37, ty: 22, wTiles: 4, hTiles: 2, style: "porthole", roomId: "engine-bay" },
  { tx: 47, ty: 22, wTiles: 4, hTiles: 2, style: "porthole", roomId: "engine-bay" },
];

const decor: DecorItem[] = [
  // Research Lab (Deck 3, floorY = 176)
  { kind: "lab-tanks", x: 118, floorY: 176, roomId: "research-lab" },
  { kind: "lab-desk", x: 176, floorY: 176, roomId: "research-lab" },
  { kind: "med-cabinet", x: 304, floorY: 176, roomId: "research-lab" },
  { kind: "light-pillar", x: 344, floorY: 176, roomId: "research-lab" },
  { kind: "wall-terminal", x: 378, floorY: 176, roomId: "research-lab" },
  { kind: "crate-stack", x: 400, floorY: 176, roomId: "research-lab" },

  // Bridge (Deck 3, floorY = 176)
  { kind: "fire-ext", x: 516, floorY: 176, roomId: "cockpit" },
  { kind: "holo-radar", x: 598, floorY: 176, roomId: "cockpit" },
  { kind: "captain-chair", x: 644, floorY: 176, roomId: "cockpit" },
  { kind: "bridge-console", x: 774, floorY: 176, roomId: "cockpit" },
  { kind: "captain-chair", x: 826, floorY: 176, roomId: "cockpit", variant: 1 },

  // Central Deck (Deck 2, floorY = 304)
  { kind: "pipe-elbow", x: 118, floorY: 304, roomId: "hub" },
  { kind: "light-pillar", x: 148, floorY: 304, roomId: "hub" },
  { kind: "airlock-hatch", x: 184, floorY: 304, roomId: "hub" },
  { kind: "eva-bay", x: 326, floorY: 304, roomId: "hub" },
  { kind: "wall-terminal", x: 372, floorY: 304, roomId: "hub" },
  { kind: "light-pillar", x: 398, floorY: 304, roomId: "hub" },

  // Crew Lounge (Deck 2, floorY = 304)
  { kind: "coffee-bar", x: 598, floorY: 304, roomId: "lounge" },
  { kind: "floor-lamp", x: 644, floorY: 304, roomId: "lounge" },
  { kind: "orange-sofa", x: 742, floorY: 304, roomId: "lounge" },
  { kind: "coffee-table", x: 782, floorY: 304, roomId: "lounge" },
  { kind: "potted-plant", x: 812, floorY: 304, roomId: "lounge" },
  { kind: "bookshelf", x: 842, floorY: 304, roomId: "lounge" },

  // Hydro Bio-Dome (Deck 1, floorY = 432)
  { kind: "bio-tree", x: 114, floorY: 432, roomId: "bio-dome" },
  { kind: "hydro-bed", x: 162, floorY: 432, roomId: "bio-dome" },
  { kind: "grow-rack", x: 296, floorY: 432, roomId: "bio-dome" },
  { kind: "hydro-bed", x: 342, floorY: 432, roomId: "bio-dome", variant: 1 },
  { kind: "potted-plant", x: 394, floorY: 432, roomId: "bio-dome" },

  // Engine & Comms (Deck 1, floorY = 432)
  { kind: "fire-ext", x: 516, floorY: 432, roomId: "engine-bay" },
  { kind: "crate-stack", x: 590, floorY: 432, roomId: "engine-bay" },
  { kind: "plasma-core", x: 632, floorY: 432, roomId: "engine-bay" },
  { kind: "comms-rig", x: 738, floorY: 432, roomId: "engine-bay" },
  { kind: "plasma-core", x: 794, floorY: 432, roomId: "engine-bay", variant: 1 },
  { kind: "pipe-elbow", x: 842, floorY: 432, roomId: "engine-bay", variant: 1 },

  // Art Gallery (Deck 0, floorY = 560). `variant` on frames/screens = slot ordinal
  // within its kind; keep counts in sync with GALLERY_FRAME_COUNT / GALLERY_SCREEN_COUNT.
  { kind: "art-frame", x: 108, floorY: 560, roomId: "gallery-west", variant: 0, w: 40, h: 30 },
  { kind: "art-frame", x: 160, floorY: 560, roomId: "gallery-west", variant: 1, w: 26, h: 38 },
  { kind: "gallery-bench", x: 196, floorY: 560, roomId: "gallery-west" },
  { kind: "sculpture", x: 300, floorY: 560, roomId: "gallery-west" },
  { kind: "art-frame", x: 336, floorY: 560, roomId: "gallery-west", variant: 2, w: 44, h: 32 },
  { kind: "art-frame", x: 386, floorY: 560, roomId: "gallery-west", variant: 3, w: 24, h: 38 },
  { kind: "potted-plant", x: 100, floorY: 560, roomId: "gallery-west" },

  { kind: "potted-plant", x: 508, floorY: 560, roomId: "gallery-east" },
  { kind: "art-screen", x: 592, floorY: 560, roomId: "gallery-east", variant: 0, w: 56, h: 40 },
  { kind: "art-screen", x: 662, floorY: 560, roomId: "gallery-east", variant: 1, w: 56, h: 40 },
  { kind: "gallery-bench", x: 624, floorY: 560, roomId: "gallery-east" },
  { kind: "art-screen", x: 732, floorY: 560, roomId: "gallery-east", variant: 2, w: 56, h: 40 },
  { kind: "sculpture", x: 800, floorY: 560, roomId: "gallery-east", variant: 1 },
  { kind: "art-frame", x: 828, floorY: 560, roomId: "gallery-east", variant: 4, w: 24, h: 38 },
];

export function buildWorld(): World {
  const grid = new Uint8Array(GRID_W * GRID_H);
  const idx = (tx: number, ty: number) => ty * GRID_W + tx;

  const fill = (x: number, y: number, w: number, h: number, value: number) => {
    for (let ty = y; ty < y + h; ty += 1) {
      for (let tx = x; tx < x + w; tx += 1) {
        if (tx >= 0 && tx < GRID_W && ty >= 0 && ty < GRID_H) {
          grid[idx(tx, ty)] = value;
        }
      }
    }
  };

  // Solid outer hull bounding box (tx 4..55, ty 3..36)
  fill(4, 3, 52, 34, TILE_SOLID);

  // Carve three deck interiors
  fill(6, 5, 48, 6, TILE_AIR);
  fill(6, 13, 48, 6, TILE_AIR);
  fill(6, 21, 48, 6, TILE_AIR);
  fill(6, 29, 48, 6, TILE_AIR);

  // Center room bulkhead walls + 3-tile high sliding airlock doorways
  fill(29, 5, 2, 3, TILE_SOLID);
  fill(29, 8, 2, 3, TILE_DOOR);

  fill(29, 13, 2, 3, TILE_SOLID);
  fill(29, 16, 2, 3, TILE_DOOR);

  fill(29, 21, 2, 3, TILE_SOLID);
  fill(29, 24, 2, 3, TILE_DOOR);

  fill(29, 29, 2, 3, TILE_SOLID);
  fill(29, 32, 2, 3, TILE_DOOR);

  // Carve Port and Starboard vertical ladder shafts
  for (const shaft of shafts) {
    fill(shaft.tx, 11, shaft.widthTiles, 1, TILE_LADDER_HATCH);
    fill(shaft.tx, 12, shaft.widthTiles, 7, TILE_LADDER);
    fill(shaft.tx, 19, shaft.widthTiles, 1, TILE_LADDER_HATCH);
    fill(shaft.tx, 20, shaft.widthTiles, 7, TILE_LADDER);
    fill(shaft.tx, 27, shaft.widthTiles, 1, TILE_LADDER_HATCH);
    fill(shaft.tx, 28, shaft.widthTiles, 7, TILE_LADDER);
  }

  return {
    grid,
    spawn: { x: 18 * TILE + 8, y: 19 * TILE },
    doors,
    shafts,
    windows,
    decor,
  };
}

export function tileValue(grid: Uint8Array, tx: number, ty: number): number {
  if (tx < 0 || tx >= GRID_W || ty < 0 || ty >= GRID_H) return TILE_SPACE;
  return grid[ty * GRID_W + tx];
}

function isSolidTile(grid: Uint8Array, tx: number, ty: number): boolean {
  const value = tileValue(grid, tx, ty);
  return value === TILE_SOLID || value === TILE_SPACE;
}

function isLadderTile(grid: Uint8Array, tx: number, ty: number): boolean {
  return tileValue(grid, tx, ty) === TILE_LADDER;
}

function isHatchTile(grid: Uint8Array, tx: number, ty: number): boolean {
  return tileValue(grid, tx, ty) === TILE_LADDER_HATCH;
}

function isClimbColumn(grid: Uint8Array, tx: number, ty: number): boolean {
  const v = tileValue(grid, tx, ty);
  return v === TILE_LADDER || v === TILE_LADDER_HATCH;
}

function collidesSolid(grid: Uint8Array, px: number, py: number): boolean {
  const left = Math.floor((px - PLAYER_HALF_W) / TILE);
  const right = Math.floor((px + PLAYER_HALF_W - 0.01) / TILE);
  const top = Math.floor((py - PLAYER_H) / TILE);
  const bottom = Math.floor((py - 0.01) / TILE);

  for (let ty = top; ty <= bottom; ty += 1) {
    for (let tx = left; tx <= right; tx += 1) {
      if (isSolidTile(grid, tx, ty)) return true;
    }
  }
  return false;
}

function nearestShaftCenter(px: number): number {
  const tx = Math.floor(px / TILE);
  for (const shaft of shafts) {
    if (tx >= shaft.tx && tx < shaft.tx + shaft.widthTiles) {
      return (shaft.tx + shaft.widthTiles / 2) * TILE;
    }
  }
  return px;
}

function nearestDeckFloor(py: number, maxDist: number): number | null {
  for (const floorY of DECK_FLOORS) {
    if (Math.abs(py - floorY) <= maxDist) return floorY;
  }
  return null;
}

const MOVE_SPEED = 88;
const CLIMB_SPEED = 66;
const GRAVITY = 420;
const JUMP_VEL = -168;
const JETPACK_ACCEL = 300;
const MAX_JETPACK_FUEL = 0.24;
const MAX_FALL = 240;

export function createPlayer(spawn: { x: number; y: number }): PlayerState {
  return {
    x: spawn.x,
    y: spawn.y,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: true,
    climbing: false,
    jetpacking: false,
    jetpackFuel: MAX_JETPACK_FUEL,
    coyoteTimer: 0,
    jumpBuffer: 0,
    animPhase: 0,
    stepDustTimer: 0,
  };
}

export function stepPlayer(
  world: World,
  player: PlayerState,
  input: MoveInput,
  dt: number,
  particles: Particle[],
  events?: GameSoundEvent[],
): void {
  const { grid } = world;
  const wasGrounded = player.grounded;
  const prevVy = player.vy;
  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (moveDir !== 0) player.facing = moveDir > 0 ? 1 : -1;

  if (input.jumpPressed) player.jumpBuffer = 0.1;
  else player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);

  const centerTx = Math.floor(player.x / TILE);
  const feetTy = Math.floor((player.y - 2) / TILE);
  const bodyMidTy = Math.floor((player.y - 10) / TILE);
  const belowTy = Math.floor((player.y + 1) / TILE);

  const canClimbUp =
    isLadderTile(grid, centerTx, feetTy) ||
    isLadderTile(grid, centerTx, feetTy - 1) ||
    isLadderTile(grid, centerTx, bodyMidTy);
  const canClimbDown =
    isHatchTile(grid, centerTx, belowTy) || isLadderTile(grid, centerTx, belowTy);

  // Enter climbing state from walking or mid-air
  if (!player.climbing) {
    if (input.up && canClimbUp) {
      player.climbing = true;
      player.grounded = false;
      player.jetpacking = false;
      player.vx = 0;
      player.vy = 0;
    } else if (input.down && canClimbDown && (player.grounded || isLadderTile(grid, centerTx, feetTy))) {
      player.climbing = true;
      player.grounded = false;
      player.jetpacking = false;
      player.vx = 0;
      player.vy = 0;
      if (isHatchTile(grid, centerTx, Math.floor(player.y / TILE)) && player.y % TILE === 0) {
        player.y += 2;
      }
    }
  }

  if (player.climbing) {
    const targetX = nearestShaftCenter(player.x);
    if (moveDir === 0 || input.up || input.down) {
      player.x += (targetX - player.x) * Math.min(1, dt * 14);
    }

    // Jump off ladder cleanly
    if (input.jumpPressed) {
      player.climbing = false;
      player.vy = JUMP_VEL * 0.9;
      player.vx = moveDir * MOVE_SPEED;
      player.jumpBuffer = 0;
      player.jetpackFuel = MAX_JETPACK_FUEL;
      events?.push("jump");
    } else {
      let climbDir = (input.down ? 1 : 0) - (input.up ? 1 : 0);

      // Step off onto deck floor when pressing left/right without vertical hold
      if (climbDir === 0 && moveDir !== 0) {
        const snapFloor = nearestDeckFloor(player.y, 10);
        if (snapFloor !== null && !collidesSolid(grid, player.x + moveDir * 4, snapFloor)) {
          player.y = snapFloor;
          player.climbing = false;
          player.grounded = true;
          player.vy = 0;
        } else {
          const testX = player.x + moveDir * MOVE_SPEED * dt * 0.8;
          if (!collidesSolid(grid, testX, player.y)) {
            player.x = testX;
            const nextTx = Math.floor(player.x / TILE);
            if (!isClimbColumn(grid, nextTx, Math.floor((player.y - 2) / TILE))) {
              player.climbing = false;
            }
          }
        }
      }

      if (player.climbing && climbDir !== 0) {
        const nextY = player.y + climbDir * CLIMB_SPEED * dt;
        const prevBucket = Math.floor(player.animPhase / 2);
        player.animPhase += dt * 9;
        if (Math.floor(player.animPhase / 2) !== prevBucket) {
          events?.push("ladder");
        }

        if (climbDir < 0) {
          // Check if topped out onto a deck hatch or ceiling
          if (collidesSolid(grid, player.x, nextY)) {
            player.y = Math.ceil((nextY - PLAYER_H) / TILE) * TILE + PLAYER_H;
            climbDir = 0;
          } else {
            player.y = nextY;
            const headFeetTy = Math.floor((player.y - 2) / TILE);
            const curTy = Math.floor(player.y / TILE);
            if (!isLadderTile(grid, centerTx, headFeetTy) && isHatchTile(grid, centerTx, curTy)) {
              player.y = curTy * TILE;
              player.climbing = false;
              player.grounded = true;
              player.vy = 0;
            }
          }
        } else {
          // Climbing down
          if (collidesSolid(grid, player.x, nextY)) {
            player.y = Math.floor((nextY - 0.01) / TILE) * TILE;
            player.climbing = false;
            player.grounded = true;
            player.vy = 0;
          } else {
            player.y = nextY;
          }
        }
      }
    }
  }

  if (!player.climbing) {
    if (player.grounded) {
      player.coyoteTimer = 0.09;
      player.jetpackFuel = MAX_JETPACK_FUEL;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    const onHatch = isHatchTile(grid, centerTx, Math.floor(player.y / TILE));
    const wantUpJump =
      input.up && !canClimbUp && !onHatch && !isAtElevator(player.x, player.y) && player.grounded;
    if ((player.jumpBuffer > 0 && player.coyoteTimer > 0) || wantUpJump) {
      player.vy = JUMP_VEL;
      player.grounded = false;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
      events?.push("jump");
      for (let i = 0; i < 4; i += 1) {
        particles.push({
          x: player.x + (i - 1.5) * 2.5,
          y: player.y - 1,
          vx: (i - 1.5) * 18,
          vy: -14 - (i % 2) * 12,
          life: 0.24,
          maxLife: 0.24,
          color: i % 2 === 0 ? PALETTE.hull.glint : PALETTE.suit.flameMid,
          size: 2,
        });
      }
    }

    // Jetpack flutter boost while holding jump in air
    const usingJetpack =
      input.jumpHeld && !player.grounded && player.vy > -40 && player.jetpackFuel > 0;
    player.jetpacking = usingJetpack;
    if (usingJetpack) {
      player.vy -= JETPACK_ACCEL * dt;
      player.jetpackFuel = Math.max(0, player.jetpackFuel - dt);
      player.stepDustTimer -= dt;
      if (player.stepDustTimer <= 0) {
        player.stepDustTimer = 0.095;
        events?.push("jetpack");
      }
      particles.push({
        x: player.x - player.facing * 4 + (Math.random() - 0.5) * 2,
        y: player.y - 5,
        vx: -player.facing * 12 + (Math.random() - 0.5) * 16,
        vy: 38 + Math.random() * 24,
        life: 0.2,
        maxLife: 0.2,
        color: Math.random() > 0.45 ? PALETTE.suit.flameMid : PALETTE.suit.flameOuter,
        size: 2,
      });
    }

    player.vy = Math.min(MAX_FALL, player.vy + GRAVITY * dt);
    player.vx = moveDir * MOVE_SPEED;

    // Horizontal move + solid collision
    const nextX = player.x + player.vx * dt;
    if (!collidesSolid(grid, nextX, player.y)) {
      player.x = nextX;
    } else {
      player.vx = 0;
    }

    // Vertical move + solid & one-way hatch collision
    const prevY = player.y;
    const nextY = player.y + player.vy * dt;
    player.grounded = false;

    if (player.vy >= 0) {
      // Check solid floor
      if (collidesSolid(grid, player.x, nextY)) {
        const hitTy = Math.floor((nextY - 0.01) / TILE);
        player.y = hitTy * TILE;
        player.vy = 0;
        player.grounded = true;
      } else {
        // Check one-way ladder hatches when falling onto deck surface
        const leftTx = Math.floor((player.x - PLAYER_HALF_W) / TILE);
        const rightTx = Math.floor((player.x + PLAYER_HALF_W - 0.01) / TILE);
        const footTy = Math.floor((nextY - 0.01) / TILE);
        const hatchTop = footTy * TILE;
        let landedOnHatch = false;
        if (prevY <= hatchTop + 2 && nextY >= hatchTop && !input.down) {
          for (let tx = leftTx; tx <= rightTx; tx += 1) {
            if (isHatchTile(grid, tx, footTy)) {
              landedOnHatch = true;
              break;
            }
          }
        }
        if (landedOnHatch) {
          player.y = hatchTop;
          player.vy = 0;
          player.grounded = true;
        } else {
          player.y = nextY;
        }
      }
    } else {
      if (collidesSolid(grid, player.x, nextY)) {
        const ceilTy = Math.floor((nextY - PLAYER_H) / TILE);
        player.y = (ceilTy + 1) * TILE + PLAYER_H;
        player.vy = 0;
      } else {
        player.y = nextY;
      }
    }

    if (!wasGrounded && player.grounded && prevVy > 65) {
      events?.push("land");
      player.stepDustTimer = 0.14;
    }

    // Run animation & subtle boot dust
    if (player.grounded && Math.abs(player.vx) > 2) {
      player.animPhase += dt * 13;
      player.stepDustTimer -= dt;
      if (player.stepDustTimer <= 0) {
        player.stepDustTimer = 0.21;
        events?.push("step");
        particles.push({
          x: player.x - player.facing * 3,
          y: player.y - 1,
          vx: -player.facing * 14,
          vy: -10,
          life: 0.22,
          maxLife: 0.22,
          color: PALETTE.hull.bevel,
          size: 1,
        });
      }
    } else if (player.grounded) {
      player.animPhase += dt * 3;
    }
  }

  stepParticles(particles, dt);
}

function stepParticles(particles: Particle[], dt: number): void {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

export function deckFloorY(deck: DeckId): number {
  if (deck === 3) return 11 * TILE;
  if (deck === 2) return 19 * TILE;
  if (deck === 1) return 27 * TILE;
  return 35 * TILE;
}

export function deckAtY(py: number): DeckId {
  if (py < 15 * TILE) return 3;
  if (py < 23 * TILE) return 2;
  if (py < 31 * TILE) return 1;
  return 0;
}

export function createElevator(): ElevatorState {
  return {
    cabY: deckFloorY(2),
    deck: 2,
    targetDeck: 2,
    phase: "idle",
    phaseTimer: 0,
    riding: false,
  };
}

export function isAtElevator(px: number, py: number): boolean {
  if (Math.abs(px - ELEVATOR_X) > ELEVATOR_HALF_W) return false;
  return DECK_FLOORS.some((fy) => Math.abs(py - fy) <= 8);
}

export function commandElevator(
  elevator: ElevatorState,
  player: PlayerState,
  targetDeck: DeckId,
): boolean {
  const currentDeck = deckAtY(player.y);
  if (elevator.riding || targetDeck === currentDeck) return false;
  const startY = deckFloorY(currentDeck);
  elevator.cabY = startY;
  elevator.deck = currentDeck;
  elevator.targetDeck = targetDeck;
  elevator.phase = "closing";
  elevator.phaseTimer = 0.16;
  elevator.riding = true;

  player.x = ELEVATOR_X;
  player.y = startY;
  player.vx = 0;
  player.vy = 0;
  player.grounded = true;
  player.climbing = false;
  player.jetpacking = false;
  return true;
}

export function stepElevator(
  elevator: ElevatorState,
  player: PlayerState,
  dt: number,
  particles: Particle[],
  events?: GameSoundEvent[],
): void {
  if (!elevator.riding) {
    if (isAtElevator(player.x, player.y)) {
      const desiredDeck = deckAtY(player.y);
      const targetY = deckFloorY(desiredDeck);
      const diff = targetY - elevator.cabY;
      if (Math.abs(diff) <= 2) {
        elevator.cabY = targetY;
        elevator.deck = desiredDeck;
      } else {
        elevator.cabY += Math.sign(diff) * Math.min(Math.abs(diff), 240 * dt);
        elevator.deck = deckAtY(elevator.cabY);
      }
    }
    return;
  }

  player.x = ELEVATOR_X;
  player.vx = 0;
  player.vy = 0;
  player.grounded = true;
  player.climbing = false;
  player.jetpacking = false;

  if (elevator.phase === "closing") {
    elevator.phaseTimer -= dt;
    if (elevator.phaseTimer <= 0) {
      elevator.phase = "moving";
      events?.push("lift-start");
    }
  } else if (elevator.phase === "moving") {
    const targetY = deckFloorY(elevator.targetDeck);
    const diff = targetY - elevator.cabY;
    const step = Math.sign(diff) * Math.min(Math.abs(diff), 190 * dt);
    elevator.cabY += step;
    player.y = elevator.cabY;
    elevator.deck = deckAtY(elevator.cabY);

    if (Math.random() < 0.45) {
      particles.push({
        x: ELEVATOR_X + (Math.random() > 0.5 ? -13 : 12),
        y: elevator.cabY - 22 + (Math.random() - 0.5) * 16,
        vx: 0,
        vy: -Math.sign(diff) * 18,
        life: 0.22,
        maxLife: 0.22,
        color: PALETTE.accent.cyanBright,
        size: 1,
      });
    }

    if (Math.abs(targetY - elevator.cabY) <= 0.5) {
      elevator.cabY = targetY;
      player.y = targetY;
      elevator.deck = elevator.targetDeck;
      elevator.phase = "opening";
      elevator.phaseTimer = 0.16;
      events?.push("lift-arrive");
    }
  } else if (elevator.phase === "opening") {
    elevator.phaseTimer -= dt;
    if (elevator.phaseTimer <= 0) {
      elevator.phase = "idle";
      elevator.riding = false;
    }
  }

  stepParticles(particles, dt);
}

export function roomAt(px: number, py: number): Room {
  const tx = px / TILE;
  const ty = py / TILE;
  const exact = rooms.find(
    (room) => tx >= room.x && tx < room.x + room.w && ty >= room.y && ty <= room.y + room.h + 0.5,
  );
  if (exact) return exact;

  // When passing through a bulkhead doorway or ladder shaft, pick closest room on the same deck
  const deck: DeckId = ty < 12 ? 3 : ty < 20 ? 2 : ty < 28 ? 1 : 0;
  const sideRooms = rooms.filter((r) => r.deck === deck);
  if (sideRooms.length > 0) {
    return tx < 30 ? sideRooms[0] : sideRooms[sideRooms.length - 1];
  }
  return rooms[2];
}

export function nearestStation(px: number, py: number): Station | null {
  let closest: Station | null = null;
  let best = Number.POSITIVE_INFINITY;
  for (const station of stations) {
    const sx = station.tx * TILE;
    const sy = station.floorTy * TILE;
    const dx = Math.abs(px - sx);
    const dy = Math.abs(py - sy);
    if (dx <= 24 && dy <= 22) {
      const dist = dx + dy;
      if (dist < best) {
        best = dist;
        closest = station;
      }
    }
  }
  return closest;
}

export function stationForRoom(roomId: string): Station {
  const direct = stations.find((s) => s.roomId === roomId);
  if (direct) return direct;
  const deck = rooms.find((r) => r.id === roomId)?.deck;
  return stations.find((s) => s.deck === deck) ?? stations[0];
}

export function computeViewSize(containerW: number, containerH: number): { w: number; h: number } {
  const safeW = Math.max(200, containerW || 384);
  const safeH = Math.max(180, containerH || 240);
  const targetW = safeW < 520 ? 236 : safeW < 920 ? 316 : 400;
  let zoom = Math.max(1.25, safeW / targetW);
  if (safeH / zoom < 176) {
    zoom = Math.max(1, safeH / 176);
  }
  const w = Math.max(160, Math.round(safeW / zoom));
  const h = Math.max(140, Math.round(safeH / zoom));
  return { w, h };
}
