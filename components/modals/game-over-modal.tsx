"use client";

import type { GameOverState } from "@/types/chess";

interface GameOverModalProps {
  state: GameOverState;
  model: string;
  onRematch: () => void;
  onNewMatch: () => void;
}

export function GameOverModal({
  state,
  model,
  onRematch,
  onNewMatch,
}: GameOverModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-over-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/45 p-4"
    >
      <div className="w-full max-w-sm rounded-2xl border border-[#D6D1C7] bg-[#F7F5F0] p-6 text-center shadow-xl">
        <span className="inline-block rounded-full border border-[#D6D1C7] bg-[#EFECE6] px-3 py-1 font-mono text-[11px] uppercase tracking-wide text-[#2D4F3E]">
          {state.reason.replaceAll("-", " ")}
        </span>

        <h2 id="game-over-title" className="mt-3 font-serif text-3xl text-[#18181B]">
          {state.headline}
        </h2>
        <p className="mt-2 text-sm text-[#57534E]">{state.detail}</p>
        <p className="mt-1 font-mono text-xs text-[#78716C]">Opponent: {model}</p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onRematch}
            className="w-full rounded-xl bg-[#2D4F3E] py-2.5 text-sm font-semibold text-[#FAF8F4] transition-colors hover:bg-[#233E31]"
          >
            Rematch
          </button>
          <button
            type="button"
            onClick={onNewMatch}
            className="w-full rounded-xl border border-[#D6D1C7] bg-[#EFECE6] py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#E5E0D8]"
          >
            Change Model or Side
          </button>
        </div>
      </div>
    </div>
  );
}
