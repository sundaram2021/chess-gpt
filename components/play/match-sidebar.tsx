"use client";

import { ThinkingBadge } from "@/components/play/thinking-badge";
import { MatchControls } from "@/components/play/match-controls";
import { MoveHistory } from "@/components/play/move-history";
import type { MoveRecord, SideColor } from "@/types/chess";

interface MatchSidebarProps {
  model: string;
  playerColor: SideColor;
  turn: SideColor;
  isAiThinking: boolean;
  isGameOver: boolean;
  aiError: string | null;
  soundMuted: boolean;
  moves: MoveRecord[];
  onToggleSound: () => void;
  onRetryAi: () => void;
  onNewGame: () => void;
  onResign: () => void;
  onSignOut: () => void;
}

export function MatchSidebar({
  model,
  playerColor,
  turn,
  isAiThinking,
  isGameOver,
  aiError,
  soundMuted,
  moves,
  onToggleSound,
  onRetryAi,
  onNewGame,
  onResign,
  onSignOut,
}: MatchSidebarProps) {
  const aiColor: SideColor = playerColor === "w" ? "b" : "w";

  return (
    <aside className="flex w-full flex-col gap-3 rounded-2xl border border-[#D6D1C7] bg-[#EFECE6] p-4 lg:h-[min(74dvh,640px)] lg:w-80 xl:w-88">
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D6D1C7] bg-[#FAF8F4] px-3 py-2.5">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E]">
            Opponent ({aiColor === "w" ? "White" : "Black"})
          </div>
          <div className="truncate font-mono text-sm font-semibold text-[#18181B]">
            {model}
          </div>
        </div>

        {isAiThinking ? (
          <ThinkingBadge turnNumber={Math.floor(moves.length / 2)} />
        ) : (
          <span className="shrink-0 rounded-full border border-[#D6D1C7] bg-[#EFECE6] px-2.5 py-1 text-[11px] font-medium text-[#57534E]">
            {isGameOver ? "Finished" : turn === playerColor ? "Your turn" : "Waiting"}
          </span>
        )}
      </div>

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
        soundMuted={soundMuted}
        isAiThinking={isAiThinking}
        isGameOver={isGameOver}
        onToggleSound={onToggleSound}
        onNewGame={onNewGame}
        onResign={onResign}
        onSignOut={onSignOut}
      />
    </aside>
  );
}
