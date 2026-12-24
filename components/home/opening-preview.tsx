import { useCallback, useEffect, useState } from "react";
import { Chess } from "chess.js";
import { BoardView } from "@/components/chess/board-view";
import { buildBoardSquares } from "@/lib/chess-helpers";

const openings = [
  { name: "Italian Game", line: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6" },
  { name: "Queen’s Gambit", line: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7" },
  { name: "Sicilian Defense", line: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6" },
  { name: "Ruy Lopez", line: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6" },
].map(({ name, line }) => {
  const game = new Chess();
  const start = { squares: buildBoardSquares(game, "w"), lastMove: null, notation: "Starting position" };
  const moves = line.split(" ").map(san => {
    const { from, to } = game.move(san);
    return {
      squares: buildBoardSquares(game, "w"),
      lastMove: { from, to },
      notation: game.history().map((move, i) => i % 2 ? move : `${i / 2 + 1}. ${move}`).join(" "),
    };
  });
  return { name, frames: [start, ...moves] };
});

export function OpeningPreview() {
  const [index, setIndex] = useState(0);
  const [ply, setPly] = useState(0);
  const [playing, setPlaying] = useState<boolean | null>(null);
  const { name, frames } = openings[index];
  const { squares, lastMove, notation } = frames[ply];

  const startPreview = useCallback(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (playing === null) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!motion.matches);
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, [playing]);

  useEffect(() => {
    if (!playing) return;
    const finished = ply === frames.length - 1;
    const timer = window.setTimeout(() => {
      if (finished) {
        setIndex(i => (i + 1) % openings.length);
        setPly(0);
      } else {
        setPly(ply + 1);
      }
    }, finished ? 2800 : 1550);
    return () => window.clearTimeout(timer);
  }, [playing, ply, frames]);

  return (
    <figure className="w-full max-w-[min(60dvh,480px)] lg:max-w-[min(72dvh,610px)]">
      <BoardView onReady={startPreview} squares={squares} lastMove={lastMove} />
      <figcaption className="mt-3 flex items-center justify-between gap-3 px-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold">{name}</p>
          <p className="mt-1 whitespace-normal font-mono text-[10px] text-stone-600 sm:text-xs">{notation}</p>
        </div>
        <button
          disabled={playing === null}
          aria-label={playing ? "Pause opening" : "Play opening"}
          onClick={() => setPlaying(value => !value)}
          className="shrink-0 rounded-lg px-3 py-3 text-xs font-medium text-stone-600 hover:bg-pine/5 hover:text-pine"
        >
          {playing ? "Pause" : "Play"}
        </button>
      </figcaption>
    </figure>
  );
}
