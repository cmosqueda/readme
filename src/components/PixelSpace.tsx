import { useLayoutEffect, useRef } from "react";
import { usePersona } from "../context/persona";

const SPACE_PALETTES = {
  dark: {
    stars: ["#386293", "#6998c8", "#b6d9ff"],
    planet: ["#101f43", "#19345e", "#244a77", "#366798", "#5284b2", "#78a5cb"],
    rings: ["#527da7", "#375c85", "#253d65"],
    ship: ["#20457e", "#528ee6", "#b6d9ff", "#36c0ef", "#e4f2ff"],
    trail: "#2b6db2",
    spark: "#8fdcff",
    comet: ["#d4eaff", "#5385b7"],
  },
  light: {
    stars: ["#a5bdd8", "#789cbe", "#527db1"],
    planet: ["#8ba9ce", "#9bb7d9", "#acc9e6", "#bfd8ef", "#d2e4f7", "#e8f3fc"],
    rings: ["#6b91bd", "#90b0d2", "#a3bfdc"],
    ship: ["#416a99", "#668ec1", "#a2c5eb", "#4f98c8", "#f5fbff"],
    trail: "#9ebde2",
    spark: "#5c90c7",
    comet: ["#739dcb", "#9cbce0"],
  },
};
type SpacePalette = (typeof SPACE_PALETTES)[keyof typeof SPACE_PALETTES];
const RING_SCALES = [1.36, 1.64, 1.78];
const SHIP_PIXELS = [
  "     00       ",
  "    0110      ",
  "  001222100   ",
  "0112224422210 ",
  "13324442222210",
  "0111222221100 ",
  "  001111100   ",
  "    0010      ",
];
const STARS = Array.from({ length: 72 }, (_, index) => ({
  x: (index * .6180339 + .03) % 1,
  y: (index * .4142136 + .11) % 1,
  layer: index % 3,
}));

function makePlanet(radius: number, palette: SpacePalette) {
  const sprite = document.createElement("canvas");
  const center = radius * 2 + 1;
  sprite.width = sprite.height = center * 2 + 1;
  const context = sprite.getContext("2d");
  if (!context) return sprite;
  const ctx = context;

  function drawRings(start: number, end: number) {
    const tilt = -.42;
    for (const [index, scale] of RING_SCALES.entries()) {
      ctx.fillStyle = palette.rings[index];
      for (let angle = start; angle <= end; angle += .7 / (radius * scale)) {
        const along = Math.cos(angle) * radius * scale;
        const across = Math.sin(angle) * radius * scale * .31;
        const x = along * Math.cos(tilt) - across * Math.sin(tilt);
        const y = along * Math.sin(tilt) + across * Math.cos(tilt);
        ctx.fillRect(center + Math.round(x), center + Math.round(y), 1, 1);
      }
    }
  }

  drawRings(Math.PI, Math.PI * 2);
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      const distance = (x * x + y * y) / (radius * radius);
      if (distance > 1) continue;
      const depth = Math.sqrt(1 - distance);
      const light = Math.max(0, -.44 * x / radius - .57 * y / radius + .66 * depth);
      const bands = Math.sin(y * .65 + x * .21 + depth * 3);
      const shade = Math.round(light * 4.7 + (bands > .58 ? 1 : 0));
      ctx.fillStyle = palette.planet[shade];
      ctx.fillRect(center + x, center + y, 1, 1);
    }
  }
  drawRings(0, Math.PI);
  return sprite;
}

function drawRocket(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, palette: SpacePalette) {
  ctx.fillStyle = palette.trail;
  const exhaust = 4 + Math.round(Math.sin(time * 14));
  ctx.fillRect(x - exhaust, y + 4, exhaust, 1);
  ctx.fillStyle = palette.spark;
  ctx.fillRect(x - 2, y + 4, 2, 1);
  SHIP_PIXELS.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) {
      const pixel = row[dx];
      if (pixel === " ") continue;
      ctx.fillStyle = palette.ship[Number(pixel)];
      ctx.fillRect(x + dx, y + dy, 1, 1);
    }
  });
}

export default function PixelSpace({ scene }: { scene: "intro" | "footer" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const { theme } = usePersona();

  useLayoutEffect(() => {
    const element = canvasRef.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const canvas = element;
    const ctx = context;
    const intro = scene === "intro";
    const palette = SPACE_PALETTES[theme];

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame = 0;
    let lastFrame = 0;
    let time = elapsed.current;
    let planet: HTMLCanvasElement;
    let compact = false;

    function draw() {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      const span = width + 4;
      for (const [index, star] of STARS.entries()) {
        const drift = time * (star.layer + 1) * 2.2;
        const x = Math.floor((star.x * span + (intro ? span - drift % span : drift)) % span) - 2;
        const y = Math.floor(star.y * height);
        ctx.globalAlpha = .68 + Math.sin(time * 1.1 + index * 2.4) * .27;
        ctx.fillStyle = palette.stars[star.layer];
        ctx.fillRect(x, y, 1, 1);
        if (index % 13 === 2) {
          ctx.fillRect(x - 1, y, 3, 1);
          ctx.fillRect(x, y - 1, 1, 3);
        }
      }
      ctx.globalAlpha = 1;

      const centerX = width * (intro ? .73 : compact ? .83 : .79) + Math.sin(time * .3) * 4;
      const centerY = height * (intro ? .48 : compact ? .34 : .43) + Math.sin(time * .65) * 3;
      ctx.drawImage(planet, Math.round(centerX - planet.width / 2), Math.round(centerY - planet.height / 2));

      if (intro) {
        const flight = time * 4.8 + width * .28;
        const x = Math.round(flight % (width + 36) - 18);
        const y = Math.round(height * .48 + Math.sin(time * .82 + .4) * height * .12);
        drawRocket(ctx, x, y, time, palette);
        return;
      }

      const comet = (time + 1.2) % 12;
      if (comet < 3) {
        const x = Math.round(width * .95 - comet * width * .16);
        const y = Math.round(height * .15 + comet * height * .13);
        ctx.globalAlpha = Math.sin(comet / 3 * Math.PI);
        ctx.fillStyle = palette.comet[0];
        ctx.fillRect(x, y, 2, 1);
        ctx.fillStyle = palette.comet[1];
        ctx.fillRect(x + 2, y - 1, 3, 1);
        ctx.fillRect(x + 5, y - 2, 2, 1);
        ctx.globalAlpha = 1;
      }
    }

    function resize() {
      const { clientWidth, clientHeight } = canvas;
      const pixelSize = Math.max(2.5, clientWidth / 460);
      canvas.width = Math.max(1, Math.round(clientWidth / pixelSize));
      canvas.height = Math.max(1, Math.round(clientHeight / pixelSize));
      compact = clientWidth < 550;
      const radius = Math.max(7, Math.round(Math.min(canvas.width * .14, canvas.height * (intro ? .32 : compact ? .17 : .27), 35)));
      planet = makePlanet(radius, palette);
      draw();
    }

    function tick(now: number) {
      const elapsed = now - lastFrame;
      if (elapsed >= 30) {
        if (lastFrame) time += Math.min(elapsed, 80) / 1000;
        lastFrame = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }

    function updateMotion() {
      if (visible && !document.hidden && !motionPreference.matches) {
        if (!frame) frame = requestAnimationFrame(tick);
        return;
      }
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
    }

    resize();
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateMotion();
    });
    visibility.observe(canvas);
    document.addEventListener("visibilitychange", updateMotion);
    motionPreference.addEventListener("change", updateMotion);

    return () => {
      elapsed.current = time;
      cancelAnimationFrame(frame);
      size.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", updateMotion);
      motionPreference.removeEventListener("change", updateMotion);
    };
  }, [scene, theme]);

  return <canvas ref={canvasRef} className="editorial-space" aria-hidden="true" />;
}
