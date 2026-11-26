import type { Square } from "chess.js";
import type { z } from "zod";
import type {
  aiMoveOutputSchema,
  chessMoveRequestSchema,
  chessMoveResponseSchema,
  matchConfigSchema,
  persistedGameStateSchema,
  persistedSessionSchema,
  promotionPieceSchema,
  sideColorSchema,
} from "@/lib/schemas";

export type SideColor = z.infer<typeof sideColorSchema>;
export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";
export type PromotionPiece = z.infer<typeof promotionPieceSchema>;

export type MatchConfig = z.infer<typeof matchConfigSchema>;
export type PersistedSession = z.infer<typeof persistedSessionSchema>;
export type PersistedGameState = z.infer<typeof persistedGameStateSchema>;

export type AiMoveOutput = z.infer<typeof aiMoveOutputSchema>;
export type ChessMoveRequest = z.infer<typeof chessMoveRequestSchema>;
export type ChessMoveResponse = z.infer<typeof chessMoveResponseSchema>;

export interface BoardPiece {
  type: PieceType;
  color: SideColor;
}

export interface BoardSquareData {
  square: Square;
  piece: BoardPiece | null;
  isLight: boolean;
  rankLabel: string | null;
  fileLabel: string | null;
}

export interface MoveRecord {
  moveNumber: number;
  san: string;
  color: SideColor;
  from: Square;
  to: Square;
}

export interface CapturedSummary {
  capturedByWhite: PieceType[];
  capturedByBlack: PieceType[];
  whiteAdvantage: number;
  blackAdvantage: number;
}

export interface PendingPromotion {
  from: Square;
  to: Square;
  color: SideColor;
}

export type GameOverReason =
  | "checkmate"
  | "stalemate"
  | "threefold-repetition"
  | "insufficient-material"
  | "fifty-move-rule"
  | "draw"
  | "resignation";

export interface GameOverState {
  reason: GameOverReason;
  winner: SideColor | "draw";
  headline: string;
  detail: string;
}
