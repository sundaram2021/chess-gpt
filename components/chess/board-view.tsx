"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Square } from "chess.js";
import type { createBoardScene, Position } from "./board-scene";

interface BoardViewProps extends Position {
  children?: ReactNode;
  onReady?: () => void;
  onPieceClick?: (square: Square) => void;
}

export function BoardView({ children, onPieceClick, onReady, ...position }: BoardViewProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createBoardScene> | null>(null);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el || unavailable) return;
    let active = true;
    const fallback = () => {
      if (active) setUnavailable(true);
    };
    el.addEventListener("webglcontextlost", fallback);
    import("./board-scene").then(({ createBoardScene, view }) => {
      if (!active) return;
      scene.current = createBoardScene(el);
      // Project the native square buttons through the same camera as the meshes.
      el.parentElement!.style.cssText = [
        `aspect-ratio: ${view.width}/${view.height}`,
        `--grid-width: ${800 / view.width}%`,
        `--distance: ${100 * view.distance / view.width}cqw`,
        `--tilt: ${view.tilt}deg`,
      ].join(";");
      setReady(true);
      onReady?.();
    }).catch(fallback);
    return () => {
      active = false;
      el.removeEventListener("webglcontextlost", fallback);
      scene.current?.dispose();
      scene.current = null;
      el.removeAttribute("style");
      el.parentElement?.removeAttribute("style");
      setReady(false);
    };
  }, [unavailable, onReady]);

  const { squares, selected, checked, lastMove } = position;
  const preview = !onPieceClick;
  const from = lastMove?.from;
  const to = lastMove?.to;
  useEffect(() => {
    if (ready) {
      scene.current?.draw({ squares, preview, selected, checked, lastMove: from && to ? { from, to } : null });
    }
  }, [ready, squares, preview, selected, checked, from, to]);

  return (
    <div
      className={ready ? "board-stage is-3d" : "board-stage"}
      onClickCapture={event => {
        // Raised pieces can cover a neighboring square. Keyboard clicks stay on the focused button.
        if (!ready || !onPieceClick || event.detail === 0) return;
        const square = scene.current?.pieceAt(event.clientX, event.clientY);
        if (square) {
          event.stopPropagation();
          onPieceClick(square);
        }
      }}
    >
      <canvas ref={canvas} aria-hidden="true" />
      {ready && children}
      {!ready && (
        <div role="status" className="absolute inset-0 grid place-items-center text-center text-sm text-stone-600">
          {unavailable ? "Couldn’t load the board. Enable WebGL 2 and reload the page." : "Setting up the board…"}
        </div>
      )}
    </div>
  );
}
