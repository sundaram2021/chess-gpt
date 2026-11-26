"use client";

import { ChessBoard } from "@/components/chess/chess-board";
import { ChessPiece } from "@/components/chess/chess-piece";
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
    <main className="flex min-h-dvh w-full flex-col bg-[#F7F5F0] px-4 py-4 text-[#18181B] sm:px-8 sm:py-6">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between pb-4">
        <button
          type="button"
          onClick={game.abortAndExit}
          className="flex items-center gap-2.5 rounded-lg py-1 pr-2 transition-colors hover:text-[#2D4F3E]"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D6D1C7] bg-[#EFECE6] p-1">
            <ChessPiece type="n" color="b" />
          </div>
          <span className="font-serif text-2xl tracking-tight">ChessGPT</span>
        </button>

        <span className="rounded-full border border-[#D6D1C7] bg-[#EFECE6] px-3 py-1 text-xs font-medium text-[#57534E]">
          Playing as {config.playerColor === "w" ? "White" : "Black"}
        </span>
      </header>

      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-6 lg:flex-row lg:items-center">
        <ChessBoard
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
          model={config.model}
          playerColor={game.playerColor}
          turn={game.turn}
          isAiThinking={game.isAiThinking}
          isGameOver={game.gameOver !== null}
          aiError={game.aiError}
          soundMuted={soundMuted}
          moves={game.moves}
          onToggleSound={onToggleSound}
          onRetryAi={game.retryAiTurn}
          onNewGame={game.abortAndExit}
          onResign={game.resignMatch}
          onSignOut={() => void handleSignOutClick()}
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
