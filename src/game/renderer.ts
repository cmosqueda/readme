import {
  drawAirlockDoor,
  drawAstronaut,
  drawDeckFloorsAndShafts,
  drawDecor,
  drawElevatorBubble,
  drawElevatorShaft,
  drawParticles,
  drawPixelRadar,
  drawRoomBackground,
  drawRoomPlaque,
  drawShipExteriorHull,
  drawSpaceBackdrop,
  drawStationBubble,
  drawStationTerminal,
} from "./sprites";
import {
  deckAtY,
  deckFloorY,
  roomAt,
  rooms,
  stations,
  type ElevatorState,
  type Particle,
  type PlayerState,
  type Station,
  type StationId,
  type World,
} from "./world";

export type RenderParams = {
  ctx: CanvasRenderingContext2D;
  world: World;
  player: PlayerState;
  elevator: ElevatorState;
  camera: { x: number; y: number };
  view: { w: number; h: number };
  near: Station | null;
  atElevator: boolean;
  visited: ReadonlySet<StationId>;
  doorOpen: Record<string, number>;
  particles: Particle[];
  now: number;
  showYouTag: boolean;
  isTouch: boolean;
  showRadar?: boolean;
};

export function drawScene({
  ctx,
  world,
  player,
  elevator,
  camera,
  view,
  near,
  atElevator,
  visited,
  doorOpen,
  particles,
  now,
  showYouTag,
  isTouch,
  showRadar = true,
}: RenderParams): void {
  ctx.imageSmoothingEnabled = false;

  // 1. Deep space parallax stars, cratered moon, ringed planet
  drawSpaceBackdrop(ctx, camera, view, now);

  ctx.save();
  ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

  // 2. Outer armored spacecraft hull, tapered prow, twin animated rear thrusters
  drawShipExteriorHull(ctx, world, now);

  // 3. Room walls, riveted ribs, ceiling lights, and space viewports
  const currentRoom = roomAt(player.x, player.y);
  for (const room of rooms) {
    const roomWindows = world.windows.filter((win) => win.roomId === room.id);
    drawRoomBackground(ctx, room, roomWindows, camera, now);
  }

  // 4. Deck floor plates, hazard chevrons, girder coolant pipes, and vertical ladder shafts
  drawDeckFloorsAndShafts(ctx, world, now);

  // 5. Room furniture, tanks, consoles, bio-trees, and props
  for (const item of world.decor) {
    drawDecor(ctx, item, now);
  }

  // 6. Center vertical elevator shaft & moving illuminated cab
  drawElevatorShaft(ctx, elevator, now);

  const insideClosedLift = elevator.riding && elevator.phase !== "opening";
  if (insideClosedLift) {
    drawAstronaut(ctx, player, now, false);
  }

  // 7. Sliding bulkhead / elevator doors with floor beacons
  for (const door of world.doors) {
    drawAirlockDoor(ctx, door, doorOpen[door.id] ?? 0, elevator, now);
  }

  // 8. Crisp dark pixel room plaques
  for (const room of rooms) {
    drawRoomPlaque(ctx, room, room.id === currentRoom.id);
  }

  // 9. Interactive portfolio station pedestals + floating holograms
  for (const station of stations) {
    drawStationTerminal(
      ctx,
      station,
      near?.id === station.id,
      visited.has(station.id),
      now,
    );
  }

  // 10. Boot dust, jetpack exhaust & lift rail particles
  drawParticles(ctx, particles);

  // 11. Pixel astronaut character (when outside closed lift doors)
  if (!insideClosedLift) {
    drawAstronaut(ctx, player, now, showYouTag && !near && !atElevator);
  }

  // 12. Floating interaction pill bubble above nearby terminal or elevator
  if (near) {
    drawStationBubble(ctx, near, isTouch, now);
  } else if (atElevator && !elevator.riding) {
    drawElevatorBubble(ctx, deckFloorY(deckAtY(player.y)), isTouch, now);
  }

  ctx.restore();

  // 13. Subtle horizontal pixel scanlines (light enough to keep palette crisp)
  ctx.fillStyle = "rgba(5, 8, 17, 0.08)";
  for (let y = 0; y < view.h; y += 3) {
    ctx.fillRect(0, y, view.w, 1);
  }

  // 14. Circular green-rimmed pixel radar minimap (Ref 4)
  if (showRadar) {
    drawPixelRadar(ctx, world, player, elevator, visited, view, now);
  }
}
