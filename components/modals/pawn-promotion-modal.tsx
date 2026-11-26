"use client";

import { ChessPiece } from "@/components/chess/chess-piece";
import type { PromotionPiece, SideColor } from "@/types/chess";

interface PawnPromotionModalProps {
  color: SideColor;
  onSelect: (piece: PromotionPiece) => void;
  onCancel: () => void;
}

const CHOICES: { piece: PromotionPiece; label: string }[] = [
  { piece: "q", label: "Queen" },
  { piece: "r", label: "Rook" },
  { piece: "b", label: "Bishop" },
  { piece: "n", label: "Knight" },
];

export function PawnPromotionModal({
  color,
  onSelect,
  onCancel,
}: PawnPromotionModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="promotion-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/45 p-4"
    >
      <div className="w-full max-w-sm rounded-2xl border border-[#D6D1C7] bg-[#F7F5F0] p-5 shadow-xl">
        <h2 id="promotion-title" className="font-serif text-2xl text-[#18181B]">
          Promote Pawn
        </h2>
        <p className="mt-1 text-xs text-[#57534E]">
          Choose the piece to promote your pawn to.
        </p>

        <div className="mt-4 grid grid-cols-4 gap-2.5">
          {CHOICES.map(({ piece, label }) => (
            <button
              key={piece}
              type="button"
              onClick={() => onSelect(piece)}
              className="flex flex-col items-center gap-1.5 rounded-xl border border-[#D6D1C7] bg-[#EFECE6] p-3 transition-colors hover:border-[#2D4F3E] hover:bg-[#E5E0D8]"
            >
              <div className="h-11 w-11">
                <ChessPiece type={piece} color={color} label={label} />
              </div>
              <span className="text-xs font-medium text-[#18181B]">{label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-4 w-full rounded-lg border border-[#D6D1C7] bg-[#FAF8F4] py-2 text-xs font-medium text-[#57534E] transition-colors hover:bg-[#EFECE6]"
        >
          Cancel Move
        </button>
      </div>
    </div>
  );
}
