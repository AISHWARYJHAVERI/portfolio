import { useRef, useState } from "react";
import { toggleNight, useNight } from "@/lib/night";

const MAX_PULL = 30;

/** A hanging lamp. Click it or tug the chain to switch night mode. */
export function Lamp({ className = "" }: { className?: string }) {
  const night = useNight();
  const [pull, setPull] = useState(0);
  const [held, setHeld] = useState(false);
  const startY = useRef(0);
  const button = useRef<HTMLButtonElement>(null);
  const shade = useRef<SVGGElement>(null);

  const release = () => {
    setHeld(false);
    setPull(0);
  };

  return (
    <button
      ref={button}
      type="button"
      aria-label="Night mode"
      aria-pressed={night}
      title={night ? "Pull for day" : "Pull for night"}
      className={`lamp ${className}`}
      data-held={held}
      style={{ "--pull": `${pull}px` } as React.CSSProperties}
      onPointerDown={(e) => {
        startY.current = e.clientY;
        e.currentTarget.setPointerCapture(e.pointerId);
        setHeld(true);
        setPull(12);
      }}
      onPointerMove={(e) => {
        if (held) setPull(Math.max(12, Math.min(MAX_PULL, 12 + e.clientY - startY.current)));
      }}
      onPointerUp={release}
      onPointerCancel={release}
      // Also fires for Enter and Space.
      onClick={() => toggleNight(shade.current ?? button.current!)}
    >
      <span className="lamp-swing">
        <span aria-hidden className="lamp-beam" />
        <svg viewBox="0 0 120 300" fill="none" aria-hidden className="relative block w-full overflow-visible">
          <defs>
            <linearGradient id="lamp-enamel" x1="14" x2="106" y1="0" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#3b4119" />
              <stop offset="0.3" stopColor="#7d8845" />
              <stop offset="0.55" stopColor="#5f6931" />
              <stop offset="1" stopColor="#2f3414" />
            </linearGradient>
            <linearGradient id="lamp-brass" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#8a6414" />
              <stop offset="0.4" stopColor="#f3cf72" />
              <stop offset="1" stopColor="#8f6a1a" />
            </linearGradient>
            <radialGradient id="lamp-bulb" cx="0.5" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#fffdf2" />
              <stop offset="0.6" stopColor="#ffe49a" />
              <stop offset="1" stopColor="#f5b301" />
            </radialGradient>
          </defs>

          {/* Pull chain, behind the shade so it slides out from under it */}
          <g className="lamp-chain">
            <path d="M80 150V258" stroke="#a87c22" strokeWidth="3.6" strokeLinecap="round" strokeDasharray="0 6" />
            <path d="M80 262c5 5 8 11 8 16a8 8 0 0 1-16 0c0-5 3-11 8-16Z" fill="url(#lamp-brass)" />
          </g>

          <path d="M60 -20V96" stroke="var(--lamp-cord)" strokeWidth="2.6" />
          <g ref={shade}>
            {/* Bulb */}
            <circle cx="60" cy="170" r="15" className="lamp-bulb-off" />
            <circle cx="60" cy="170" r="15" fill="url(#lamp-bulb)" className="lamp-lit" />
            {/* Brass collar */}
            <rect x="51" y="92" width="18" height="20" rx="4" fill="url(#lamp-brass)" />
            {/* Enamel dome */}
            <path d="M48 110h24c2 12 34 20 38 58H10c4-38 36-46 38-58Z" fill="url(#lamp-enamel)" />
            <path d="M44 121c-12 9-23 18-26 36" stroke="#fff" strokeOpacity="0.28" strokeWidth="2.6" strokeLinecap="round" />
            <rect x="7" y="165" width="106" height="6" rx="3" fill="url(#lamp-brass)" />
            <ellipse cx="60" cy="171" rx="46" ry="3.5" fill="#fff0b8" className="lamp-lit" />
          </g>
        </svg>
      </span>
    </button>
  );
}
