"use client";

import type { Square } from "chess.js";
import { BoardSquare } from "@/components/chess/board-square";
import { CapturedPieces } from "@/components/play/captured-pieces";
import type { BoardSquareData, CapturedSummary, SideColor } from "@/types/chess";

interface ChessBoardProps {
  squares: BoardSquareData[];
  selectedSquare: Square | null;
  lastMove: { from: Square; to: Square } | null;
  checkedKingSquare: Square | null;
  legalTargets: Map<Square, { isCapture: boolean; isPromotion: boolean }>;
  playerColor: SideColor;
  captured: CapturedSummary;
  canInteract: boolean;
  onSelectSquare: (square: Square) => void;
  onDropMove: (from: Square, to: Square) => void;
}

export function ChessBoard({
  squares,
  selectedSquare,
  lastMove,
  checkedKingSquare,
  legalTargets,
  playerColor,
  captured,
  canInteract,
  onSelectSquare,
  onDropMove,
}: ChessBoardProps) {
  return (
    <div className="w-full max-w-[min(88vw,74dvh,640px)]">
      <CapturedPieces label="AI captures" pieceColor={playerColor} pieces={playerColor === "w" ? captured.capturedByBlack : captured.capturedByWhite} />
      <div className="rounded-xl border border-[#C7C0B3] bg-[#E5E0D8] p-2 shadow-sm sm:p-3">
      <div
        role="grid"
        aria-label="Chessboard"
        className="grid aspect-square w-full grid-cols-8 overflow-hidden rounded-lg border border-[#3E5246]"
      >
        {squares.map((sq) => {
          const target = legalTargets.get(sq.square);
          const isLastMove =
            lastMove !== null &&
            (lastMove.from === sq.square || lastMove.to === sq.square);
          const canDrag =
            canInteract && sq.piece !== null && sq.piece.color === playerColor;

          return (
            <BoardSquare
              key={sq.square}
              data={sq}
              isSelected={selectedSquare === sq.square}
              isLastMove={isLastMove}
              isCheckedKing={checkedKingSquare === sq.square}
              isLegalEmpty={Boolean(target && !target.isCapture)}
              isLegalCapture={Boolean(target && target.isCapture)}
              canDrag={canDrag}
              onSelect={onSelectSquare}
              onDropFrom={onDropMove}
            />
          );
        })}
      </div>
      </div>
      <CapturedPieces label="Your captures" pieceColor={playerColor === "w" ? "b" : "w"} pieces={playerColor === "w" ? captured.capturedByWhite : captured.capturedByBlack} />
    </div>
  );
}
