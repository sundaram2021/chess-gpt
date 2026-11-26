"use client";

import { useEffect, useState } from "react";

const phrases = [
  "Reading the board", "Weighing moves", "Tracing diagonals", "Comparing lines",
  "Surveying the files", "Counting tempi", "Checking squares", "Mapping replies",
  "Assessing space", "Studying the ranks", "Measuring reach", "Balancing material",
  "Reviewing the position", "Exploring variations", "Considering the center", "Sizing up the board",
];

export function ThinkingBadge({ turnNumber }: { turnNumber: number }) {
  const [index, setIndex] = useState(() => (turnNumber * 5) % phrases.length);
  useEffect(() => {
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % phrases.length), 3000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span role="status" className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#2D4F3E] px-2.5 py-1 text-[11px] font-medium text-[#FAF8F4]">
      <span className="h-1.5 w-1.5 motion-safe:animate-pulse rounded-full bg-[#FAF8F4]" />
      <span className="sr-only">Opponent is choosing a move</span>
      <span aria-hidden="true">{phrases[index]}…</span>
    </span>
  );
}
