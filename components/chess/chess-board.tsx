"use client";

import { BoardView } from "./board-view";
import type { Square } from "chess.js";
import { BoardSquare } from "@/components/chess/board-square";
import { CapturedPieces } from "@/components/play/captured-pieces";
import type { BoardSquareData, CapturedSummary, SideColor } from "@/types/chess";

interface ChessBoardProps {
  model: string;
  turn: SideColor | null;
  thinking: boolean;
  turnNumber: number;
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
  model,
  turn,
  thinking,
  turnNumber,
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
  const opponent = playerColor === "w" ? "b" : "w";
  return (
    <div className="w-full min-w-0 max-w-[min(68dvh,680px)] max-sm:max-w-[560px]">
      <CapturedPieces
        name={model}
        active={turn === opponent}
        thinking={thinking}
        turnNumber={turnNumber}
        pieceColor={playerColor}
        pieces={playerColor === "w" ? captured.capturedByBlack : captured.capturedByWhite}
      />
      <BoardView
        squares={squares}
        selected={selectedSquare}
        checked={checkedKingSquare}
        lastMove={lastMove}
        onPieceClick={onSelectSquare}
      >
        <div
          role="grid"
          aria-label="Chessboard"
          className="board-frame grid aspect-square w-full grid-cols-8"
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
      </BoardView>
      <CapturedPieces
        name="You"
        active={turn === playerColor}
        pieceColor={opponent}
        pieces={playerColor === "w" ? captured.capturedByWhite : captured.capturedByBlack}
      />
    </div>
  );
}
