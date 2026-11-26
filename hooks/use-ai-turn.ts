"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Chess } from "chess.js";
import type { Effort } from "@/lib/model-effort";
import { requestAiChessMove } from "@/lib/ai-move-client";
import type { ChessMoveResponse, MoveRecord, SideColor } from "@/types/chess";

interface UseAiTurnOptions {
  enabled: boolean;
  fen: string;
  model: string;
  effort?: Effort;
  aiColor: SideColor;
  moves: MoveRecord[];
  onApplyAiMove: (data: ChessMoveResponse) => void;
}

export function useAiTurn({
  enabled,
  fen,
  model,
  effort,
  aiColor,
  moves,
  onApplyAiMove,
}: UseAiTurnOptions) {
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!enabled || sessionExpired) return;
    const chess = new Chess(fen);
    if (chess.isGameOver() || chess.turn() !== aiColor) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setIsAiThinking(true);
    setAiError(null);

    const run = async () => {
      const result = await requestAiChessMove(
        {
          fen,
          model,
          effort,
          aiColor,
          history: moves.slice(-400).map((m) => m.san),
          legalMoves: chess.moves(),
        },
        controller.signal,
      );

      if (!mountedRef.current || controller.signal.aborted) return;
      setIsAiThinking(false);

      if (!result.ok) {
        if (result.kind === "unauthorized") setSessionExpired(true);
        else if (result.kind === "error") setAiError(result.message);
        return;
      }

      onApplyAiMove(result.data);
    };

    void run();
    return () => {
      controller.abort();
    };
  }, [aiColor, effort, enabled, fen, model, moves, onApplyAiMove, retryTick, sessionExpired]);

  const abortRequest = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsAiThinking(false);
  }, []);

  const resetAiState = useCallback(() => {
    abortRequest();
    setAiError(null);
    setSessionExpired(false);
  }, [abortRequest]);

  const resumeAfterReauth = useCallback(() => {
    setSessionExpired(false);
    setAiError(null);
    setRetryTick((n) => n + 1);
  }, []);

  const retryAiTurn = useCallback(() => {
    setAiError(null);
    setRetryTick((n) => n + 1);
  }, []);

  return {
    isAiThinking,
    aiError,
    sessionExpired,
    abortRequest,
    resetAiState,
    resumeAfterReauth,
    retryAiTurn,
    clearAiError: () => setAiError(null),
  };
}
