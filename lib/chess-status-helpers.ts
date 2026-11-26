import { Chess, type Move, type Square } from "chess.js";
import type {
  GameOverState,
  MoveRecord,
  PersistedGameState,
  PromotionPiece,
  SideColor,
} from "@/types/chess";

export const STARTING_FEN = new Chess().fen();

// Older saves have a full move list but only the last ply in their PGN.
export function restoreChess(snapshot: PersistedGameState): Chess {
  const chess = new Chess();
  try {
    for (const { san } of snapshot.moves) chess.move(san, { strict: true });
    if (chess.fen() === snapshot.fen) return chess;
  } catch {
    // A partial history must not award a draw for a different position.
  }
  return new Chess(snapshot.fen);
}

export function createInitialSnapshot(
  initialGame: PersistedGameState | null,
): PersistedGameState {
  if (initialGame) return initialGame;
  return {
    fen: STARTING_FEN,
    pgn: "",
    moves: [],
    lastMove: null,
    resignedBy: null,
  };
}

export function applyMoveToSnapshot(
  current: PersistedGameState,
  from: Square,
  to: Square,
  promotion?: PromotionPiece,
): { snapshot: PersistedGameState; chess: Chess; isCapture: boolean } | null {
  const nextChess = restoreChess(current);
  try {
    const applied = nextChess.move({ from, to, promotion });
    if (!applied) return null;
    const record: MoveRecord = {
      moveNumber: Math.floor(current.moves.length / 2) + 1,
      san: applied.san,
      color: applied.color,
      from: applied.from,
      to: applied.to,
    };
    return {
      chess: nextChess,
      isCapture: Boolean(applied.captured),
      snapshot: {
        fen: nextChess.fen(),
        pgn: nextChess.pgn(),
        moves: [...current.moves, record],
        lastMove: { from: applied.from, to: applied.to },
        resignedBy: null,
      },
    };
  } catch {
    return null;
  }
}

export function deriveGameOverState(
  chess: Chess,
  resignedBy: SideColor | null,
  playerColor: SideColor,
): GameOverState | null {
  if (resignedBy) {
    const winner: SideColor = resignedBy === "w" ? "b" : "w";
    const userWon = winner === playerColor;
    return {
      reason: "resignation",
      winner,
      headline: userWon ? "Opponent Resigned" : "Match Resigned",
      detail: `${winner === "w" ? "White" : "Black"} wins by resignation.`,
    };
  }

  if (chess.isCheckmate()) {
    const winner: SideColor = chess.turn() === "w" ? "b" : "w";
    return {
      reason: "checkmate",
      winner,
      headline: winner === playerColor ? "Checkmate — You Win" : "Checkmate",
      detail: `${winner === "w" ? "White" : "Black"} delivered checkmate.`,
    };
  }

  if (chess.isStalemate()) {
    return {
      reason: "stalemate",
      winner: "draw",
      headline: "Draw by Stalemate",
      detail: "No legal moves remain and the king is not in check.",
    };
  }

  if (chess.isThreefoldRepetition()) {
    return {
      reason: "threefold-repetition",
      winner: "draw",
      headline: "Draw by Repetition",
      detail: "The same position occurred three times.",
    };
  }

  if (chess.isInsufficientMaterial()) {
    return {
      reason: "insufficient-material",
      winner: "draw",
      headline: "Draw — Insufficient Material",
      detail: "Neither side has enough material to force checkmate.",
    };
  }

  if (chess.isDraw()) {
    return {
      reason: "draw",
      winner: "draw",
      headline: "Match Drawn",
      detail: "The match ended in a draw under standard chess rules.",
    };
  }

  return null;
}

export function tryApplyMoveString(
  chess: Chess,
  rawMove: string,
  promotion?: PromotionPiece,
): Move | null {
  const cleaned = rawMove.trim();
  if (!cleaned) return null;

  try {
    const applied = chess.move(cleaned);
    if (applied) return applied;
  } catch {
    // Fall through to UCI / promotion-augmented parsing.
  }

  const uciMatch = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/i.exec(cleaned);
  if (uciMatch) {
    try {
      return chess.move({
        from: uciMatch[1].toLowerCase() as Square,
        to: uciMatch[2].toLowerCase() as Square,
        promotion:
          (uciMatch[3]?.toLowerCase() as PromotionPiece | undefined) ?? promotion,
      });
    } catch {
      return null;
    }
  }

  if (promotion && !cleaned.includes("=")) {
    try {
      return chess.move(`${cleaned}=${promotion.toUpperCase()}`);
    } catch {
      return null;
    }
  }

  return null;
}
