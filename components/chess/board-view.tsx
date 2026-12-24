"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { loadBooleanPref, saveBooleanPref } from "@/lib/storage-helpers";
import type { Square } from "chess.js";
import type { createBoardScene, Position } from "./board-scene";

interface BoardViewProps extends Position {
  children: ReactNode;
  preview?: boolean;
  onPieceClick?: (square: Square) => void;
}

export function BoardView({ children, preview, onPieceClick, ...position }: BoardViewProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createBoardScene> | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => setEnabled(loadBooleanPref("threeD", true)), []);

  useEffect(() => {
    const el = canvas.current;
    if (!el || !enabled || unavailable) return;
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
  }, [enabled, unavailable]);

  const { squares, selected, checked, lastMove } = position;
  const from = lastMove?.from;
  const to = lastMove?.to;
  useEffect(() => {
    if (ready) {
      scene.current?.draw({ squares, selected, checked, lastMove: from && to ? { from, to } : null });
    }
  }, [ready, squares, selected, checked, from, to]);

  return (
    <>
      <div className="mb-1 flex items-center justify-between gap-3">
        <span className="font-mono text-[10px] tracking-[.14em] text-stone-600 uppercase">
          {preview ? "Opening library" : "Board view"}
        </span>
        {unavailable ? (
          <span className="text-xs text-stone-600">2D · WebGL unavailable</span>
        ) : (
          <div role="group" aria-label="Board view" className="flex rounded-full border border-rule bg-[#ecece5] p-0.5">
            {[true, false].map(value => (
              <button
                key={String(value)}
                aria-pressed={enabled === value}
                onClick={() => {
                  setEnabled(value);
                  saveBooleanPref("threeD", value);
                }}
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-stone-600 aria-pressed:bg-pine aria-pressed:text-white"
              >
                {value ? "3D" : "2D"}
              </button>
            ))}
          </div>
        )}
      </div>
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
        {children}
      </div>
    </>
  );
}
