"use client";

import type { PieceType, SideColor } from "@/types/chess";
import {
  renderKingPaths,
  renderQueenPaths,
  renderRookPaths,
  type PiecePalette,
} from "@/components/chess/piece-paths-major";
import {
  renderBishopPaths,
  renderKnightPaths,
  renderPawnPaths,
} from "@/components/chess/piece-paths-minor";

interface ChessPieceProps {
  type: PieceType;
  color: SideColor;
  className?: string;
  label?: string;
}

const WHITE_PALETTE: PiecePalette = {
  fill: "#FAF8F4",
  stroke: "#18181B",
  detail: "#44403C",
  accent: "#E7E2D8",
};

const BLACK_PALETTE: PiecePalette = {
  fill: "#1E1E22",
  stroke: "#09090B",
  detail: "#D6D1C7",
  accent: "#2E2E34",
};

export function ChessPiece({ type, color, className = "h-full w-full", label }: ChessPieceProps) {
  const palette = color === "w" ? WHITE_PALETTE : BLACK_PALETTE;

  return (
    <svg
      viewBox="0 0 45 45"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {type === "k" && renderKingPaths(palette)}
      {type === "q" && renderQueenPaths(palette)}
      {type === "r" && renderRookPaths(palette)}
      {type === "b" && renderBishopPaths(palette)}
      {type === "n" && renderKnightPaths(palette)}
      {type === "p" && renderPawnPaths(palette)}
    </svg>
  );
}
