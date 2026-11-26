import type { ReactNode } from "react";

export interface PiecePalette {
  fill: string;
  stroke: string;
  detail: string;
  accent: string;
}

export function renderKingPaths(p: PiecePalette): ReactNode {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M22.5 11.6V6" stroke={p.stroke} strokeWidth="1.9" fill="none" />
      <path d="M20 8h5" stroke={p.stroke} strokeWidth="1.9" fill="none" />
      <path
        d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth="1.7"
      />
      <path
        d="M11.5 37c5.5 3.5 16.5 3.5 22 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-2.5-7.5-12-10.5-16-4-3 6 6 10.5 6 10.5v7z"
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth="1.7"
      />
      <path
        d="M11.5 30c5.5-3 16.5-3 22 0M11.5 33.5c5.5-3 16.5-3 22 0M11.5 37c5.5-3 16.5-3 22 0"
        fill="none"
        stroke={p.detail}
        strokeWidth="1.35"
      />
    </g>
  );
}

export function renderQueenPaths(p: PiecePalette): ReactNode {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="12" r="2.2" fill={p.fill} stroke={p.stroke} strokeWidth="1.5" />
      <circle cx="14" cy="9" r="2.2" fill={p.fill} stroke={p.stroke} strokeWidth="1.5" />
      <circle cx="22.5" cy="8" r="2.2" fill={p.fill} stroke={p.stroke} strokeWidth="1.5" />
      <circle cx="31" cy="9" r="2.2" fill={p.fill} stroke={p.stroke} strokeWidth="1.5" />
      <circle cx="39" cy="12" r="2.2" fill={p.fill} stroke={p.stroke} strokeWidth="1.5" />
      <path
        d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth="1.7"
      />
      <path
        d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 2-1 .5-2.5 0 0 0-1.5-1.5-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth="1.7"
      />
      <path
        d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0"
        fill="none"
        stroke={p.detail}
        strokeWidth="1.35"
      />
    </g>
  );
}

export function renderRookPaths(p: PiecePalette): ReactNode {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth="1.7"
      />
      <path d="M34 14l-3 3H14l-3-3" fill={p.fill} stroke={p.stroke} strokeWidth="1.7" />
      <path d="M31 17v12.5H14V17" fill={p.fill} stroke={p.stroke} strokeWidth="1.7" />
      <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" fill={p.fill} stroke={p.stroke} strokeWidth="1.7" />
      <path d="M14 17h17M14 29.5h17M12 35.5h21" fill="none" stroke={p.detail} strokeWidth="1.3" />
    </g>
  );
}
