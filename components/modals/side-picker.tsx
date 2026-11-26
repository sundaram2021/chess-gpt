"use client";

import { ChessPiece } from "@/components/chess/chess-piece";
import type { SideColor } from "@/types/chess";

interface SidePickerProps {
  value: SideColor;
  onChange: (color: SideColor) => void;
}

const OPTIONS: { color: SideColor; title: string; subtitle: string }[] = [
  { color: "w", title: "White", subtitle: "You move first" },
  { color: "b", title: "Black", subtitle: "AI moves first" },
];

export function SidePicker({ value, onChange }: SidePickerProps) {
  return (
    <div className="mt-5">
      <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
        Choose Your Side
      </span>
      <div className="mt-2.5 grid grid-cols-2 gap-3">
        {OPTIONS.map((option) => {
          const active = value === option.color;
          return (
            <button
              key={option.color}
              type="button"
              onClick={() => onChange(option.color)}
              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                active
                  ? "border-[#2D4F3E] bg-[#E5E0D8]"
                  : "border-[#D6D1C7] bg-[#FAF8F4] hover:bg-[#EFECE6]"
              }`}
            >
              <div className="h-9 w-9 shrink-0 rounded-lg border border-[#D6D1C7] bg-[#EFECE6] p-1">
                <ChessPiece type="k" color={option.color} />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#18181B]">
                  {option.title}
                </div>
                <div className="text-[11px] text-[#57534E]">
                  {option.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
