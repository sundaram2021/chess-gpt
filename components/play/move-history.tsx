"use client";

import { useEffect, useRef } from "react";
import type { MoveRecord } from "@/types/chess";

interface MoveHistoryProps {
  moves: MoveRecord[];
}

interface MovePair {
  moveNumber: number;
  white?: string;
  black?: string;
}

export function MoveHistory({ moves }: MoveHistoryProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [moves.length]);

  const pairs: MovePair[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: moves[i]?.san,
      black: moves[i + 1]?.san,
    });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-[#D6D1C7] bg-[#FAF8F4]">
      <div className="flex items-center justify-between border-b border-[#E5E0D8] px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E]">
          Move History
        </span>
        <span className="font-mono text-[11px] text-[#78716C]">
          {moves.length} {moves.length === 1 ? "ply" : "plies"}
        </span>
      </div>

      <div
        ref={scrollRef}
        className="max-h-44 flex-1 overflow-y-auto px-2 py-1.5 lg:max-h-none"
      >
        {pairs.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-[#78716C]">
            No moves played yet.
          </p>
        ) : (
          <ol className="space-y-0.5 font-mono text-xs">
            {pairs.map((pair) => (
              <li
                key={pair.moveNumber}
                className="grid grid-cols-[2.25rem_1fr_1fr] items-center rounded px-2 py-1 odd:bg-[#F7F5F0]"
              >
                <span className="text-[#78716C]">{pair.moveNumber}.</span>
                <span className="font-medium text-[#18181B]">{pair.white ?? ""}</span>
                <span className="font-medium text-[#18181B]">{pair.black ?? ""}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
