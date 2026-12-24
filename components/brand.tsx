import { ChessPiece } from "@/components/chess/chess-piece";

export function Brand() {
  return (
    <span className="inline-flex items-center gap-2 text-[21px] font-semibold tracking-[-0.055em]">
      <span className="size-9 rounded-[10px] bg-pine p-1">
        <ChessPiece type="n" color="w" />
      </span>
      ChessGPT
    </span>
  );
}
