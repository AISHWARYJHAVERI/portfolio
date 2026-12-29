import { useEffect, useRef } from "react";
import { skills, type SkillGroup } from "@/content/skills";

const TAU = Math.PI * 2;
const CREAM = "#f8eedb";

type Point = { x: number; y: number; z: number };

/** Evenly spread points on a unit sphere (Fibonacci lattice), stepped so one group doesn't clump together. */
const nodes = skills.map((s, i) => {
  const k = (i * 7) % skills.length;
  const y = 1 - ((k + 0.5) / skills.length) * 2;
  const r = Math.sqrt(1 - y * y);
  const a = k * Math.PI * (3 - Math.sqrt(5));
  return { skill: s, p: { x: Math.cos(a) * r, y, z: Math.sin(a) * r }, color: readable(s.icon.hex) };
});

/** Brand colours too dark for the olive panel are drawn in cream. */
function readable(hex: string): string {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 118 ? CREAM : `#${hex}`;
}

/** Latitude and longitude rings. */
const rings: Point[][] = (() => {
  const steps = 56;
  const out: Point[][] = [];
  const ring = (f: (t: number) => Point) => out.push(Array.from({ length: steps + 1 }, (_, i) => f((i / steps) * TAU)));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI;
    ring((t) => ({ x: Math.cos(t) * Math.cos(a), y: Math.sin(t), z: Math.cos(t) * Math.sin(a) }));
  }
  for (let i = 1; i < 10; i++) {
    const b = -Math.PI / 2 + (i / 10) * Math.PI;
    ring((t) => ({ x: Math.cos(b) * Math.cos(t), y: Math.sin(b), z: Math.cos(b) * Math.sin(t) }));
  }
  return out;
})();

type Props = {
  selected: string | null;
  group: SkillGroup | null;
  onSelect: (name: string) => void;
};

/**
 * A globe of technology logos, drawn on a plain 2D canvas (no 3D library).
 * It turns slowly, can be dragged, and turns to face whatever is selected.
 * The buttons beside it do the same job for keyboards and screen readers.
 */
export function SkillGlobe({ selected, group, onSelect }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useRef({ selected, group, onSelect, focus: () => {}, wake: () => {} });

  useEffect(() => {
    live.current.group = group;
    live.current.onSelect = onSelect;
    live.current.selected = selected;
    live.current.focus();
  }, [selected, group, onSelect]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const state = live.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paths = nodes.map((n) => new Path2D(n.skill.icon.path));

    let w = 0;
    let h = 0;
    let yaw = 0.4;
    let pitch = -0.25;
    let velocity = 0; // yaw speed left over from a drag
    let target: { yaw: number; pitch: number } | null = null;
    let hover = -1;
    let drag: { x: number; y: number; moved: number } | null = null;
    let visible = false;
    let frame = 0;
    let last = 0;
    let drawn: { i: number; x: number; y: number; z: number; r: number }[] = [];
    const weight = nodes.map(() => 1); // eases when a group is picked

    const rotate = (p: Point): Point => {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x = p.x * cy + p.z * sy;
      const z = -p.x * sy + p.z * cy;
      return { x, y: p.y * cp - z * sp, z: p.y * sp + z * cp };
    };

    const draw = () => {
      const R = Math.min(w * 0.4, h * 0.41);
      const cx = w / 2;
      const cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      const glow = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.1, cx, cy, R);
      glow.addColorStop(0, "rgba(245, 179, 1, 0.13)");
      glow.addColorStop(1, "rgba(31, 34, 15, 0.2)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.fill();

      // Two paths, so the far side of the grid can be fainter than the near side.
      const front = new Path2D();
      const back = new Path2D();
      for (const ring of rings) {
        let a = rotate(ring[0]);
        for (let i = 1; i < ring.length; i++) {
          const b = rotate(ring[i]);
          const path = a.z + b.z > 0 ? front : back;
          path.moveTo(cx + a.x * R, cy + a.y * R);
          path.lineTo(cx + b.x * R, cy + b.y * R);
          a = b;
        }
      }
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(248, 238, 219, 0.07)";
      ctx.stroke(back);
      ctx.strokeStyle = "rgba(248, 238, 219, 0.17)";
      ctx.stroke(front);

      const size = Math.max(24, Math.min(46, R * 0.19));
      drawn = nodes
        .map((n, i) => {
          const p = rotate(n.p);
          return { i, x: cx + p.x * R * 1.1, y: cy + p.y * R * 1.1, z: p.z, r: size * (0.68 + 0.32 * (p.z + 1) / 2) };
        })
        .sort((a, b) => a.z - b.z);

      for (const d of drawn) {
        const n = nodes[d.i];
        const on = d.i === hover || n.skill.name === state.selected;
        const near = (d.z + 1) / 2;
        const s = (d.r * (on ? 1.18 : 1)) / 24;
        ctx.save();
        ctx.globalAlpha = on ? 1 : (0.2 + 0.8 * near * near) * weight[d.i];
        ctx.translate(d.x, d.y);
        if (on) {
          ctx.fillStyle = "rgba(31, 34, 15, 0.55)";
          ctx.beginPath();
          ctx.arc(0, 0, d.r * 0.98, 0, TAU);
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = "#f5b301";
          ctx.stroke();
        }
        ctx.scale(s, s);
        ctx.translate(-12, -12);
        ctx.fillStyle = n.color;
        ctx.fill(paths[d.i]);
        ctx.restore();
      }

      // Labels last, so no logo covers them.
      ctx.font = "600 13px 'Hanken Grotesk Variable', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const d of drawn) {
        const name = nodes[d.i].skill.name;
        if (d.i !== hover && name !== state.selected) continue;
        const tw = ctx.measureText(name).width + 22;
        const x = Math.max(tw / 2 + 4, Math.min(w - tw / 2 - 4, d.x));
        const y = Math.min(h - 16, d.y + d.r + 20);
        ctx.fillStyle = "#f5b301";
        ctx.beginPath();
        ctx.roundRect(x - tw / 2, y - 13, tw, 26, 13);
        ctx.fill();
        ctx.fillStyle = "#2b2e16";
        ctx.fillText(name, x, y + 0.5);
      }
    };

    const tick = (t: number) => {
      frame = 0;
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      let moving = false;

      if (target) {
        const ease = still.matches ? 1 : 1 - Math.exp(-dt * 5);
        const dy = Math.atan2(Math.sin(target.yaw - yaw), Math.cos(target.yaw - yaw));
        yaw += dy * ease;
        pitch += (target.pitch - pitch) * ease;
        moving = Math.abs(dy) + Math.abs(target.pitch - pitch) > 0.002;
      } else if (!drag) {
        yaw += velocity * dt;
        velocity *= Math.exp(-dt * 2.2);
        if (Math.abs(velocity) > 0.01) moving = true;
        if (!still.matches && hover < 0) {
          yaw += 0.16 * dt;
          moving = true;
        }
      }
      nodes.forEach((n, i) => {
        const goal = !state.group || n.skill.group === state.group ? 1 : 0.16;
        weight[i] = still.matches ? goal : weight[i] + (goal - weight[i]) * (1 - Math.exp(-dt * 8));
        if (Math.abs(goal - weight[i]) > 0.005) moving = true;
      });
      draw();
      if (moving) wake();
      else last = 0;
    };
    const wake = () => {
      if (visible && !frame) frame = requestAnimationFrame(tick);
    };
    state.wake = wake;
    state.focus = () => {
      const n = nodes.find((x) => x.skill.name === state.selected);
      if (n) {
        const flat = Math.hypot(n.p.x, n.p.z);
        velocity = 0;
        target = { yaw: Math.atan2(-n.p.x, n.p.z), pitch: Math.atan2(n.p.y, flat) };
      } else target = null;
      wake();
    };
    state.focus();

    const hit = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      for (let k = drawn.length - 1; k >= 0; k--) {
        const d = drawn[k];
        if (d.z < -0.25) break;
        if (Math.hypot(d.x - x, d.y - y) < d.r * 0.8 + 6) return d.i;
      }
      return -1;
    };
    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY, moved: 0 };
      velocity = 0;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (drag) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
        if (drag.moved > 5) {
          target = null;
          hover = -1;
          yaw += dx * 0.006;
          pitch = Math.max(-1.3, Math.min(1.3, pitch - dy * 0.006));
          velocity = dx * 0.3;
        }
      } else if (e.pointerType === "mouse") {
        hover = hit(e);
        canvas.style.cursor = hover >= 0 ? "pointer" : "grab";
      }
      wake();
    };
    const up = (e: PointerEvent) => {
      const tapped = drag && drag.moved <= 5;
      drag = null;
      if (tapped) {
        const i = hit(e);
        if (i >= 0) state.onSelect(nodes[i].skill.name);
      }
      wake();
    };
    const leave = () => {
      hover = -1;
      wake();
    };
    const cancel = () => {
      drag = null;
      wake();
    };

    const resize = new ResizeObserver(() => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    });
    resize.observe(canvas);
    // No work at all while the globe is off screen.
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = 0;
      wake();
    });
    seen.observe(canvas);

    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", cancel);
    canvas.addEventListener("pointerleave", leave);
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", cancel);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="block h-[380px] w-full self-center cursor-grab touch-pan-y select-none sm:h-[480px] lg:h-[620px]" />;
}
