"use client";

import { ChessBoard } from "@/components/chess/chess-board";
import { Brand } from "@/components/brand";
import { playChessSound } from "@/lib/sound-helpers";
import { GameOverModal } from "@/components/modals/game-over-modal";
import { PawnPromotionModal } from "@/components/modals/pawn-promotion-modal";
import { ReauthModal } from "@/components/modals/reauth-modal";
import { MatchSidebar } from "@/components/play/match-sidebar";
import { useChessGame } from "@/hooks/use-chess-game";
import type { MatchConfig, PersistedGameState } from "@/types/chess";

interface PlaySessionProps {
  config: MatchConfig;
  initialGame: PersistedGameState | null;
  soundMuted: boolean;
  onPersistGame: (state: PersistedGameState) => void;
  onToggleSound: () => void;
  onAbortExit: () => void;
  onSignOut: () => Promise<void>;
}

export function PlaySession({
  config,
  initialGame,
  soundMuted,
  onPersistGame,
  onToggleSound,
  onAbortExit,
  onSignOut,
}: PlaySessionProps) {
  const game = useChessGame({
    config,
    initialGame,
    soundMuted,
    onPersistGame,
    onAbortExit,
  });

  const handleSignOutClick = async () => {
    game.abortAndExit();
    await onSignOut();
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-[1280px] flex-col px-3 sm:px-10 lg:px-16">
      <header className="flex items-center justify-between border-b border-rule py-4">
        <Brand />
        <div className="flex items-center gap-3 text-xs font-medium sm:gap-6 sm:text-sm">
          <button onClick={() => { onToggleSound(); if (soundMuted) playChessSound("move", false); }} aria-pressed={!soundMuted} className="hover:text-pine">
            Sound: {soundMuted ? "Off" : "On"}
          </button>
          <button onClick={handleSignOutClick} className="border-l border-rule pl-3 text-stone-600 hover:underline sm:pl-6">
            Sign out
          </button>
        </div>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center gap-3 py-3 sm:py-6 lg:flex-row lg:gap-10">
        <ChessBoard
          model={config.model}
          turn={game.gameOver ? null : game.turn}
          thinking={game.isAiThinking}
          turnNumber={Math.floor(game.moves.length / 2)}
          captured={game.capturedSummary}
          squares={game.boardSquares}
          selectedSquare={game.selectedSquare}
          lastMove={game.lastMove}
          checkedKingSquare={game.checkedKingSquare}
          legalTargets={game.legalTargets}
          playerColor={game.playerColor}
          canInteract={game.isPlayerTurn && !game.isAiThinking && !game.sessionExpired}
          onSelectSquare={game.handleSquareClick}
          onDropMove={game.handleDropMove}
        />

        <MatchSidebar
          isAiThinking={game.isAiThinking}
          isGameOver={game.gameOver !== null}
          aiError={game.aiError}
          moves={game.moves}
          onRetryAi={game.retryAiTurn}
          onNewGame={game.abortAndExit}
          onResign={game.resignMatch}
        />
      </section>

      {game.pendingPromotion && (
        <PawnPromotionModal
          color={game.pendingPromotion.color}
          onSelect={game.confirmPromotion}
          onCancel={game.cancelPromotion}
        />
      )}

      {game.gameOver && !game.sessionExpired && (
        <GameOverModal
          state={game.gameOver}
          model={config.model}
          onRematch={game.resetBoardForRematch}
          onNewMatch={game.abortAndExit}
        />
      )}

      {game.sessionExpired && (
        <ReauthModal
          onResumed={game.resumeAfterReauth}
          onExitHome={game.abortAndExit}
        />
      )}
    </main>
  );
}
