"use client";

import type { DragEvent } from "react";
import type { Square } from "chess.js";
import { ChessPiece } from "@/components/chess/chess-piece";
import type { BoardSquareData } from "@/types/chess";

interface BoardSquareProps {
  data: BoardSquareData;
  isSelected: boolean;
  isLastMove: boolean;
  isCheckedKing: boolean;
  isLegalEmpty: boolean;
  isLegalCapture: boolean;
  canDrag: boolean;
  onSelect: (square: Square) => void;
  onDropFrom: (from: Square, to: Square) => void;
}

export function BoardSquare({
  data,
  isSelected,
  isLastMove,
  isCheckedKing,
  isLegalEmpty,
  isLegalCapture,
  canDrag,
  onSelect,
  onDropFrom,
}: BoardSquareProps) {
  let bgClass = data.isLight ? "bg-(--chessgpt-board-light)" : "bg-(--chessgpt-board-dark)";
  if (isLastMove) {
    bgClass = data.isLight ? "bg-(--chessgpt-last-light)" : "bg-(--chessgpt-last-dark)";
  }
  if (isSelected) {
    bgClass = data.isLight ? "bg-[#CDD9CF]" : "bg-[#426453]";
  }
  if (isCheckedKing) {
    bgClass = "bg-[#B91C1C]";
  }

  const coordColor = isCheckedKing
    ? "text-[#FAF8F4]"
    : data.isLight
      ? "text-pine"
      : "text-[#EFECE6]";

  const handleDragStart = (event: DragEvent<HTMLDivElement>) => {
    if (!canDrag) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.setData("text/plain", data.square);
    event.dataTransfer.effectAllowed = "move";
    onSelect(data.square);
  };

  const handleDragOver = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const from = event.dataTransfer.getData("text/plain") as Square;
    if (from && from !== data.square) {
      onDropFrom(from, data.square);
    }
  };

  return (
    <button
      type="button"
      onClick={() => onSelect(data.square)}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      aria-label={`Square ${data.square}${data.piece ? `, ${data.piece.color === "w" ? "White" : "Black"} ${data.piece.type}` : ""}`}
      className={`relative flex aspect-square w-full select-none items-center justify-center transition-colors duration-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#18181B] ${bgClass}`}
    >
      {data.rankLabel && (
        <span
          className={`pointer-events-none absolute top-0.5 left-0.5 sm:top-1 sm:left-1 font-mono text-[8px] font-semibold leading-none sm:text-[11px] ${coordColor}`}
        >
          {data.rankLabel}
        </span>
      )}

      {data.fileLabel && (
        <span
          className={`pointer-events-none absolute right-0.5 bottom-0.5 sm:right-1 sm:bottom-1 font-mono text-[8px] font-semibold leading-none sm:text-[11px] ${coordColor}`}
        >
          {data.fileLabel}
        </span>
      )}

      {isLegalEmpty && (
        <span className="pointer-events-none h-[28%] w-[28%] rounded-full bg-[#18181B]/25" />
      )}

      {isLegalCapture && (
        <span className="pointer-events-none absolute inset-[6%] rounded-full border-[4px] border-[#18181B]/35 sm:border-[5px]" />
      )}

      {data.piece && (
        <div
          draggable={canDrag}
          onDragStart={handleDragStart}
          className={`z-10 h-[84%] w-[84%] transition-transform duration-100 ${
            canDrag ? "cursor-grab active:scale-105 active:cursor-grabbing" : "cursor-default"
          }`}
        >
          <ChessPiece type={data.piece.type} color={data.piece.color} />
        </div>
      )}
    </button>
  );
}
