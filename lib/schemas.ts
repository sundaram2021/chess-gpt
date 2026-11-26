import { z } from "zod";
import { effortLevels } from "@/lib/model-effort";
import { type Square } from "chess.js";

const squareSchema = z.custom<Square>((value) =>
  typeof value === "string" && /^[a-h][1-8]$/.test(value),
);

export const sideColorSchema = z.enum(["w", "b"]);
export const promotionPieceSchema = z.enum(["q", "r", "b", "n"]);

export const matchConfigSchema = z.object({
  model: z.string().min(1, "Model is required"),
  effort: z.enum(effortLevels).optional(),
  playerColor: sideColorSchema,
  startedAt: z.string().datetime(),
});

export const persistedSessionSchema = z.object({
  authenticated: z.boolean(),
  email: z.string().optional(),
  name: z.string().optional(),
  plan: z.string().optional(),
  updatedAt: z.string().datetime(),
});

export const moveRecordSchema = z.object({
  moveNumber: z.number().int().positive(),
  san: z.string().min(1),
  color: sideColorSchema,
  from: squareSchema,
  to: squareSchema,
});

export const persistedGameStateSchema = z.object({
  fen: z.string().min(1),
  pgn: z.string(),
  moves: z.array(moveRecordSchema),
  lastMove: z
    .object({
      from: z.string().length(2),
      to: z.string().length(2),
    })
    .nullable(),
  resignedBy: sideColorSchema.nullable(),
});

export const aiMoveOutputSchema = z.object({
  move: z
    .string()
    .min(2)
    .max(12)
    .describe("One legal chess move in Standard Algebraic Notation (SAN) from the legal moves list."),
  promotion: promotionPieceSchema
    .optional()
    .describe("Promotion piece if moving a pawn to the final rank: q, r, b, or n."),
});

export const chessMoveRequestSchema = z.object({
  fen: z.string().min(1),
  model: z.string().min(1),
  effort: z.enum(effortLevels).optional(),
  aiColor: sideColorSchema,
  history: z.array(z.string().min(1).max(12)).max(400),
  legalMoves: z.array(z.string()).min(1),
});

export const chessMoveResponseSchema = z.object({
  san: z.string().min(1),
  from: z.string().length(2),
  to: z.string().length(2),
  promotion: promotionPieceSchema.optional(),
  fen: z.string().min(1),
  fallbackUsed: z.boolean(),
});

export const apiErrorSchema = z.object({
  error: z.string(),
  code: z.enum(["UNAUTHORIZED", "INVALID_REQUEST", "GAME_OVER", "AI_ERROR"]).optional(),
});
