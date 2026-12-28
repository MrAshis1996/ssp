"use client";

import React, { useEffect, useRef } from "react";

interface Hero3DCanvasProps {
  /** Subtle overlay mode when a real MP4 video is playing behind the canvas */
  overlayOnly?: boolean;
  isPlaying?: boolean;
}

/**
 * Hero3DCanvas — Full-Screen Cinematic Motion Film Canvas
 * Renders rising warm golden kitchen embers, soft volumetric amber steam/smoke wisps,
 * sweeping luxury light beams, bokeh orbs, and delicate 3D rotating golden rings.
 * Zero static images — pure real-time 60fps cinema behind hero text (or subtle overlay on MP4).
 */
export function Hero3DCanvas({
  overlayOnly = false,
  isPlaying = true,
}: Hero3DCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const handlePointerMove = (e: MouseEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("mousemove", handlePointerMove, { passive: true });

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return () => window.removeEventListener("mousemove", handlePointerMove);
    }

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Rising golden flame embers / culinary sparks
    const embers = Array.from({ length: overlayOnly ? 40 : 90 }, (_, i) => ({
      x: ((Math.sin(i * 19.37) * 43758.5453) % 1 + 1) % 1,
      y: ((Math.sin(i * 73.91) * 43758.5453) % 1 + 1) % 1,
      size: 0.9 + ((i * 11) % 10) * 0.28,
      speedY: 0.015 + ((i * 7) % 10) * 0.004,
      drift: 0.008 + ((i * 13) % 8) * 0.002,
      phase: i * 0.83,
      depth: 0.35 + ((i * 17) % 10) * 0.08,
    }));

    // Large dreamy volumetric bokeh / warm dining light orbs
    const bokehOrbs = Array.from({ length: 12 }, (_, i) => ({
      x: ((Math.sin(i * 41.23) * 43758.5453) % 1 + 1) % 1,
      y: ((Math.sin(i * 11.71) * 43758.5453) % 1 + 1) % 1,
      r: 80 + (i % 5) * 48,
      speedX: (i % 2 === 0 ? 1 : -1) * (0.006 + (i % 4) * 0.002),
      speedY: 0.005 + (i % 3) * 0.002,
      phase: i * 1.15,
      hue: i % 3 === 0 ? "226,184,102" : i % 3 === 1 ? "201,132,62" : "243,222,176",
    }));

    // Subtle 3D orbital golden rings centered behind headline
    const buildRing = (radius: number, tiltX: number, tiltZ: number, segments = 100) => {
      const pts: Array<{ x: number; y: number; z: number }> = [];
      for (let i = 0; i <= segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        const x0 = Math.cos(a) * radius;
        const y0 = Math.sin(a) * radius;
        const y1 = y0 * Math.cos(tiltX);
        const z1 = y0 * Math.sin(tiltX);
        const x2 = x0 * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
        const y2 = x0 * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);
        pts.push({ x: x2, y: y2, z: z1 });
      }
      return pts;
    };

    const rings = [
      { pts: buildRing(290, 1.18, 0.14), speedY: 0.14, speedX: 0.05, alpha: 0.24 },
      { pts: buildRing(370, 1.32, -0.35), speedY: -0.09, speedX: 0.04, alpha: 0.15 },
    ];

    let elapsed = 0;
    let lastTs = performance.now();

    const render = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      if (!reducedMotion && isPlaying) {
        elapsed += dt;
      }

      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      if (width < 2 || height < 2) {
        rafId = requestAnimationFrame(render);
        return;
      }

      if (!overlayOnly) {
        // Deep obsidian-amber cinematic backdrop gradient
        const bg = ctx.createRadialGradient(
          width * (0.5 + pointer.x * 0.06),
          height * (0.48 + pointer.y * 0.05),
          20,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.78
        );
        bg.addColorStop(0, "rgba(74, 48, 22, 0.52)");
        bg.addColorStop(0.38, "rgba(28, 20, 12, 0.9)");
        bg.addColorStop(1, "rgba(6, 6, 8, 1)");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Moving warm bokeh lights (simulates blurred luxury dining chandelier ambiance)
        bokehOrbs.forEach((orb) => {
          const ox =
            ((orb.x + Math.sin(elapsed * orb.speedX * 6 + orb.phase) * 0.08 + 1) % 1) *
            width;
          const oy =
            ((orb.y + Math.cos(elapsed * orb.speedY * 6 + orb.phase) * 0.08 + 1) % 1) *
            height;
          const pulse = 0.08 + 0.05 * Math.sin(elapsed * 0.7 + orb.phase);
          const grad = ctx.createRadialGradient(ox, oy, 4, ox, oy, orb.r);
          grad.addColorStop(0, `rgba(${orb.hue}, ${pulse.toFixed(3)})`);
          grad.addColorStop(1, `rgba(${orb.hue}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(ox, oy, orb.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // Subtle sweeping cinema light beam
        const sweepX = (Math.sin(elapsed * 0.25) * 0.5 + 0.5) * width;
        const beam = ctx.createLinearGradient(sweepX - 240, 0, sweepX + 240, height);
        beam.addColorStop(0, "rgba(226,197,135,0)");
        beam.addColorStop(0.5, "rgba(226,197,135,0.045)");
        beam.addColorStop(1, "rgba(226,197,135,0)");
        ctx.fillStyle = beam;
        ctx.fillRect(0, 0, width, height);
      }

      // Centered 3D orbital golden rings behind typography
      const cx = width * 0.5 + pointer.x * 20;
      const cy = height * 0.46 + pointer.y * 14;
      const scaleFactor = Math.min(width / 1280, 1.15);

      rings.forEach((ring) => {
        const ay = elapsed * ring.speedY + pointer.x * 0.35;
        const ax = elapsed * ring.speedX + pointer.y * 0.22;
        const cosY = Math.cos(ay);
        const sinY = Math.sin(ay);
        const cosX = Math.cos(ax);
        const sinX = Math.sin(ax);

        ctx.beginPath();
        ring.pts.forEach((p, idx) => {
          const rx = (p.x * cosY - p.z * sinY) * scaleFactor;
          const rz1 = (p.x * sinY + p.z * cosY) * scaleFactor;
          const ry = (p.y * cosX - rz1 * sinX) * scaleFactor;
          const rz = p.y * sinX + rz1 * cosX;
          const persp = 760 / (760 + rz + 320);
          const sx = cx + rx * persp;
          const sy = cy + ry * persp;
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });

        ctx.strokeStyle = `rgba(226, 197, 135, ${overlayOnly ? ring.alpha * 0.55 : ring.alpha})`;
        ctx.lineWidth = 1.05;
        ctx.stroke();
      });

      // Rising warm golden kitchen embers
      embers.forEach((e) => {
        const py = ((e.y - elapsed * e.speedY) % 1 + 1) % 1 * height;
        const px =
          ((e.x + Math.sin(elapsed * 0.9 + e.phase) * e.drift + pointer.x * 0.015 * e.depth) %
            1 +
            1) %
          1 *
          width;
        const twinkle = 0.3 + 0.7 * Math.sin(elapsed * 2.4 + e.phase);
        const alpha = (overlayOnly ? 0.25 : 0.45) * twinkle * e.depth;

        ctx.beginPath();
        ctx.arc(px, py, e.size * e.depth, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(243, 210, 140, ${alpha.toFixed(3)})`;
        ctx.fill();
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handlePointerMove);
    };
  }, [overlayOnly, isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
