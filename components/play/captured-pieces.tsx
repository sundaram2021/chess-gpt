"use client";

import { ChessPiece } from "@/components/chess/chess-piece";
import { ThinkingBadge } from "./thinking-badge";
import type { PieceType, SideColor } from "@/types/chess";

interface CapturedPiecesProps {
  name: string;
  active: boolean;
  thinking?: boolean;
  turnNumber?: number;
  pieces: PieceType[];
  pieceColor: SideColor;
}

export function CapturedPieces({
  name,
  active,
  thinking,
  turnNumber = 0,
  pieces,
  pieceColor,
}: CapturedPiecesProps) {
  const color = pieceColor === "w" ? "Black" : "White";
  return (
    <div className="flex min-h-14 items-center gap-2 py-2 text-sm">
      <span aria-label={color} role="img" className={`size-4 shrink-0 rounded-full border border-stone-400 ${color === "White" ? "bg-white" : "bg-stone-900"}`} />
      <span className="max-w-[45%] truncate font-semibold" title={name}>{name}</span>
      <div role="group" aria-label={`${name} captures`} className="flex flex-1 flex-wrap -space-x-1.5">
        {pieces.map((piece, idx) => (
          <ChessPiece key={`${piece}-${idx}`} type={piece} color={pieceColor}
            className="h-5 w-5" label={{ p: "Pawn", n: "Knight", b: "Bishop", r: "Rook", q: "Queen", k: "King" }[piece]} />
        ))}
      </div>
      {thinking ? <ThinkingBadge turnNumber={turnNumber} /> : active && (
        <span role="status" className="shrink-0 rounded-full bg-[#deeadf] px-3 py-1 text-xs font-semibold text-pine">
          {name === "You" ? "Your turn" : "Opponent’s turn"}
        </span>
      )}
    </div>
  );
}
