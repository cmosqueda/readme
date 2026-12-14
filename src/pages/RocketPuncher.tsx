import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Map as MapIcon, Maximize, Minimize, Users, X, Zap } from "lucide-react";
import CrewDialog, { type CrewView } from "../components/CrewDialog";
import { RocketStationContent } from "../components/RocketInfoPanel";
import { createPilot, DECKS, exhibitName, exhibitNear, findRoute, jumpPilot, MISSION_COUNT, reaches, roomAt, stepPilot, stopPilot, type Exhibit, type FlightDeckId, type Point } from "../game/flightDeck";
import { createCrew, crewNear, stepCrew, type Npc } from "../game/crew";
import { characterAt, createRoomRenderer, exhibitAt, project, ROOM_VIEW, worldFromScreen, type Camera } from "../game/room";
import { setPageSeo } from "../lib/seo";
import { GITHUB_LOGIN, loadCrew, type Crew } from "../lib/githubCrew";
import { useMediaQuery } from "../lib/useMediaQuery";
import "../components/RocketStation.css";
import "./RocketPuncher.css";

const ContributionGrass = lazy(() => import("../components/ContributionGrass"));
const directions = [
  { keys: ["arrowup", "w"], x: 0, y: -1 },
  { keys: ["arrowleft", "a"], x: -1, y: 0 },
  { keys: ["arrowdown", "s"], x: 0, y: 1 },
  { keys: ["arrowright", "d"], x: 1, y: 0 },
];
type Direction = (typeof directions)[number];
type Selection = NonNullable<ReturnType<typeof exhibitAt>>;
type Route = { points: Point[]; exhibit?: Selection; idle: number };
type Touch = { start: Point; point: Point };
const FOLLOW_ZOOM = 1;
const OVERVIEW_ZOOM = .51;
const MIN_ZOOM = .42;
const MAX_ZOOM = 2.1;
const PILOT_CAMERA_HEIGHT = 13;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function RocketPuncher() {
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const pilot = useRef(createPilot());
  const camera = useRef<Camera>({ ...project(pilot.current.x, pilot.current.y, PILOT_CAMERA_HEIGHT), zoom: FOLLOW_ZOOM });
  const zoomView = useRef<Camera>({ x: 0, y: 0, zoom: FOLLOW_ZOOM });
  const overview = useRef(false);
  const touches = useRef(new Map<number, Touch>());
  const suppressClick = useRef(false);
  const held = useRef(new Map<string, Direction>());
  const visited = useRef(new Set<Exhibit>());
  const currentExhibit = useRef<Exhibit | null>(null);
  const currentRoom = useRef<FlightDeckId | undefined>("central");
  const route = useRef<Route | null>(null);
  const wake = useRef(() => {});
  const returnFocus = useRef<HTMLElement | null>(null);
  const activePanel = useRef<Exhibit | "crew" | null>(null);
  const npcs = useRef<Npc[]>([]);
  const [crew, setCrew] = useState<Crew | null>(null);
  const [crewFailed, setCrewFailed] = useState(false);
  const [crewView, setCrewView] = useState<CrewView | null>(null);
  const [deck, setDeck] = useState<FlightDeckId | undefined>("central");
  const [mapOpen, setMapOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [near, setNear] = useState<Exhibit | null>(null);
  const [panel, setPanel] = useState<Exhibit | null>(null);
  const [logs, setLogs] = useState(0);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useLayoutEffect(() => {
    if (panel && !dialog.current?.open) dialog.current?.showModal();
  }, [panel]);

  useEffect(() => {
    setPageSeo({
      title: "Rocket Puncher | Flight Deck",
      description: "Explore a connected pixel-art spacecraft in 2.5D and recover Rocket Puncher’s mission logs.",
      path: "/rocket-puncher",
    });
    window.scrollTo({ top: 0, behavior: "instant" });
    const onFullscreen = () => setFullscreen(document.fullscreenElement === stage.current);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => document.removeEventListener("fullscreenchange", onFullscreen);
  }, []);

  useEffect(() => {
    let live = true;
    loadCrew().then((data) => {
      if (!live) return;
      npcs.current = createCrew(data.members);
      setCrew(data);
      wake.current();
    }, () => live && setCrewFailed(true));
    return () => { live = false; };
  }, []);

  // Freezes the ship while a dialog is open and remembers where focus was.
  const pause = useCallback((id: Exhibit | "crew") => {
    if (activePanel.current) return false;
    activePanel.current = id;
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    route.current = null;
    held.current.clear();
    stopPilot(pilot.current);
    wake.current();
    return true;
  }, []);

  const resume = useCallback(() => {
    activePanel.current = null;
    returnFocus.current?.focus({ preventScroll: true });
    returnFocus.current = null;
    wake.current();
  }, []);

  const openCrew = useCallback((view: CrewView) => {
    if (pause("crew")) setCrewView(view);
  }, [pause]);

  const openPanel = useCallback((id: Exhibit) => {
    if (!pause(id)) return;
    if (!visited.current.has(id)) {
      visited.current.add(id);
      setLogs(visited.current.size);
    }
    setPanel(id);
  }, [pause]);

  const zoomAt = useCallback((factor: number, center: Point) => {
    const scene = canvas.current;
    if (!scene || activePanel.current) return;
    const view = zoomView.current;
    const zoom = clamp(view.zoom * factor, MIN_ZOOM, MAX_ZOOM);
    if (zoom === view.zoom) return;
    if (overview.current) {
      const bounds = scene.getBoundingClientRect();
      const anchorX = ((center.x - bounds.left) / bounds.width - .5) * scene.width;
      const anchorY = ((center.y - bounds.top) / bounds.height - .5) * scene.height;
      const offset = 1 / view.zoom - 1 / zoom;
      const maxX = scene.width * .39 / zoom;
      const maxY = scene.height * .39 / zoom;
      view.x = clamp(view.x + anchorX * offset, -maxX, maxX);
      view.y = clamp(view.y + anchorY * offset, -maxY, maxY);
    }
    view.zoom = zoom;
    wake.current();
  }, []);

  useLayoutEffect(() => {
    const scene = canvas.current;
    const context = scene?.getContext("2d", { alpha: false });
    if (!scene || !context) return;
    const render = createRoomRenderer(context);
    let frame: number | null = null;
    let previous: number | null = null;
    let elapsed = 0;

    function schedule() {
      if (frame === null && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function resize() {
      if (!scene) return;
      const { width, height } = scene.getBoundingClientRect();
      const scale = Math.min(width / ROOM_VIEW.width, height / ROOM_VIEW.height);
      if (!scale) return;
      const nextWidth = Math.round(width / scale);
      const nextHeight = Math.round(height / scale);
      if (scene.width !== nextWidth) scene.width = nextWidth;
      if (scene.height !== nextHeight) scene.height = nextHeight;
      schedule();
    }

    function tick(now: number) {
      frame = null;
      const dt = previous === null ? 1 / 60 : Math.min((now - previous) / 1000, .034);
      previous = now;
      elapsed += dt * 1000;
      const player = pilot.current;
      const input: Point = { x: 0, y: 0 };
      for (const direction of new Set(held.current.values())) {
        input.x += direction.x;
        input.y += direction.y;
      }
      const walking = route.current;
      if (walking && !activePanel.current) {
        if (walking.exhibit && reaches(player, walking.exhibit)) {
          openPanel(walking.exhibit.id);
        } else {
          let waypoint = walking.points[0];
          if (waypoint && Math.hypot(waypoint.x - player.x, waypoint.y - player.y) < .13) {
            walking.points.shift();
            waypoint = walking.points[0];
          }
          if (waypoint) {
            const dx = waypoint.x - player.x;
            const dy = waypoint.y - player.y;
            input.x = (dx - dy) * 4;
            input.y = (dx + dy) * 4;
            walking.idle = player.moving ? 0 : walking.idle + dt;
            if (walking.idle > .9) route.current = null;
          } else {
            route.current = null;
          }
        }
      }
      if (!activePanel.current) {
        stepPilot(player, input, dt);
        if (!reducedMotion) stepCrew(npcs.current, player, dt);
      }

      const nextRoom = roomAt(player);
      if (nextRoom !== currentRoom.current) {
        currentRoom.current = nextRoom;
        setDeck(nextRoom);
      }
      const next = exhibitNear(player);
      if (next !== currentExhibit.current) {
        currentExhibit.current = next;
        setNear(next);
      }

      const view = zoomView.current;
      const aim = overview.current ? { x: 213 + view.x, y: 248 + view.y } : project(player.x, player.y, PILOT_CAMERA_HEIGHT);
      const blend = reducedMotion || touches.current.size > 1 ? 1 : 1 - Math.exp(-dt * 9);
      camera.current.x += (aim.x - camera.current.x) * blend;
      camera.current.y += (aim.y - camera.current.y) * blend;
      camera.current.zoom += (view.zoom - camera.current.zoom) * blend;
      const destination = route.current?.points.at(-1) ?? null;
      render({ pilot: player, camera: camera.current, near: next, visited: visited.current, elapsed, target: destination, reduceMotion: reducedMotion, crew: npcs.current, captain: GITHUB_LOGIN });

      if (!reducedMotion || held.current.size || player.moving || (!activePanel.current && player.cooldown > 0) || route.current) schedule();
      else previous = null;
    }

    function pauseMovement() {
      held.current.clear();
      touches.current.clear();
      route.current = null;
      stopPilot(pilot.current);
    }

    function onVisibility() {
      if (document.hidden) {
        pauseMovement();
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        previous = null;
      } else schedule();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || activePanel.current || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("input, textarea, select, [contenteditable], [role='textbox']")) return;
      const key = event.key.toLowerCase();
      const direction = directions.find(({ keys }) => keys.includes(key));
      if (direction) {
        event.preventDefault();
        route.current = null;
        held.current.set(key, direction);
        schedule();
      } else if (!target?.closest("a, button") && (key === "enter" || key === "e" || key === " ")) {
        event.preventDefault();
        if (event.repeat) return;
        if (key === " ") jumpPilot(pilot.current);
        else {
          const exhibit = exhibitNear(pilot.current);
          const neighbor = crewNear(npcs.current, pilot.current);
          if (exhibit) openPanel(exhibit);
          else if (neighbor) openCrew({ login: neighbor.login });
        }
        schedule();
      }
    }

    const onKeyUp = (event: KeyboardEvent) => held.current.delete(event.key.toLowerCase());
    const onWheel = (event: WheelEvent) => {
      if (!event.deltaY || activePanel.current) return;
      event.preventDefault();
      const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scene.clientHeight : 1);
      zoomAt(Math.exp(-clamp(pixels, -160, 160) * .0025), { x: event.clientX, y: event.clientY });
    };
    wake.current = schedule;
    const observer = new ResizeObserver(resize);
    observer.observe(scene);
    scene.addEventListener("wheel", onWheel, { passive: false });
    resize();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", pauseMovement);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      scene.removeEventListener("wheel", onWheel);
      if (frame !== null) cancelAnimationFrame(frame);
      wake.current = () => {};
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", pauseMovement);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [openCrew, openPanel, reducedMotion, zoomAt]);

  function startTouch(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!touches.current.size) suppressClick.current = false;
    if (event.pointerType !== "touch") return;
    const point = { x: event.clientX, y: event.clientY };
    touches.current.set(event.pointerId, { start: point, point });
    event.currentTarget.setPointerCapture(event.pointerId);
    if (touches.current.size > 1) suppressClick.current = true;
  }

  function moveTouch(event: ReactPointerEvent<HTMLCanvasElement>) {
    const touch = touches.current.get(event.pointerId);
    if (!touch) return;
    const [first, second] = touches.current.values();
    const before = second ? Math.hypot(first.point.x - second.point.x, first.point.y - second.point.y) : 0;
    touch.point = { x: event.clientX, y: event.clientY };
    if (Math.hypot(touch.point.x - touch.start.x, touch.point.y - touch.start.y) > 12) suppressClick.current = true;
    if (before < 8 || !second) return;
    const after = Math.hypot(first.point.x - second.point.x, first.point.y - second.point.y);
    if (after < 8) return;
    zoomAt(after / before, {
      x: (first.point.x + second.point.x) / 2,
      y: (first.point.y + second.point.y) / 2,
    });
  }

  function endTouch(event: ReactPointerEvent<HTMLCanvasElement>) {
    touches.current.delete(event.pointerId);
  }

  function scenePoint(scene: HTMLCanvasElement, clientX: number, clientY: number): Point {
    const bounds = scene.getBoundingClientRect();
    return {
      x: (clientX - bounds.left) * scene.width / bounds.width,
      y: (clientY - bounds.top) * scene.height / bounds.height,
    };
  }

  function loginAt(scene: HTMLCanvasElement, point: Point) {
    const characters = [{ ...pilot.current, login: GITHUB_LOGIN }, ...npcs.current];
    return characterAt(characters, point, camera.current, scene)?.login;
  }

  function selectAt(clientX: number, clientY: number) {
    const scene = canvas.current;
    if (!scene) return;
    const point = scenePoint(scene, clientX, clientY);
    const login = loginAt(scene, point);
    if (login) {
      openCrew({ login });
      return;
    }
    const exhibit = exhibitAt(point, camera.current, scene);
    if (exhibit && reaches(pilot.current, exhibit)) {
      openPanel(exhibit.id);
      return;
    }
    const goal = exhibit ?? worldFromScreen(point, camera.current, scene);
    const points = findRoute(pilot.current, goal, exhibit);
    held.current.clear();
    stopPilot(pilot.current);
    route.current = points.length ? { points, exhibit, idle: 0 } : null;
    wake.current();
  }

  const objective = near ? `${exhibitName(near)} within reach.`
    : logs === MISSION_COUNT ? "All mission logs recovered."
    : "Follow the hallways to discover the ship’s rooms and terminals.";

  return (
    <main className="flight-deck" ref={stage}>
      <header className="flight-deck-top">
        <Link to="/"><ArrowLeft size={16} aria-hidden="true" /> Back to portfolio</Link>
        <h1>Rocket Puncher</h1>
      </header>
      <div className="flight-deck-main">
        <div className="flight-deck-frame">
          <div className="flight-deck-hud">
            <div>
              <strong>{deck ? DECKS[deck].name : "Connecting corridor"}</strong>
              <p className="flight-deck-objective" role="status">{objective}</p>
            </div>
            <div className="flight-deck-hud-actions">
              <span className="flight-deck-logs">Logs {logs}/{MISSION_COUNT}</span>
              <button type="button" className="flight-deck-button" onClick={(event) => {
                if (event.detail) event.currentTarget.blur();
                openCrew("roster");
              }}>
                <Users size={16} aria-hidden="true" /> Crew{crew && ` ${crew.members.length}`}
              </button>
              <button type="button" className="flight-deck-button" aria-pressed={mapOpen} onClick={(event) => {
                overview.current = !overview.current;
                zoomView.current = { x: 0, y: 0, zoom: overview.current ? OVERVIEW_ZOOM : FOLLOW_ZOOM };
                setMapOpen(overview.current);
                if (event.detail) event.currentTarget.blur();
                wake.current();
              }}>
                <MapIcon size={17} aria-hidden="true" /> {mapOpen ? "Follow pilot" : "Ship map"}
              </button>
              {document.fullscreenEnabled && (
                <button type="button" className="flight-deck-button" aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"} onClick={(event) => {
                  if (event.detail) event.currentTarget.blur();
                  const toggle = fullscreen ? document.exitFullscreen() : stage.current?.requestFullscreen();
                  void toggle?.catch(() => { /* The game can already fill the browser viewport. */ });
                }}>
                  {fullscreen ? <Minimize size={16} aria-hidden="true" /> : <Maximize size={16} aria-hidden="true" />}
                </button>
              )}
            </div>
          </div>
          <div className="flight-deck-scene">
          <canvas
            ref={canvas}
            className="flight-deck-canvas"
            width={ROOM_VIEW.width}
            height={ROOM_VIEW.height}
            aria-label="Interactive spacecraft map"
            aria-describedby="flight-deck-controls"
            onPointerDown={startTouch}
            onPointerMove={(event) => {
              moveTouch(event);
              if (event.pointerType === "mouse") {
                const scene = event.currentTarget;
                scene.style.cursor = loginAt(scene, scenePoint(scene, event.clientX, event.clientY)) ? "pointer" : "";
              }
            }}
            onPointerUp={endTouch}
            onPointerCancel={endTouch}
            onLostPointerCapture={endTouch}
            onClick={(event) => {
              if (!suppressClick.current) selectAt(event.clientX, event.clientY);
            }}
          >
            Your browser needs Canvas to play. <Link to="/#projects">Browse selected work.</Link>
          </canvas>
          <div className="flight-deck-crt" aria-hidden="true" />
          <div className="flight-deck-touch-actions">
            <button type="button" className="flight-deck-button" onClick={(event) => {
              if (event.detail) event.currentTarget.blur();
              jumpPilot(pilot.current);
              wake.current();
            }}>
              <Zap size={15} aria-hidden="true" /> Jump
            </button>
          </div>
          </div>
        </div>
      </div>
      <p id="flight-deck-controls" className="sr-only">Scroll or pinch to zoom. Tap or click to move, or select a character to see their ID card. WASD or arrows move, Space jumps, and Enter opens a nearby terminal or crew ID. The Crew button lists everyone.</p>

      <dialog
        ref={dialog}
        className="flight-deck-dialog"
        aria-labelledby="flight-deck-exhibit"
        style={{ "--rp-station-accent": deck ? DECKS[deck].accent : "#60a5fa" } as CSSProperties}
        onClose={() => {
          setPanel(null);
          resume();
        }}
      >
        {panel && (
          <>
            <header>
              <h2 id="flight-deck-exhibit">{exhibitName(panel)}</h2>
              <button className="flight-deck-button" type="button" aria-label="Close exhibit" onClick={() => dialog.current?.close()}><X size={20} /></button>
            </header>
            {panel === "aquarium" ? (
              <Suspense fallback={<p role="status">Loading the contribution aquarium…</p>}>
                <ContributionGrass />
              </Suspense>
            ) : <RocketStationContent stationId={panel} />}
          </>
        )}
      </dialog>

      {crewView && (
        <CrewDialog view={crewView} crew={crew} failed={crewFailed} onSelect={setCrewView} onClose={() => {
          setCrewView(null);
          resume();
        }} />
      )}
    </main>
  );
}
