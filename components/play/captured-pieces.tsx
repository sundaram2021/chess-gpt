"use client";

import { ChessPiece } from "@/components/chess/chess-piece";
import type { PieceType, SideColor } from "@/types/chess";

interface CapturedPiecesProps {
  label: string;
  pieces: PieceType[];
  pieceColor: SideColor;
}

export function CapturedPieces({
  label,
  pieces,
  pieceColor,
}: CapturedPiecesProps) {
  return (
    <div role="group" aria-label={label} className="flex min-h-7 flex-wrap items-center px-2 sm:px-3">
      {pieces.map((piece, idx) => (
        <ChessPiece key={`${piece}-${idx}`} type={piece} color={pieceColor}
          className="h-5 w-5" label={{ p: "Pawn", n: "Knight", b: "Bishop", r: "Rook", q: "Queen", k: "King" }[piece]} />
      ))}
    </div>
  );
}
