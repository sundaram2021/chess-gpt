"use client";

interface MatchControlsProps {
  isAiThinking: boolean;
  isGameOver: boolean;
  onNewGame: () => void;
  onResign: () => void;
}

export function MatchControls({
  isAiThinking,
  isGameOver,
  onNewGame,
  onResign,
}: MatchControlsProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={onNewGame}
        className="rounded-lg bg-pine px-3 py-3 text-sm font-medium text-white transition hover:bg-[#17392d]"
      >
        New Game
      </button>

      <button
        type="button"
        onClick={onResign}
        disabled={isGameOver}
        className="rounded-lg border border-rule px-3 py-3 text-sm font-medium text-[#991B1B] transition-colors hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isAiThinking ? "Cancel & Resign" : "Resign"}
      </button>
    </div>
  );
}
