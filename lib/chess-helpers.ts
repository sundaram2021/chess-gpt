import type { Chess, Square } from "chess.js";
import type {
  BoardSquareData,
  CapturedSummary,
  PieceType,
  SideColor,
} from "@/types/chess";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"] as const;

const PIECE_VALUES: Record<PieceType, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

const STARTING_COUNTS: Record<Exclude<PieceType, "k">, number> = {
  q: 1,
  r: 2,
  b: 2,
  n: 2,
  p: 8,
};

const CAPTURE_ORDER: Exclude<PieceType, "k">[] = ["q", "r", "b", "n", "p"];

export function buildBoardSquares(
  chess: Chess,
  orientation: SideColor,
): BoardSquareData[] {
  const orderedRanks = orientation === "w" ? [...RANKS] : [...RANKS].reverse();
  const orderedFiles = orientation === "w" ? [...FILES] : [...FILES].reverse();
  const squares: BoardSquareData[] = [];

  for (let rIdx = 0; rIdx < orderedRanks.length; rIdx += 1) {
    const rank = orderedRanks[rIdx];
    for (let fIdx = 0; fIdx < orderedFiles.length; fIdx += 1) {
      const file = orderedFiles[fIdx];
      const square = `${file}${rank}` as Square;
      const piece = chess.get(square);
      const fileIndex = FILES.indexOf(file);
      const rankNum = Number(rank);
      const isLight = (fileIndex + rankNum) % 2 === 1;

      squares.push({
        square,
        piece: piece ? { type: piece.type, color: piece.color } : null,
        isLight,
        rankLabel: fIdx === 0 ? rank : null,
        fileLabel: rIdx === 7 ? file : null,
      });
    }
  }

  return squares;
}

export function getLegalTargetsForSquare(
  chess: Chess,
  square: Square,
): Map<Square, { isCapture: boolean; isPromotion: boolean }> {
  const moves = chess.moves({ square, verbose: true });
  const targets = new Map<Square, { isCapture: boolean; isPromotion: boolean }>();

  for (const move of moves) {
    const isCapture = Boolean(move.captured) || move.flags.includes("e");
    const isPromotion = move.flags.includes("p");
    targets.set(move.to, { isCapture, isPromotion });
  }

  return targets;
}

export function isPromotionMove(chess: Chess, from: Square, to: Square): boolean {
  const moves = chess.moves({ square: from, verbose: true });
  return moves.some((move) => move.to === to && move.flags.includes("p"));
}

export function findCheckedKingSquare(chess: Chess): Square | null {
  if (!chess.inCheck()) return null;
  const turn = chess.turn();
  for (const row of chess.board()) {
    for (const cell of row) {
      if (cell && cell.type === "k" && cell.color === turn) {
        return cell.square;
      }
    }
  }
  return null;
}

export function computeCapturedSummary(chess: Chess): CapturedSummary {
  const currentWhite: Record<Exclude<PieceType, "k">, number> = {
    q: 0, r: 0, b: 0, n: 0, p: 0,
  };
  const currentBlack: Record<Exclude<PieceType, "k">, number> = {
    q: 0, r: 0, b: 0, n: 0, p: 0,
  };

  for (const row of chess.board()) {
    for (const cell of row) {
      if (!cell || cell.type === "k") continue;
      if (cell.color === "w") currentWhite[cell.type] += 1;
      else currentBlack[cell.type] += 1;
    }
  }

  const capturedByWhite: PieceType[] = [];
  const capturedByBlack: PieceType[] = [];
  let whiteMaterial = 0;
  let blackMaterial = 0;

  for (const type of CAPTURE_ORDER) {
    whiteMaterial += currentWhite[type] * PIECE_VALUES[type];
    blackMaterial += currentBlack[type] * PIECE_VALUES[type];

    const missingBlack = Math.max(0, STARTING_COUNTS[type] - currentBlack[type]);
    const missingWhite = Math.max(0, STARTING_COUNTS[type] - currentWhite[type]);
    for (let i = 0; i < missingBlack; i += 1) capturedByWhite.push(type);
    for (let i = 0; i < missingWhite; i += 1) capturedByBlack.push(type);
  }

  return {
    capturedByWhite,
    capturedByBlack,
    whiteAdvantage: Math.max(0, whiteMaterial - blackMaterial),
    blackAdvantage: Math.max(0, blackMaterial - whiteMaterial),
  };
}
