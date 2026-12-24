"use client";

import { useCallback, useMemo, useState } from "react";
import { Chess, type Square } from "chess.js";
import { useAiTurn } from "@/hooks/use-ai-turn";
import {
  buildBoardSquares,
  computeCapturedSummary,
  findCheckedKingSquare,
  getLegalTargetsForSquare,
  isPromotionMove,
} from "@/lib/chess-helpers";
import {
  applyMoveToSnapshot,
  createInitialSnapshot,
  deriveGameOverState,
  restoreChess,
} from "@/lib/chess-status-helpers";
import { playChessSound } from "@/lib/sound-helpers";
import type {
  ChessMoveResponse,
  MatchConfig,
  PendingPromotion,
  PersistedGameState,
  PromotionPiece,
  SideColor,
} from "@/types/chess";

interface UseChessGameOptions {
  config: MatchConfig;
  initialGame: PersistedGameState | null;
  soundMuted: boolean;
  onPersistGame: (state: PersistedGameState) => void;
  onAbortExit: () => void;
}

export function useChessGame({
  config,
  initialGame,
  soundMuted,
  onPersistGame,
  onAbortExit,
}: UseChessGameOptions) {
  const [snapshot, setSnapshot] = useState<PersistedGameState>(() =>
    createInitialSnapshot(initialGame),
  );
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);

  const chess = useMemo(() => restoreChess(snapshot), [snapshot]);
  const playerColor = config.playerColor;
  const aiColor: SideColor = playerColor === "w" ? "b" : "w";
  const gameOver = useMemo(
    () => deriveGameOverState(chess, snapshot.resignedBy, playerColor),
    [chess, snapshot.resignedBy, playerColor],
  );
  const isPlayerTurn = !gameOver && chess.turn() === playerColor;

  const commit = useCallback(
    (next: PersistedGameState) => {
      setSnapshot(next);
      onPersistGame(next);
    },
    [onPersistGame],
  );

  const playSound = useCallback(
    (nextChess: Chess, isCapture: boolean) => {
      if (nextChess.isGameOver()) playChessSound("game-over", soundMuted);
      else if (nextChess.inCheck()) playChessSound("check", soundMuted);
      else if (isCapture) playChessSound("capture", soundMuted);
      else playChessSound(nextChess.turn() === playerColor ? "reply" : "move", soundMuted);
    },
    [playerColor, soundMuted],
  );

  const handleApplyAiMove = useCallback(
    (data: ChessMoveResponse) => {
      const result = applyMoveToSnapshot(
        snapshot,
        data.from as Square,
        data.to as Square,
        data.promotion,
      );
      if (!result) return;
      commit(result.snapshot);
      playSound(result.chess, result.isCapture);
    },
    [commit, playSound, snapshot],
  );

  const ai = useAiTurn({
    enabled: !gameOver,
    fen: snapshot.fen,
    model: config.model,
    effort: config.effort,
    aiColor,
    moves: snapshot.moves,
    onApplyAiMove: handleApplyAiMove,
  });

  const applyPlayerMove = useCallback(
    (from: Square, to: Square, promotion?: PromotionPiece): boolean => {
      if (!isPlayerTurn || ai.isAiThinking || ai.sessionExpired) return false;
      const result = applyMoveToSnapshot(snapshot, from, to, promotion);
      if (!result) return false;
      setSelectedSquare(null);
      setPendingPromotion(null);
      ai.clearAiError();
      commit(result.snapshot);
      playSound(result.chess, result.isCapture);
      return true;
    },
    [ai, commit, isPlayerTurn, playSound, snapshot],
  );

  const handleDropMove = useCallback(
    (from: Square, to: Square): boolean => {
      if (!isPlayerTurn || ai.isAiThinking || ai.sessionExpired) return false;
      if (isPromotionMove(chess, from, to)) {
        setPendingPromotion({ from, to, color: playerColor });
        setSelectedSquare(null);
        return true;
      }
      return applyPlayerMove(from, to);
    },
    [ai.isAiThinking, ai.sessionExpired, applyPlayerMove, chess, isPlayerTurn, playerColor],
  );

  const handleSquareClick = useCallback(
    (square: Square) => {
      if (!isPlayerTurn || ai.isAiThinking || ai.sessionExpired) return;
      if (selectedSquare === square) {
        setSelectedSquare(null);
        return;
      }
      if (selectedSquare && handleDropMove(selectedSquare, square)) return;
      const piece = chess.get(square);
      setSelectedSquare(piece && piece.color === playerColor ? square : null);
    },
    [ai.isAiThinking, ai.sessionExpired, chess, handleDropMove, isPlayerTurn, playerColor, selectedSquare],
  );

  const abortAndExit = useCallback(() => {
    ai.abortRequest();
    setSelectedSquare(null);
    setPendingPromotion(null);
    onAbortExit();
  }, [ai, onAbortExit]);

  const resignMatch = useCallback(() => {
    if (ai.isAiThinking) {
      abortAndExit();
      return;
    }
    if (gameOver) return;
    commit({ ...snapshot, resignedBy: playerColor });
    playChessSound("game-over", soundMuted);
  }, [abortAndExit, ai.isAiThinking, commit, gameOver, playerColor, snapshot, soundMuted]);

  const resetBoardForRematch = useCallback(() => {
    ai.resetAiState();
    setSelectedSquare(null);
    setPendingPromotion(null);
    commit(createInitialSnapshot(null));
  }, [ai, commit]);

  return {
    boardSquares: useMemo(() => buildBoardSquares(chess, playerColor), [chess, playerColor]),
    legalTargets: useMemo(
      () => (selectedSquare ? getLegalTargetsForSquare(chess, selectedSquare) : new Map()),
      [chess, selectedSquare],
    ),
    checkedKingSquare: useMemo(() => findCheckedKingSquare(chess), [chess]),
    capturedSummary: useMemo(() => computeCapturedSummary(chess), [chess]),
    moves: snapshot.moves,
    lastMove: snapshot.lastMove
      ? { from: snapshot.lastMove.from as Square, to: snapshot.lastMove.to as Square }
      : null,
    selectedSquare,
    pendingPromotion,
    isAiThinking: ai.isAiThinking,
    aiError: ai.aiError,
    sessionExpired: ai.sessionExpired,
    gameOver,
    isPlayerTurn,
    playerColor,
    turn: chess.turn(),
    handleSquareClick,
    handleDropMove,
    confirmPromotion: (piece: PromotionPiece) =>
      pendingPromotion ? applyPlayerMove(pendingPromotion.from, pendingPromotion.to, piece) : false,
    cancelPromotion: () => setPendingPromotion(null),
    resignMatch,
    abortAndExit,
    resetBoardForRematch,
    resumeAfterReauth: ai.resumeAfterReauth,
    retryAiTurn: ai.retryAiTurn,
  };
}
