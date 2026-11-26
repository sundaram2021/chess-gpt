import type { ReactNode } from "react";
import type { PiecePalette } from "@/components/chess/piece-paths-major";

export function renderBishopPaths(p: PiecePalette): ReactNode {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth="1.7"
      />
      <path
        d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth="1.7"
      />
      <circle cx="22.5" cy="8" r="2.4" fill={p.fill} stroke={p.stroke} strokeWidth="1.6" />
      <path
        d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5"
        fill="none"
        stroke={p.detail}
        strokeWidth="1.4"
      />
    </g>
  );
}

export function renderKnightPaths(p: PiecePalette): ReactNode {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth="1.7"
      />
      <path
        d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.99-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3"
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth="1.7"
      />
      <circle cx="15" cy="15.5" r="1.2" fill={p.detail} />
      <path
        d="M24.5 10.5c5.5 2.5 9.5 9.5 9 25.5"
        fill="none"
        stroke={p.detail}
        strokeWidth="1.35"
      />
      <path d="M12.5 39h25.5" stroke={p.stroke} strokeWidth="1.7" />
    </g>
  );
}

export function renderPawnPaths(p: PiecePalette): ReactNode {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth="1.7"
      />
      <path d="M16 35.5h13" fill="none" stroke={p.detail} strokeWidth="1.35" />
    </g>
  );
}
