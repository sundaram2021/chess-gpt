"use client";

interface MatchControlsProps {
  soundMuted: boolean;
  isAiThinking: boolean;
  isGameOver: boolean;
  onToggleSound: () => void;
  onNewGame: () => void;
  onResign: () => void;
  onSignOut: () => void;
}

export function MatchControls({
  soundMuted,
  isAiThinking,
  isGameOver,
  onToggleSound,
  onNewGame,
  onResign,
  onSignOut,
}: MatchControlsProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={onToggleSound}
        className="rounded-lg border border-[#D6D1C7] bg-[#FAF8F4] px-3 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#EFECE6]"
      >
        {soundMuted ? "Sound: Off" : "Sound: On"}
      </button>

      <button
        type="button"
        onClick={onNewGame}
        className="rounded-lg border border-[#D6D1C7] bg-[#FAF8F4] px-3 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#EFECE6]"
      >
        New Game
      </button>

      <button
        type="button"
        onClick={onResign}
        disabled={isGameOver}
        className="rounded-lg border border-[#B91C1C]/35 bg-[#FAF8F4] px-3 py-2 text-xs font-medium text-[#991B1B] transition-colors hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isAiThinking ? "Cancel & Resign" : "Resign"}
      </button>

      <button
        type="button"
        onClick={onSignOut}
        className="rounded-lg border border-[#D6D1C7] bg-[#EFECE6] px-3 py-2 text-xs font-medium text-[#57534E] transition-colors hover:bg-[#E5E0D8]"
      >
        Sign Out
      </button>
    </div>
  );
}
