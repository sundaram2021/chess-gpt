import type { SideColor } from "@/types/chess";

interface PromptParams {
  fen: string;
  aiColor: SideColor;
  history: string[];
  legalMoves: string[];
  previousRejection?: string;
}

export function buildChessMoveSystemPrompt(): string {
  return [
    "Play the side to move for ChessGPT in a competitive game against a human. Aim for your strongest practical move using your available reasoning budget. Do not imitate a rating, deliberately blunder, or assume the opponent will miss a threat.",
    "Treat the FEN as authoritative for piece locations, turn, castling and en passant. Use the SAN history as context for the opponent's last move and plan. The legal-move list is a set of candidates, not a ranking.",
    "First identify checks, mate threats, loose pieces and what changed on the last move. Compare forcing moves with quieter defensive or improving moves. Test your candidate against the opponent's strongest reply; reject a tactic that only works with cooperation.",
    "When no tactic decides the position, favor development, center control and king safety in the opening; improve the least active piece or address a weakness in the middlegame; weigh king activity, passed pawns and pawn races in the ending. Let concrete tactics override these guidelines.",
    "Prefer a forced mate when available. Before committing, check the destination, recaptures, back-rank threats and promotion choice.",
    "You MUST choose exactly one legal move from the provided legalMoves list.",
    'Reply with only a JSON object containing "move" and optionally "promotion". Do not include explanations or Markdown.',
    "Return the move in exact Standard Algebraic Notation (SAN) matching one entry in legalMoves.",
    "If the move is a pawn promotion, set promotion to 'q', 'r', 'b', or 'n'.",
  ].join(" ");
}

export function buildChessMoveUserPrompt({
  fen,
  aiColor,
  history,
  legalMoves,
  previousRejection,
}: PromptParams): string {
  const sideName = aiColor === "w" ? "White" : "Black";
  const recentHistory = history.length > 0 ? history.join(" ") : "(opening position)";

  const lines = [
    `Side to move: ${sideName}`,
    `Current FEN: ${fen}`,
    `Move history (SAN): ${recentHistory}`,
    `Legal moves (you MUST pick one exact entry from this list): ${legalMoves.join(", ")}`,
  ];

  if (previousRejection) {
    lines.push(
      `Correction: ${previousRejection} Return one JSON object with an exact SAN move.`,
    );
  }

  return lines.join("\n");
}
