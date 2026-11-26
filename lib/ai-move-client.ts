import { apiErrorSchema, chessMoveResponseSchema } from "@/lib/schemas";
import type { ChessMoveRequest, ChessMoveResponse } from "@/types/chess";

export type AiMoveFetchResult =
  | { ok: true; data: ChessMoveResponse }
  | { ok: false; kind: "unauthorized" | "aborted" | "error"; message: string };

export async function requestAiChessMove(
  payload: ChessMoveRequest,
  signal: AbortSignal,
): Promise<AiMoveFetchResult> {
  try {
    const response = await fetch("/api/chess-move", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });

    if (response.status === 401) {
      return {
        ok: false,
        kind: "unauthorized",
        message: "Your ChatGPT session expired. Sign back in to resume this board.",
      };
    }

    const raw: unknown = await response.json();

    if (!response.ok) {
      const parsedError = apiErrorSchema.safeParse(raw);
      return {
        ok: false,
        kind: "error",
        message: parsedError.success
          ? parsedError.data.error
          : "The AI opponent could not produce a move.",
      };
    }

    const parsed = chessMoveResponseSchema.safeParse(raw);
    if (!parsed.success) {
      return {
        ok: false,
        kind: "error",
        message: "Received an invalid move response from the server.",
      };
    }

    return { ok: true, data: parsed.data };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return { ok: false, kind: "aborted", message: "Request cancelled." };
    }
    return {
      ok: false,
      kind: "error",
      message: "Network error while waiting for the AI move.",
    };
  }
}
