"use client";

import { MatchControls } from "@/components/play/match-controls";
import { MoveHistory } from "@/components/play/move-history";
import type { MoveRecord } from "@/types/chess";

interface MatchSidebarProps {
  isAiThinking: boolean;
  isGameOver: boolean;
  aiError: string | null;
  moves: MoveRecord[];
  onRetryAi: () => void;
  onNewGame: () => void;
  onResign: () => void;
}

export function MatchSidebar({
  isAiThinking,
  isGameOver,
  aiError,
  moves,
  onRetryAi,
  onNewGame,
  onResign,
}: MatchSidebarProps) {
  return (
    <aside className="flex w-full max-w-[min(70dvh,656px)] flex-col gap-4 rounded-2xl border border-rule bg-[#fffefb] p-4 max-sm:max-w-[560px] lg:h-[min(70dvh,656px)] lg:min-h-72 lg:w-80 lg:shrink-0 lg:p-5">
      {aiError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl border border-[#B91C1C]/35 bg-[#FEE2E2] px-3 py-2 text-xs text-[#991B1B]"
        >
          <span>{aiError}</span>
          <button
            type="button"
            onClick={onRetryAi}
            className="shrink-0 rounded bg-[#991B1B] px-2 py-1 text-[11px] font-medium text-[#FAF8F4]"
          >
            Retry
          </button>
        </div>
      )}

      <MoveHistory moves={moves} />

      <MatchControls
        isAiThinking={isAiThinking}
        isGameOver={isGameOver}
        onNewGame={onNewGame}
        onResign={onResign}
      />
    </aside>
  );
}
