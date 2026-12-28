"use client";

import React, { useEffect, useRef } from "react";

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  decay: number;
  kind: "dot" | "diamond";
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  life: number;
}

interface RibbonPoint {
  x: number;
  y: number;
  life: number;
}

/**
 * SSP HOTEL — Ambient Golden Mouse-Move Design Trail
 * Keeps the user's normal system arrow cursor completely unchanged while drawing
 * a silky flowing gold ribbon, soft ambient halo, floating diamond sparkles,
 * and subtle golden click ripples wherever the cursor moves.
 */
export function LuxuryCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!finePointer || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pointer = { x: -200, y: -200, hx: -200, hy: -200, active: false };
    const ribbon: RibbonPoint[] = [];
    const sparkles: Sparkle[] = [];
    const ripples: Ripple[] = [];

    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - pointer.x;
      const dy = e.clientY - pointer.y;
      const dist = Math.hypot(dx, dy);

      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;

      if (dist > 1.5) {
        ribbon.push({ x: e.clientX, y: e.clientY, life: 1 });
        if (ribbon.length > 26) ribbon.shift();
      }

      // Spawn delicate gold sparkles along the motion path
      const count = dist > 18 ? 3 : dist > 5 ? 2 : dist > 1.5 ? 1 : 0;
      for (let i = 0; i < count; i++) {
        sparkles.push({
          x: e.clientX + (Math.random() - 0.5) * 10,
          y: e.clientY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 0.9 - dx * 0.02,
          vy: (Math.random() - 0.5) * 0.9 - dy * 0.02 - 0.25,
          size: 1.5 + Math.random() * 2.6,
          life: 1,
          decay: 0.022 + Math.random() * 0.02,
          kind: Math.random() > 0.65 ? "diamond" : "dot",
        });
      }
      if (sparkles.length > 80) {
        sparkles.splice(0, sparkles.length - 80);
      }
    };

    const onClick = (e: MouseEvent) => {
      ripples.push({ x: e.clientX, y: e.clientY, radius: 6, life: 1 });
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const speed = 1.1 + Math.random() * 1.4;
        sparkles.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 2.2,
          life: 1,
          decay: 0.032,
          kind: "diamond",
        });
      }
    };

    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onClick);
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", resize);

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Smooth trailing soft warm-gold halo behind normal cursor
      pointer.hx += (pointer.x - pointer.hx) * 0.16;
      pointer.hy += (pointer.y - pointer.hy) * 0.16;

      if (pointer.active && pointer.hx > -100) {
        const halo = ctx.createRadialGradient(
          pointer.hx,
          pointer.hy,
          2,
          pointer.hx,
          pointer.hy,
          44
        );
        halo.addColorStop(0, "rgba(243, 222, 176, 0.22)");
        halo.addColorStop(0.5, "rgba(201, 164, 92, 0.08)");
        halo.addColorStop(1, "rgba(201, 164, 92, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointer.hx, pointer.hy, 44, 0, Math.PI * 2);
        ctx.fill();

        // Thin delicate rotating-feel outer gold ring
        ctx.beginPath();
        ctx.arc(pointer.hx, pointer.hy, 18, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(201, 164, 92, 0.42)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Flowing tapered gold silk ribbon trail
      for (let i = ribbon.length - 1; i >= 0; i--) {
        ribbon[i].life -= 0.045;
        if (ribbon[i].life <= 0) {
          ribbon.splice(i, 1);
        }
      }
      if (ribbon.length > 2) {
        for (let i = 1; i < ribbon.length; i++) {
          const prev = ribbon[i - 1];
          const curr = ribbon[i];
          const alpha = curr.life * 0.55;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(226, 197, 135, ${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(0.5, curr.life * 2.8);
          ctx.lineCap = "round";
          ctx.stroke();
        }
      }

      // Floating gold dot & 4-point diamond sparkles
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        const alpha = s.life * 0.85;
        if (s.kind === "diamond") {
          const r = s.size * s.life * 1.4;
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.fillStyle = `rgba(255, 240, 200, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * 0.35, -r * 0.35);
          ctx.lineTo(r, 0);
          ctx.lineTo(r * 0.35, r * 0.35);
          ctx.lineTo(0, r);
          ctx.lineTo(-r * 0.35, r * 0.35);
          ctx.lineTo(-r, 0);
          ctx.lineTo(-r * 0.35, -r * 0.35);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(226, 197, 135, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }

      // Click ripple rings
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += 2.6;
        rp.life -= 0.038;
        if (rp.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(226, 197, 135, ${(rp.life * 0.7).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onClick);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9995]"
    />
  );
}
