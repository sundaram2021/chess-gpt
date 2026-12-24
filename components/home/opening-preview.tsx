import { BoardView } from "@/components/chess/board-view";
import { useState } from "react";
import { Chess } from "chess.js";
import { ChessPiece } from "@/components/chess/chess-piece";
import { buildBoardSquares } from "@/lib/chess-helpers";

const openings = [
  { name: "Italian Game", moves: "1. e4 e5 2. Nf3 Nc6 3. Bc4" },
  { name: "Queen’s Gambit", moves: "1. d4 d5 2. c4" },
  { name: "Sicilian Defense", moves: "1. e4 c5 2. Nf3 d6 3. d4" },
  { name: "Ruy Lopez", moves: "1. e4 e5 2. Nf3 Nc6 3. Bb5" },
].map(({ name, moves }) => {
  const game = new Chess();
  game.loadPgn(moves);
  return { name, moves, squares: buildBoardSquares(game, "w") };
});

export function OpeningPreview() {
  const [index, setIndex] = useState(0);
  const { name, moves, squares } = openings[index];

  return (
    <figure className="w-full max-w-[min(55dvh,460px)] lg:max-w-[min(66dvh,580px)]">
      <BoardView preview squares={squares}>
        <div aria-hidden="true" className="board-frame grid grid-cols-8">
          {squares.map(({ square, isLight, piece }) => (
            <div key={square} className={`aspect-square p-[9%] ${isLight ? "bg-(--chessgpt-board-light)" : "bg-(--chessgpt-board-dark)"}`}>
              {piece && <ChessPiece {...piece} />}
            </div>
          ))}
        </div>
      </BoardView>
      <figcaption className="mt-3 flex items-center justify-between gap-1">
        <div aria-live="polite">
          <p className="text-sm font-semibold">{name}</p>
          <p className="mt-1 font-mono text-[10px] text-stone-600 sm:text-xs">{moves}</p>
        </div>
        <div className="flex gap-2">
          {[-1, 1].map((step) => (
            <button
              key={step}
              aria-label={step < 0 ? "Previous opening" : "Next opening"}
              onClick={() => setIndex((i) => (i + step + openings.length) % openings.length)}
              className="grid size-10 place-items-center rounded-full border border-stone-300 transition hover:border-pine hover:text-pine"
            >
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={step < 0 ? "rotate-180" : ""}>
                <path d="M4 12h16m-7-7 7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}
