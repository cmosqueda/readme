import "./RocketGame.css";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import IdentitySwitch from "./IdentitySwitch";
import RocketInfoPanel from "./RocketInfoPanel";
import { drawScene } from "../game/renderer";
import { gameAudio } from "../game/sound";
import {
  buildWorld,
  commandElevator,
  computeViewSize,
  createElevator,
  createPlayer,
  deckAtY,
  isAtElevator,
  nearestStation,
  roomAt,
  rooms,
  stationForRoom,
  stations,
  stepElevator,
  stepPlayer,
  TILE,
  WORLD_H,
  WORLD_W,
  type DeckId,
  type ElevatorState,
  type GameSoundEvent,
  type Particle,
  type PlayerState,
  type Room,
  type Station,
  type StationId,
  type World,
} from "../game/world";

type DpadState = {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
};

const EMPTY_DPAD: DpadState = { left: false, right: false, up: false, down: false };

const DECK_CHOICES: { deck: DeckId; subtitle: string }[] = [
  { deck: 3, subtitle: "RESEARCH LAB · BRIDGE" },
  { deck: 2, subtitle: "CENTRAL DECK · CREW LOUNGE" },
  { deck: 1, subtitle: "HYDRO BIO-DOME · ENGINE & COMMS" },
  { deck: 0, subtitle: "ART GALLERY · EXHIBITION HALL" },
];

function detectTouchMode(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(pointer: coarse)").matches ||
    window.matchMedia("(hover: none)").matches ||
    window.innerWidth < 960
  );
}

export default function RocketGame() {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const worldRef = useRef<World>(buildWorld());
  const playerRef = useRef<PlayerState>(createPlayer(worldRef.current.spawn));
  const elevatorRef = useRef<ElevatorState>(createElevator());
  const initialView = computeViewSize(
    typeof window !== "undefined" ? window.innerWidth : 384,
    typeof window !== "undefined" ? window.innerHeight - 90 : 240,
  );
  const viewRef = useRef(initialView);
  const cameraRef = useRef({
    x:
      initialView.w >= WORLD_W
        ? (WORLD_W - initialView.w) / 2
        : Math.max(0, Math.min(WORLD_W - initialView.w, worldRef.current.spawn.x - initialView.w / 2)),
    y:
      initialView.h >= WORLD_H
        ? (WORLD_H - initialView.h) / 2
        : Math.max(0, Math.min(WORLD_H - initialView.h, worldRef.current.spawn.y - 24 - initialView.h / 2)),
  });

  const keysRef = useRef<Set<string>>(new Set());
  const jumpPressedRef = useRef(false);
  const upJustPressedRef = useRef(false);
  const downJustPressedRef = useRef(false);
  const dpadRef = useRef<DpadState>({ ...EMPTY_DPAD });
  const dpadPointerRef = useRef<number | null>(null);
  const touchJumpHeldRef = useRef(false);

  const particlesRef = useRef<Particle[]>([]);
  const soundEventsRef = useRef<GameSoundEvent[]>([]);
  const doorOpenRef = useRef<Record<string, number>>({});
  const doorStateRef = useRef<Record<string, boolean>>({});
  const doorBootedRef = useRef(false);
  const mountTimeRef = useRef<number>(performance.now());

  const nearRef = useRef<Station | null>(null);
  const atElevatorRef = useRef(false);
  const panelRef = useRef<StationId | null>(null);
  const mapOpenRef = useRef(false);
  const liftMenuOpenRef = useRef(false);
  const visitedRef = useRef<Set<StationId>>(new Set());
  const lastRoomIdRef = useRef("");
  const lastNearIdRef = useRef("");
  const lastAtElevatorRef = useRef(false);
  const lastLiftRidingRef = useRef(false);
  const lastLiftDeckRef = useRef<DeckId>(2);
  const isTouchRef = useRef(detectTouchMode());

  const [view, setView] = useState(initialView);
  const [currentRoom, setCurrentRoom] = useState<Room>(() =>
    roomAt(worldRef.current.spawn.x, worldRef.current.spawn.y),
  );
  const [near, setNear] = useState<Station | null>(null);
  const [atElevator, setAtElevator] = useState(false);
  const [elevatorRiding, setElevatorRiding] = useState(false);
  const [elevatorDeck, setElevatorDeck] = useState<DeckId>(2);
  const [panel, setPanel] = useState<StationId | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [liftMenuOpen, setLiftMenuOpen] = useState(false);
  const [visited, setVisited] = useState<Set<StationId>>(() => new Set());
  const [dpad, setDpad] = useState<DpadState>(EMPTY_DPAD);
  const [jumpHeld, setJumpHeld] = useState(false);
  const [showTouchPad, setShowTouchPad] = useState<boolean>(detectTouchMode);
  const [sfxMuted, setSfxMuted] = useState<boolean>(() => gameAudio.isMuted());

  useEffect(() => {
    panelRef.current = panel;
  }, [panel]);

  useEffect(() => {
    mapOpenRef.current = mapOpen;
  }, [mapOpen]);

  useEffect(() => {
    liftMenuOpenRef.current = liftMenuOpen;
  }, [liftMenuOpen]);

  useEffect(() => {
    isTouchRef.current = showTouchPad || detectTouchMode();
  }, [showTouchPad]);

  const openStation = useCallback((stationId: StationId) => {
    gameAudio.unlock();
    gameAudio.playUse();
    setMapOpen(false);
    setLiftMenuOpen(false);
    setPanel(stationId);
    setVisited((prev) => {
      if (prev.has(stationId)) return prev;
      const next = new Set(prev);
      next.add(stationId);
      visitedRef.current = next;
      return next;
    });
  }, []);

  const triggerAction = useCallback(() => {
    gameAudio.unlock();
    if (panelRef.current || mapOpenRef.current || liftMenuOpenRef.current) return;
    const station = nearRef.current;
    if (station) {
      openStation(station.id);
      return;
    }
    if (atElevatorRef.current && !elevatorRef.current.riding) {
      gameAudio.playUse();
      setLiftMenuOpen(true);
    }
  }, [openStation]);

  const warpToRoom = useCallback((targetRoom: Room) => {
    gameAudio.unlock();
    gameAudio.playWarp();
    const station = stationForRoom(targetRoom.id);
    const player = playerRef.current;
    const elevator = elevatorRef.current;
    player.x = station.tx * TILE;
    player.y = station.floorTy * TILE;
    player.vx = 0;
    player.vy = 0;
    player.grounded = true;
    player.climbing = false;
    player.jetpacking = false;
    elevator.riding = false;
    elevator.phase = "idle";
    setMapOpen(false);
    setLiftMenuOpen(false);
    setPanel(null);
  }, []);

  const rideElevatorTo = useCallback((targetDeck: DeckId) => {
    gameAudio.unlock();
    setLiftMenuOpen(false);
    commandElevator(elevatorRef.current, playerRef.current, targetDeck);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      gameAudio.unlock();
      const key = event.key.toLowerCase();
      if (event.key === "Escape") {
        if (panelRef.current) {
          gameAudio.playClose();
          setPanel(null);
        } else if (liftMenuOpenRef.current) {
          gameAudio.playClose();
          setLiftMenuOpen(false);
        } else if (mapOpenRef.current) {
          gameAudio.playClose();
          setMapOpen(false);
        }
        return;
      }

      if (key === "m" && !event.repeat && !panelRef.current) {
        gameAudio.playUiClick();
        setLiftMenuOpen(false);
        setMapOpen((open) => !open);
        return;
      }

      if (event.key.startsWith("Arrow") || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
      }

      if ((event.key === " " || key === "spacebar") && !event.repeat) {
        jumpPressedRef.current = true;
      }
      if ((key === "w" || event.key === "ArrowUp") && !event.repeat) {
        upJustPressedRef.current = true;
      }
      if ((key === "s" || event.key === "ArrowDown") && !event.repeat) {
        downJustPressedRef.current = true;
      }

      keysRef.current.add(key);

      if ((event.key === "Enter" || key === "e") && !event.repeat) {
        triggerAction();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      keysRef.current.delete(event.key.toLowerCase());
    };

    const onBlur = () => {
      keysRef.current.clear();
      dpadRef.current = { ...EMPTY_DPAD };
      setDpad(EMPTY_DPAD);
      touchJumpHeldRef.current = false;
      setJumpHeld(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [triggerAction]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateSize = () => {
      const rect = viewport.getBoundingClientRect();
      const next = computeViewSize(rect.width, rect.height);
      viewRef.current = next;
      setView(next);
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = next.w;
        canvas.height = next.h;
      }
      isTouchRef.current = detectTouchMode();
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(viewport);
    window.addEventListener("resize", updateSize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;

    let frame = 0;
    let previous = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.05);
      previous = now;

      const world = worldRef.current;
      const player = playerRef.current;
      const elevator = elevatorRef.current;
      const currentView = viewRef.current;
      const paused = Boolean(panelRef.current || mapOpenRef.current || liftMenuOpenRef.current);
      const soundEvents = soundEventsRef.current;
      soundEvents.length = 0;

      if (!paused) {
        if (elevator.riding) {
          stepElevator(elevator, player, dt, particlesRef.current, soundEvents);
          jumpPressedRef.current = false;
          upJustPressedRef.current = false;
          downJustPressedRef.current = false;
        } else {
          const standingAtLift =
            isAtElevator(player.x, player.y) && player.grounded && !player.climbing;
          if (standingAtLift) {
            const curDeck = deckAtY(player.y);
            if (upJustPressedRef.current && curDeck < 3) {
              commandElevator(elevator, player, (curDeck + 1) as DeckId);
            } else if (downJustPressedRef.current && curDeck > 0) {
              commandElevator(elevator, player, (curDeck - 1) as DeckId);
            }
          }
          upJustPressedRef.current = false;
          downJustPressedRef.current = false;

          if (!elevator.riding) {
            const keys = keysRef.current;
            const pad = dpadRef.current;
            const input = {
              left: keys.has("arrowleft") || keys.has("a") || pad.left,
              right: keys.has("arrowright") || keys.has("d") || pad.right,
              up: keys.has("arrowup") || keys.has("w") || pad.up,
              down: keys.has("arrowdown") || keys.has("s") || pad.down,
              jumpPressed: jumpPressedRef.current,
              jumpHeld: keys.has(" ") || touchJumpHeldRef.current,
            };
            jumpPressedRef.current = false;
            stepPlayer(world, player, input, dt, particlesRef.current, soundEvents);
            stepElevator(elevator, player, dt, particlesRef.current, soundEvents);
          } else {
            jumpPressedRef.current = false;
          }
        }
      } else {
        jumpPressedRef.current = false;
        upJustPressedRef.current = false;
        downJustPressedRef.current = false;
      }

      const roomNow = roomAt(player.x, player.y);
      if (roomNow.id !== lastRoomIdRef.current) {
        lastRoomIdRef.current = roomNow.id;
        setCurrentRoom(roomNow);
      }

      for (const ev of soundEvents) {
        switch (ev) {
          case "step":
            gameAudio.playStep(roomNow.floorStyle);
            break;
          case "ladder":
            gameAudio.playLadderStep();
            break;
          case "jump":
            gameAudio.playJump();
            break;
          case "land":
            gameAudio.playLand();
            break;
          case "jetpack":
            gameAudio.playJetpack();
            break;
          case "lift-start":
            gameAudio.playLiftStart();
            break;
          case "lift-arrive":
            gameAudio.playLiftArrive();
            break;
        }
      }
      soundEvents.length = 0;

      // Smoothly animate bulkhead / elevator doors
      const liftDoorsLocked =
        elevator.riding && (elevator.phase === "closing" || elevator.phase === "moving");
      for (const door of world.doors) {
        const doorCx = (door.tx + 1) * TILE;
        const doorCy = (door.floorTy - 1.5) * TILE;
        const open = liftDoorsLocked
          ? 0
          : Math.abs(player.x - doorCx) < 34 && Math.abs(player.y - 10 - doorCy) < 28
            ? 1
            : 0;
        const wantOpen = open === 1;
        const prevWantOpen = doorStateRef.current[door.id];
        if (
          doorBootedRef.current &&
          prevWantOpen !== undefined &&
          wantOpen !== prevWantOpen &&
          Math.abs(player.y - door.floorTy * TILE) < 32
        ) {
          gameAudio.playDoorSlide(wantOpen);
        }
        doorStateRef.current[door.id] = wantOpen;
        const cur = doorOpenRef.current[door.id] ?? 0;
        doorOpenRef.current[door.id] = cur + (open - cur) * Math.min(1, dt * 12);
      }
      doorBootedRef.current = true;

      // Smooth camera follow clamped to spacecraft world
      const camera = cameraRef.current;
      const targetX =
        currentView.w >= WORLD_W
          ? (WORLD_W - currentView.w) / 2
          : Math.max(0, Math.min(WORLD_W - currentView.w, player.x - currentView.w / 2));
      const targetY =
        currentView.h >= WORLD_H
          ? (WORLD_H - currentView.h) / 2
          : Math.max(0, Math.min(WORLD_H - currentView.h, player.y - 24 - currentView.h / 2));

      camera.x += (targetX - camera.x) * Math.min(1, dt * 10);
      camera.y += (targetY - camera.y) * Math.min(1, dt * 10);

      const nextStation = paused || elevator.riding ? null : nearestStation(player.x, player.y);
      const nextStationId = nextStation?.id ?? "";
      if (nextStationId !== lastNearIdRef.current) {
        lastNearIdRef.current = nextStationId;
        nearRef.current = nextStation;
        setNear(nextStation);
      }

      const nextAtLift = !paused && !nextStation && !elevator.riding && isAtElevator(player.x, player.y);
      if (nextAtLift !== lastAtElevatorRef.current) {
        lastAtElevatorRef.current = nextAtLift;
        atElevatorRef.current = nextAtLift;
        setAtElevator(nextAtLift);
      }

      if (elevator.riding !== lastLiftRidingRef.current) {
        lastLiftRidingRef.current = elevator.riding;
        setElevatorRiding(elevator.riding);
      }

      const curDeck = deckAtY(player.y);
      if (curDeck !== lastLiftDeckRef.current) {
        lastLiftDeckRef.current = curDeck;
        setElevatorDeck(curDeck);
      }

      drawScene({
        ctx,
        world,
        player,
        elevator,
        camera,
        view: currentView,
        near: nearRef.current,
        atElevator: atElevatorRef.current,
        visited: visitedRef.current,
        doorOpen: doorOpenRef.current,
        particles: particlesRef.current,
        now,
        showYouTag: now - mountTimeRef.current < 4500,
        isTouch: isTouchRef.current,
        showRadar: true,
      });

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const updateDpadFromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const prev = dpadRef.current;
    const next: DpadState = {
      left: dx < -11,
      right: dx > 11,
      up: dy < -11 && Math.abs(dy) >= Math.abs(dx) * 0.55,
      down: dy > 11 && Math.abs(dy) >= Math.abs(dx) * 0.55,
    };
    if (next.up && !prev.up) upJustPressedRef.current = true;
    if (next.down && !prev.down) downJustPressedRef.current = true;
    dpadRef.current = next;
    setDpad(next);
  };

  const releaseDpad = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dpadPointerRef.current !== event.pointerId) return;
    dpadPointerRef.current = null;
    dpadRef.current = { ...EMPTY_DPAD };
    setDpad(EMPTY_DPAD);
  };

  const sortedRoomsByDeck = [...rooms].sort((a, b) => b.deck - a.deck || a.x - b.x);
  const showHudPrompt = !panel && !mapOpen && !liftMenuOpen && (near || (atElevator && !elevatorRiding));

  return (
    <div className="rp-shell">
      <header className="rp-hud-top">
        <div className="rp-hud-left">
          <div className="rp-sector">
            <div className="rp-meter-row">
              <span className="rp-meter-label">LOGS {visited.size}/{stations.length}</span>
              <div className="rp-meter" aria-label={`Explored ${visited.size} of ${stations.length} stations`}>
                {stations.map((station) => (
                  <span
                    key={station.id}
                    className={`rp-meter-seg ${visited.has(station.id) ? "rp-meter-seg-lit" : ""}`}
                    title={station.label}
                  />
                ))}
              </div>
            </div>
            <strong>
              DECK 0{currentRoom.deck} · {currentRoom.name}
            </strong>
          </div>
        </div>

        <div className="rp-hud-right">
          <button
            type="button"
            className={`rp-pixel-btn ${!sfxMuted ? "rp-pixel-btn-cyan" : ""}`}
            onClick={() => {
              gameAudio.unlock();
              const nextMuted = gameAudio.toggleMuted();
              setSfxMuted(nextMuted);
              if (!nextMuted) gameAudio.playUiClick();
            }}
            aria-pressed={!sfxMuted}
            title={sfxMuted ? "Unmute sound effects" : "Mute sound effects"}
          >
            {sfxMuted ? "MUTE" : "SFX"}
          </button>
          <button
            type="button"
            className={`rp-pixel-btn ${showTouchPad ? "rp-pixel-btn-cyan" : ""}`}
            onClick={() => {
              gameAudio.unlock();
              gameAudio.playUiClick();
              setShowTouchPad((on) => !on);
            }}
            title="Toggle on-screen touch controls"
          >
            PAD
          </button>
          <button
            type="button"
            className={`rp-pixel-btn ${mapOpen ? "rp-pixel-btn-orange" : ""}`}
            onClick={() => {
              gameAudio.unlock();
              gameAudio.playUiClick();
              setPanel(null);
              setLiftMenuOpen(false);
              setMapOpen((open) => !open);
            }}
          >
            DECKS
          </button>
          <div className="rp-pixel-switch-wrap">
            <IdentitySwitch showHint={false} />
          </div>
        </div>
      </header>

      <div ref={viewportRef} className="rp-viewport">
        <canvas
          ref={canvasRef}
          width={view.w}
          height={view.h}
          className="rp-canvas"
          aria-label="2D pixel spacecraft cross-section. Move with A/D or arrows, use elevator or climb ladders with W/S, jump with Space, interact with Enter."
        />

        {showHudPrompt && (
          <button
            type="button"
            className={`rp-prompt ${showTouchPad ? "rp-prompt-with-pad" : ""} ${atElevator && !near ? "rp-prompt-cyan" : ""}`}
            onClick={triggerAction}
          >
            {near ? (
              <>
                <span className="rp-prompt-key">ENTER / USE</span>
                <span>{near.label}</span>
              </>
            ) : (
              <>
                <span className="rp-prompt-key">
                  {showTouchPad ? "▲/▼ OR LIFT" : "W/S OR ENTER"}
                </span>
                <span>DECK LIFT · FLOOR 0{elevatorDeck}</span>
              </>
            )}
          </button>
        )}

        {showTouchPad && !panel && !mapOpen && !liftMenuOpen && (
          <div className="rp-touch-overlay">
            <div
              className="rp-dpad"
              role="application"
              aria-label="Directional movement pad"
              onPointerDown={(event) => {
                event.preventDefault();
                gameAudio.unlock();
                dpadPointerRef.current = event.pointerId;
                event.currentTarget.setPointerCapture(event.pointerId);
                updateDpadFromPointer(event);
              }}
              onPointerMove={(event) => {
                if (dpadPointerRef.current === event.pointerId) updateDpadFromPointer(event);
              }}
              onPointerUp={releaseDpad}
              onPointerCancel={releaseDpad}
            >
              <span className={`rp-dpad-btn rp-dpad-up ${dpad.up ? "rp-dpad-active" : ""}`}>▲</span>
              <span className={`rp-dpad-btn rp-dpad-left ${dpad.left ? "rp-dpad-active" : ""}`}>◀</span>
              <span className="rp-dpad-center" />
              <span className={`rp-dpad-btn rp-dpad-right ${dpad.right ? "rp-dpad-active" : ""}`}>▶</span>
              <span className={`rp-dpad-btn rp-dpad-down ${dpad.down ? "rp-dpad-active" : ""}`}>▼</span>
            </div>

            <div className="rp-touch-buttons">
              <button
                type="button"
                className={`rp-pixel-btn rp-touch-btn ${jumpHeld ? "rp-pixel-btn-orange" : ""}`}
                aria-label="Jump or jetpack boost"
                onPointerDown={(event) => {
                  event.preventDefault();
                  gameAudio.unlock();
                  event.currentTarget.setPointerCapture(event.pointerId);
                  jumpPressedRef.current = true;
                  touchJumpHeldRef.current = true;
                  setJumpHeld(true);
                }}
                onPointerUp={() => {
                  touchJumpHeldRef.current = false;
                  setJumpHeld(false);
                }}
                onPointerCancel={() => {
                  touchJumpHeldRef.current = false;
                  setJumpHeld(false);
                }}
              >
                JUMP
              </button>
              <button
                type="button"
                className={`rp-pixel-btn rp-touch-btn ${near ? "rp-pixel-btn-ready" : atElevator ? "rp-pixel-btn-cyan" : ""}`}
                aria-label={atElevator && !near ? "Select elevator floor" : "Use nearby terminal"}
                onPointerDown={(event) => {
                  event.preventDefault();
                  triggerAction();
                }}
              >
                {atElevator && !near ? "LIFT" : "USE"}
              </button>
            </div>
          </div>
        )}

        {liftMenuOpen && !panel && (
          <div
            className="rp-panel-backdrop"
            onPointerDown={() => {
              gameAudio.playClose();
              setLiftMenuOpen(false);
            }}
          >
            <section
              className="rp-lift-popover"
              role="dialog"
              aria-modal="true"
              aria-label="Central elevator floor selector"
              onPointerDown={(event) => event.stopPropagation()}
            >
              <header className="rp-panel-head">
                <div>
                  <span className="rp-panel-kicker">CENTRAL ELEVATOR · DECK 0{elevatorDeck}</span>
                  <h3>SELECT DESTINATION</h3>
                  <p>Or tap ▲ / ▼ inside the doorway to ride 1 floor</p>
                </div>
                <button
                  type="button"
                  className="rp-close"
                  onClick={() => {
                    gameAudio.playClose();
                    setLiftMenuOpen(false);
                  }}
                  aria-label="Close elevator selector"
                >
                  ×
                </button>
              </header>
              <div className="rp-map-list">
                {DECK_CHOICES.map((choice) => {
                  const isHere = elevatorDeck === choice.deck;
                  return (
                    <button
                      key={choice.deck}
                      type="button"
                      disabled={isHere}
                      className={`rp-map-item ${isHere ? "rp-map-item-here" : ""}`}
                      onClick={() => rideElevatorTo(choice.deck)}
                    >
                      <span
                        className="rp-map-dot"
                        style={{ backgroundColor: isHere ? "#22d3ee" : "#fb923c" }}
                        aria-hidden="true"
                      />
                      <span className="rp-map-info">
                        <strong>DECK 0{choice.deck}</strong>
                        <small>{choice.subtitle}</small>
                      </span>
                      <span className={`rp-map-badge ${isHere ? "rp-map-badge-cyan" : ""}`}>
                        {isHere ? "HERE" : "RIDE"}
                      </span>
                    </button>
                  );
                })}
              </div>
              <footer className="rp-panel-footer">TAP A FLOOR TO RIDE · ESC TO CLOSE</footer>
            </section>
          </div>
        )}

        {mapOpen && !panel && (
          <div
            className="rp-panel-backdrop"
            onPointerDown={() => {
              gameAudio.playClose();
              setMapOpen(false);
            }}
          >
            <section
              className="rp-map-popover"
              role="dialog"
              aria-modal="true"
              aria-label="Spacecraft deck directory"
              onPointerDown={(event) => event.stopPropagation()}
            >
              <header className="rp-panel-head">
                <div>
                  <span className="rp-panel-kicker">SHIP SCHEMATIC · FAST TRAVEL</span>
                  <h3>DECK DIRECTORY</h3>
                  <p>Select any room to warp directly to its terminal</p>
                </div>
                <button
                  type="button"
                  className="rp-close"
                  onClick={() => {
                    gameAudio.playClose();
                    setMapOpen(false);
                  }}
                  aria-label="Close deck directory"
                >
                  ×
                </button>
              </header>
              <div className="rp-map-list">
                {sortedRoomsByDeck.map((rm) => {
                  const st = stationForRoom(rm.id);
                  const isVisited = visited.has(st.id);
                  const isHere = currentRoom.id === rm.id;
                  return (
                    <button
                      key={rm.id}
                      type="button"
                      className={`rp-map-item ${isHere ? "rp-map-item-here" : ""}`}
                      onClick={() => warpToRoom(rm)}
                    >
                      <span
                        className="rp-map-dot"
                        style={{ backgroundColor: rm.accent }}
                        aria-hidden="true"
                      />
                      <span className="rp-map-info">
                        <strong>DECK 0{rm.deck} · {rm.name}</strong>
                        <small>{st.label} — {st.hint}</small>
                      </span>
                      <span className={`rp-map-badge ${isVisited ? "rp-map-badge-done" : ""}`}>
                        {isVisited ? "READ" : isHere ? "HERE" : "WARP"}
                      </span>
                    </button>
                  );
                })}
              </div>
              <footer className="rp-panel-footer">PRESS M OR ESC TO CLOSE</footer>
            </section>
          </div>
        )}

        {panel && (
          <RocketInfoPanel
            stationId={panel}
            onClose={() => {
              gameAudio.playClose();
              setPanel(null);
            }}
          />
        )}
      </div>

      {!showTouchPad && (
        <footer className="rp-hud-bottom">
          <div className="rp-key-hints" aria-hidden="true">
            <span><kbd>A</kbd><kbd>D</kbd> WALK</span>
            <span><kbd>W</kbd><kbd>S</kbd> LIFT / LADDER</span>
            <span><kbd>SPACE</kbd> JUMP · JET</span>
            <span><kbd>ENTER</kbd> USE</span>
            <span><kbd>M</kbd> DECKS</span>
            <span><kbd>ESC</kbd> CLOSE</span>
          </div>
        </footer>
      )}
    </div>
  );
}
