"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "./ThemeProvider";

type TextZone = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

type Star = {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  phase: number;
  speed: number;
  twinkleAmount: number;
  pointerOpacity: number;
};

type Snowflake = {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  speed: number;
  drift: number;
  windFactor: number;
  phase: number;
  rotation: number;
  rotationSpeed: number;
  crystalline: boolean;
  foreground: boolean;
};

type StarConnection = {
  from: number;
  to: number;
  opacity: number;
};

type DisplacedSnow = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  radius: number;
  opacity: number;
  lifetime: number;
};

const STAR_MOUSE_RADIUS = 150;
const STAR_CONNECTION_RADIUS = 110;
const SNOW_BIN_WIDTH = 4;
const MAX_DISPLACED_SNOW = 120;
const TEXT_ZONE_SELECTORS =
  "h1,.hero-description,.hero-actions,.hero-greeting,.hero-role,.page-heading .section-lead,.contact-intro,.contact-form-heading";
const FOOTER_TEXT_ZONE_SELECTORS =
  ".footer-identity strong,.footer-identity span,.footer-contact a,.footer-top-button,.footer-bottom span";

function measureTextZones(): TextZone[] {
  return Array.from(document.querySelectorAll<HTMLElement>(TEXT_ZONE_SELECTORS))
    .map((element) => {
      const { left, top, right, bottom, width, height } = element.getBoundingClientRect();
      return width > 0 && height > 0 ? { left, top, right, bottom } : null;
    })
    .filter((zone): zone is TextZone => zone !== null);
}

function measureFooterTextZones(): TextZone[] {
  return Array.from(document.querySelectorAll<HTMLElement>(FOOTER_TEXT_ZONE_SELECTORS))
    .map((element) => {
      const { left, top, right, bottom, width, height } = element.getBoundingClientRect();
      return width > 0 && height > 0 ? { left, top, right, bottom } : null;
    })
    .filter((zone): zone is TextZone => zone !== null);
}

export function MonochromeUniverse() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textZonesRef = useRef<TextZone[]>([]);
  const footerTextZonesRef = useRef<TextZone[]>([]);
  const { theme } = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      textZonesRef.current = measureTextZones();
      footerTextZonesRef.current = measureFooterTextZones();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const acquiredContext = canvas.getContext("2d");
    if (!acquiredContext) return;
    const context: CanvasRenderingContext2D = acquiredContext;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let reducedMotion = reducedMotionQuery.matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let previousTime = 0;
    let pointerX = -1000;
    let pointerY = -1000;
    let pointerActive = false;
    let draggingPointerId: number | null = null;
    let lastScatterTime = 0;
    let stars: Star[] = [];
    let snowflakes: Snowflake[] = [];
    let connections: StarConnection[] = [];
    let snowSurface = new Float32Array(0);
    const displacedSnow: DisplacedSnow[] = [];

    const random = (min: number, max: number) => min + Math.random() * (max - min);
    const randomCount = (min: number, max: number) => Math.floor(random(min, max + 1));
    const randomSnowX = () => {
      const edgeWidth = width * 0.25;
      if (Math.random() < 0.58) {
        return Math.random() < 0.5
          ? random(0, edgeWidth)
          : random(width - edgeWidth, width);
      }
      return random(0, width);
    };

    const createParticles = () => {
      const compact = window.innerWidth < 768 || !finePointer;
      const starCount = compact ? 52 : randomCount(90, 140);
      const snowCount = compact ? 40 : randomCount(60, 90);

      stars = Array.from({ length: starCount }, () => ({
        x: random(0, width),
        y: random(0, height),
        radius: random(0.45, 1.35),
        opacity: random(0.28, 0.76),
        phase: random(0, Math.PI * 2),
        speed: random(0.35, 1.1),
        twinkleAmount: Math.random() < 0.28 ? 0 : random(0.025, 0.11),
        pointerOpacity: 0,
      }));

      snowflakes = Array.from({ length: snowCount }, () => {
        const depth = Math.random();
        const foreground = depth > 0.97;
        const medium = depth > 0.8;
        return {
          x: randomSnowX(),
          y: random(0, height),
          radius: foreground
            ? random(2, 2.8)
            : medium
              ? random(1.2, 1.8)
              : random(0.6, 1.15),
          opacity: foreground
            ? random(0.44, 0.62)
            : medium
              ? random(0.34, 0.52)
              : random(0.23, 0.42),
          speed: foreground
            ? random(16, 25)
            : medium
              ? random(23, 37)
              : random(32, 50),
          drift: foreground
            ? random(4, 8)
            : medium
              ? random(5, 11)
              : random(6, 14),
          windFactor: random(0.8, 1.15),
          phase: random(0, Math.PI * 2),
          rotation: random(0, Math.PI * 2),
          rotationSpeed: random(-0.45, 0.45),
          crystalline: foreground || Math.random() < 0.06,
          foreground,
        };
      });

      const candidates: Array<{ from: number; to: number; distance: number }> = [];
      for (let from = 0; from < stars.length; from += 1) {
        for (let to = from + 1; to < stars.length; to += 1) {
          const dx = stars[from].x - stars[to].x;
          const dy = stars[from].y - stars[to].y;
          const distance = Math.hypot(dx, dy);
          if (distance < STAR_CONNECTION_RADIUS) candidates.push({ from, to, distance });
        }
      }

      candidates.sort((a, b) => a.distance - b.distance);
      const degree = new Array(stars.length).fill(0) as number[];
      connections = [];
      for (const candidate of candidates) {
        if (connections.length >= 36) break;
        if (degree[candidate.from] >= 2 || degree[candidate.to] >= 2) continue;
        connections.push({ from: candidate.from, to: candidate.to, opacity: 0 });
        degree[candidate.from] += 1;
        degree[candidate.to] += 1;
      }
    };

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      const previousWidth = width;
      const previousHeight = height;
      const previousSurface = snowSurface;
      const nextWidth = window.innerWidth;
      if (previousWidth > 0 && window.matchMedia("(pointer: coarse)").matches && nextWidth === previousWidth) {
        return;
      }
      width = nextWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      textZonesRef.current = measureTextZones();
      footerTextZonesRef.current = measureFooterTextZones();
      const binCount = Math.ceil(width / SNOW_BIN_WIDTH) + 1;
      snowSurface = new Float32Array(binCount);
      if (previousWidth > 0 && previousSurface.length > 0) {
        for (let index = 0; index < binCount; index += 1) {
          const oldPosition = (index * SNOW_BIN_WIDTH / width) * (previousSurface.length - 1);
          const lower = Math.floor(oldPosition);
          const upper = Math.min(lower + 1, previousSurface.length - 1);
          const blend = oldPosition - lower;
          snowSurface[index] = previousSurface[lower] * (1 - blend) + previousSurface[upper] * blend;
        }
        for (const particle of displacedSnow) {
          particle.x = (particle.x / previousWidth) * width;
          particle.y = height - (previousHeight - particle.y);
        }
      }
      createParticles();
      if (reducedMotion) draw(performance.now());
    };

    const surfaceHeightAt = (x: number) => {
      if (!snowSurface.length) return 0;
      const position = Math.max(0, Math.min(x / SNOW_BIN_WIDTH, snowSurface.length - 1));
      const lower = Math.floor(position);
      const upper = Math.min(lower + 1, snowSurface.length - 1);
      const blend = position - lower;
      return snowSurface[lower] * (1 - blend) + snowSurface[upper] * blend;
    };

    const depositSnow = (x: number, amount: number) => {
      const center = Math.round(x / SNOW_BIN_WIDTH);
      const maximumHeight = Math.min(58, Math.max(22, height * 0.08));
      const spread = [0.08, 0.3, 0.68, 1, 0.68, 0.3, 0.08];
      for (let offset = -3; offset <= 3; offset += 1) {
        const index = center + offset;
        if (index < 0 || index >= snowSurface.length) continue;
        snowSurface[index] = Math.min(
          maximumHeight,
          snowSurface[index] + amount * spread[offset + 3],
        );
      }
    };

    const isInteractiveTarget = (target: EventTarget | null) =>
      target instanceof Element &&
      Boolean(target.closest("a,button,input,textarea,select,form,label,iframe,[contenteditable='true'],[role='button'],.site-header"));

    const isOverSnow = (x: number, y: number) =>
      y >= height - surfaceHeightAt(x) - 10 && y <= height + 2 && surfaceHeightAt(x) > 0.5;

    const carveSnow = (x: number, y: number, dragging: boolean, timestamp: number) => {
      const radius = dragging ? 34 : 23;
      const strength = dragging ? 1.7 : 0.7;
      const firstBin = Math.max(0, Math.floor((x - radius) / SNOW_BIN_WIDTH));
      const lastBin = Math.min(snowSurface.length - 1, Math.ceil((x + radius) / SNOW_BIN_WIDTH));
      const scatterSources: Array<{ x: number; y: number }> = [];
      let removed = 0;

      for (let index = firstBin; index <= lastBin; index += 1) {
        const binX = index * SNOW_BIN_WIDTH;
        const distance = Math.abs(binX - x);
        if (distance >= radius) continue;
        const surfaceY = height - snowSurface[index];
        if (snowSurface[index] <= 0.05 || y < surfaceY - 8) continue;
        const influence = 1 - distance / radius;
        const amount = Math.min(snowSurface[index], strength * influence * influence);
        snowSurface[index] -= amount;
        removed += amount;
        if (index % 2 === 0 && amount > 0.15) {
          scatterSources.push({ x: binX, y: surfaceY });
        }
      }

      if (removed > 0 && timestamp - lastScatterTime > 38) {
        lastScatterTime = timestamp;
        for (const source of scatterSources.slice(0, 3)) {
          if (displacedSnow.length >= MAX_DISPLACED_SNOW) break;
          let directionX = source.x - x;
          let directionY = source.y - y;
          const length = Math.hypot(directionX, directionY) || 1;
          directionX /= length;
          directionY /= length;
          displacedSnow.push({
            x: source.x,
            y: source.y,
            velocityX: directionX * random(18, 38) + random(-5, 5),
            velocityY: directionY * random(18, 32) - random(8, 16),
            radius: random(0.7, 1.6),
            opacity: random(0.3, 0.65),
            lifetime: random(2.2, 3.8),
          });
        }
      }
    };

    const textVisibilityAt = (x: number, y: number) => {
      let visibility = 1;
      for (const zone of textZonesRef.current) {
        const dx = Math.max(zone.left - x, 0, x - zone.right);
        const dy = Math.max(zone.top - y, 0, y - zone.bottom);
        const distance = Math.hypot(dx, dy);
        if (distance >= 54) continue;
        const progress = distance / 54;
        const falloff = 1 - progress * progress * (3 - 2 * progress);
        visibility = Math.min(visibility, 1 - falloff * 0.62);
      }
      return visibility;
    };

    const snowVisibilityAt = (x: number, y: number, foreground: boolean) => {
      let visibility = textVisibilityAt(x, y);
      const fadeDistance = foreground ? 78 : 58;
      const minimumOpacity = foreground ? 0.18 : 0.45;
      for (const zone of footerTextZonesRef.current) {
        const dx = Math.max(zone.left - x, 0, x - zone.right);
        const dy = Math.max(zone.top - y, 0, y - zone.bottom);
        const distance = Math.hypot(dx, dy);
        if (distance >= fadeDistance) continue;
        const progress = distance / fadeDistance;
        const falloff = 1 - progress * progress * (3 - 2 * progress);
        visibility = Math.min(visibility, 1 - falloff * (1 - minimumOpacity));
      }
      return visibility;
    };

    const drawStarField = (time: number, delta: number) => {
      for (const star of stars) {
        const twinkle = reducedMotion || star.twinkleAmount === 0
          ? 1
          : 1 - star.twinkleAmount * (0.5 - Math.sin(time * star.speed + star.phase) * 0.5);
        const textVisibility = textVisibilityAt(star.x, star.y);
        const dx = star.x - pointerX;
        const dy = star.y - pointerY;
        const distance = Math.hypot(dx, dy);
        const targetOpacity = pointerActive && distance < STAR_MOUSE_RADIUS
          ? 1 - distance / STAR_MOUSE_RADIUS
          : 0;
        const easing = reducedMotion ? 1 : 1 - Math.exp(-delta * 7);
        star.pointerOpacity += (targetOpacity - star.pointerOpacity) * easing;

        context.beginPath();
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(255,255,255,${star.opacity * twinkle * textVisibility})`;
        context.fill();

        if (star.pointerOpacity > 0.005) {
          context.beginPath();
          context.moveTo(pointerX, pointerY);
          context.lineTo(star.x, star.y);
          context.strokeStyle = `rgba(255,255,255,${star.pointerOpacity * 0.16 * textVisibility})`;
          context.lineWidth = 0.55;
          context.stroke();
        }
      }

      for (const connection of connections) {
        const from = stars[connection.from];
        const to = stars[connection.to];
        const fromDistance = Math.hypot(from.x - pointerX, from.y - pointerY);
        const toDistance = Math.hypot(to.x - pointerX, to.y - pointerY);
        const nearestDistance = Math.min(fromDistance, toDistance);
        const targetOpacity = pointerActive && nearestDistance < STAR_MOUSE_RADIUS
          ? (1 - nearestDistance / STAR_MOUSE_RADIUS) * 0.14
          : 0;
        const easing = reducedMotion ? 1 : 1 - Math.exp(-delta * 7);
        connection.opacity += (targetOpacity - connection.opacity) * easing;
        if (connection.opacity <= 0.005) continue;

        context.beginPath();
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
        const textVisibility = Math.min(
          textVisibilityAt(from.x, from.y),
          textVisibilityAt(to.x, to.y),
        );
        context.strokeStyle = `rgba(255,255,255,${connection.opacity * textVisibility})`;
        context.lineWidth = 0.5;
        context.stroke();
      }

      if (pointerActive) {
        const glow = context.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, 28);
        glow.addColorStop(0, "rgba(255,255,255,0.035)");
        glow.addColorStop(1, "rgba(255,255,255,0)");
        context.fillStyle = glow;
        context.fillRect(pointerX - 28, pointerY - 28, 56, 56);
      }
    };

    const drawSnowfall = (time: number, delta: number) => {
      const wind = Math.sin(time * 0.12) * 3.2 + Math.sin(time * 0.2 + 1.4) * 1.3;
      for (const flake of snowflakes) {
        if (!reducedMotion) {
          flake.y += flake.speed * delta;
          flake.x += (
            wind * flake.windFactor +
            Math.sin(time * 0.58 + flake.phase) * flake.drift
          ) * delta;
          flake.rotation += flake.rotationSpeed * delta;
          if (flake.y + flake.radius >= height - surfaceHeightAt(flake.x)) {
            depositSnow(flake.x, random(1.1, 1.7));
            flake.y = -flake.radius - random(0, 30);
            flake.x = randomSnowX();
          }
          if (flake.x < -4) flake.x = width + 4;
          if (flake.x > width + 4) flake.x = -4;
        }

        context.save();
        context.translate(flake.x, flake.y);
        context.rotate(flake.rotation);
        const textVisibility = snowVisibilityAt(flake.x, flake.y, flake.foreground);
        context.fillStyle = `rgba(132,142,152,${flake.opacity * textVisibility})`;
        if (flake.crystalline) {
          context.strokeStyle = `rgba(132,142,152,${flake.opacity * textVisibility * 0.8})`;
          context.lineWidth = 0.55;
          context.beginPath();
          context.moveTo(-flake.radius, 0);
          context.lineTo(flake.radius, 0);
          context.moveTo(0, -flake.radius);
          context.lineTo(0, flake.radius);
          context.stroke();
        } else {
          context.beginPath();
          context.arc(0, 0, flake.radius, 0, Math.PI * 2);
          context.fill();
        }
        context.restore();
      }

      if (!reducedMotion) {
        for (let index = 1; index < snowSurface.length - 1; index += 1) {
          const curvature = snowSurface[index - 1] + snowSurface[index + 1] - 2 * snowSurface[index];
          snowSurface[index] += curvature * delta * 0.18;
        }
      }

      const snowGradient = context.createLinearGradient(0, height - 64, 0, height);
      snowGradient.addColorStop(0, "rgba(255,255,255,0.94)");
      snowGradient.addColorStop(0.18, "rgba(250,252,253,0.95)");
      snowGradient.addColorStop(0.55, "rgba(237,241,244,0.96)");
      snowGradient.addColorStop(1, "rgba(220,226,231,0.98)");
      context.beginPath();
      context.moveTo(0, height - snowSurface[0]);
      for (let index = 1; index < snowSurface.length; index += 1) {
        const previousX = (index - 1) * SNOW_BIN_WIDTH;
        const currentX = Math.min(index * SNOW_BIN_WIDTH, width);
        const previousY = height - snowSurface[index - 1];
        const currentY = height - snowSurface[index];
        const midpoint = (previousX + currentX) / 2;
        context.quadraticCurveTo(previousX, previousY, midpoint, (previousY + currentY) / 2);
      }
      context.lineTo(width, height - surfaceHeightAt(width));
      context.lineTo(width, height);
      context.lineTo(0, height);
      context.closePath();
      context.fillStyle = snowGradient;
      context.fill();
      context.beginPath();
      context.moveTo(0, height - snowSurface[0]);
      for (let index = 1; index < snowSurface.length; index += 1) {
        const x = Math.min(index * SNOW_BIN_WIDTH, width);
        context.lineTo(x, height - snowSurface[index]);
      }
      context.strokeStyle = "rgba(150,160,169,0.13)";
      context.lineWidth = 2;
      context.stroke();
      context.beginPath();
      context.moveTo(0, height - snowSurface[0] - 0.4);
      for (let index = 1; index < snowSurface.length; index += 1) {
        const x = Math.min(index * SNOW_BIN_WIDTH, width);
        context.lineTo(x, height - snowSurface[index] - 0.4);
      }
      context.strokeStyle = "rgba(255,255,255,0.78)";
      context.lineWidth = 0.8;
      context.stroke();

      for (let index = displacedSnow.length - 1; index >= 0; index -= 1) {
        const particle = displacedSnow[index];
        if (!reducedMotion) {
          particle.velocityY = Math.min(38, particle.velocityY + 24 * delta);
          particle.velocityX *= Math.exp(-2.1 * delta);
          particle.x += particle.velocityX * delta;
          particle.y += particle.velocityY * delta;
          particle.lifetime -= delta;
          if (particle.x < 0 || particle.x > width) {
            particle.x = Math.max(0, Math.min(width, particle.x));
            particle.velocityX *= -0.35;
          }

          if (particle.y + particle.radius >= height - surfaceHeightAt(particle.x)) {
            depositSnow(particle.x, particle.radius * 0.55);
            displacedSnow.splice(index, 1);
            continue;
          }
          if (particle.lifetime <= 0 || particle.y > height + 8) {
            displacedSnow.splice(index, 1);
            continue;
          }
        }

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(239,243,246,${particle.opacity})`;
        context.fill();
      }
    };

    function draw(timestamp: number) {
      const delta = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.05) : 0;
      previousTime = timestamp;
      const time = reducedMotion ? 0 : timestamp / 1000;
      context.clearRect(0, 0, width, height);
      if (theme === "dark") drawStarField(time, delta);
      else drawSnowfall(time, delta);
    }

    const animate = (timestamp: number) => {
      frame = 0;
      if (document.hidden) return;
      draw(timestamp);
      if (!reducedMotion) frame = window.requestAnimationFrame(animate);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (event.pointerType !== "touch") pointerActive = true;
      if (theme !== "light" || isInteractiveTarget(event.target)) return;
      const dragging = draggingPointerId === event.pointerId;
      if (dragging || isOverSnow(pointerX, pointerY)) {
        carveSnow(pointerX, pointerY, dragging, performance.now());
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (
        theme !== "light" ||
        isInteractiveTarget(event.target) ||
        !isOverSnow(event.clientX, event.clientY)
      ) return;
      draggingPointerId = event.pointerId;
      carveSnow(event.clientX, event.clientY, true, performance.now());
    };

    const onPointerUp = (event: PointerEvent) => {
      if (draggingPointerId === event.pointerId) draggingPointerId = null;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
      } else if (!reducedMotion && !frame) {
        previousTime = performance.now();
        frame = window.requestAnimationFrame(animate);
      } else if (reducedMotion) {
        draw(performance.now());
      }
    };

    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
        draw(performance.now());
      } else if (!document.hidden && !frame) {
        previousTime = performance.now();
        frame = window.requestAnimationFrame(animate);
      }
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotionQuery.addEventListener("change", onMotionPreferenceChange);
    draw(performance.now());
    if (!reducedMotion) frame = window.requestAnimationFrame(animate);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.removeEventListener("change", onMotionPreferenceChange);
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="monochrome-universe" aria-hidden="true" />;
}
