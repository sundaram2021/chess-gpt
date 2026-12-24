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
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between pb-4">
        <span className="font-serif text-3xl">
          Move history
        </span>
        <span className="font-mono text-[11px] text-[#78716C]">
          {moves.length} {moves.length === 1 ? "move" : "moves"}
        </span>
      </div>

      <div className="grid grid-cols-[2.25rem_1fr_1fr] border-y border-rule px-3 py-2 text-xs font-medium text-stone-600">
        <span>#</span><span>White</span><span>Black</span>
      </div>
      <div
        ref={scrollRef}
        className="max-h-44 overflow-y-auto py-2 lg:max-h-none lg:flex-1"
      >
        {pairs.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-[#78716C]">
            No moves played yet.
          </p>
        ) : (
          <ol className="space-y-0.5 font-mono text-sm">
            {pairs.map((pair) => (
              <li
                key={pair.moveNumber}
                className="grid grid-cols-[2.25rem_1fr_1fr] items-center rounded px-3 py-2 odd:bg-[#F7F5F0]"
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
