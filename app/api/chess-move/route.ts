import { NextResponse } from "next/server";
import { Chess, validateFen } from "chess.js";
import { streamText, wrapLanguageModel } from "ai";
import {
  ChatGPTProxyError,
  createChatGPTProxyProvider,
} from "@opencoredev/loginwithchatgpt-ai";
import { getChatGPTAuth } from "@/lib/chatgpt-auth";
import {
  aiMoveOutputSchema,
  chessMoveRequestSchema,
  chessMoveResponseSchema,
} from "@/lib/schemas";
import {
  buildChessMoveSystemPrompt,
  buildChessMoveUserPrompt,
} from "@/lib/ai-move-prompt";
import type { PromotionPiece } from "@/types/chess";

const MAX_RETRIES = 3;

function isUnauthorizedError(error: unknown): boolean {
  if (typeof error === "object" && error !== null && "statusCode" in error && error.statusCode === 401) return true;
  if (error instanceof ChatGPTProxyError && error.status === 401) return true;
  if (typeof error === "object" && error !== null && "status" in error) {
    return (error as { status?: unknown }).status === 401;
  }
  return false;
}

export async function POST(request: Request): Promise<Response> {
  const chatgptAuth = getChatGPTAuth();
  const session = await chatgptAuth.getSession(request);
  if (session.status !== "authenticated") {
    return NextResponse.json(
      { error: "ChatGPT session expired or missing.", code: "UNAUTHORIZED" },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload.", code: "INVALID_REQUEST" },
      { status: 400 },
    );
  }

  const parsed = chessMoveRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid chess move request.", code: "INVALID_REQUEST" },
      { status: 400 },
    );
  }

  const { fen, model, effort, aiColor, history } = parsed.data;
  if (!validateFen(fen).ok || fen.split(" ")[1] !== aiColor) {
    return NextResponse.json({ error: "Invalid position or side to move.", code: "INVALID_REQUEST" }, { status: 400 });
  }
  const chess = new Chess(fen);
  const legalMoves = chess.moves();

  if (chess.isGameOver() || legalMoves.length === 0) {
    return NextResponse.json(
      { error: "No legal moves available.", code: "GAME_OVER" },
      { status: 400 },
    );
  }

  const chatgpt = createChatGPTProxyProvider({
    fetch: chatgptAuth.proxyFetch(request),
  });
  // SDK v4 otherwise injects temperature=0, which Codex reasoning models may reject.
  const opponent = wrapLanguageModel({ model: chatgpt(model), middleware: {
    transformParams: async ({ params }) => ({ ...params, temperature: undefined }),
  } });

  let previousRejection: string | undefined;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    if (request.signal.aborted) {
      return new Response(null, { status: 499 });
    }

    try {
      const result = streamText({
        model: opponent,
        headers: effort ? { "x-login-with-chatgpt-reasoning-effort": effort } : undefined,
        maxRetries: 0,
        providerOptions: { openai: { instructions: buildChessMoveSystemPrompt() } },
        prompt: buildChessMoveUserPrompt({
          fen,
          aiColor,
          history,
          legalMoves,
          previousRejection,
        }),
        abortSignal: request.signal,
      });
      let text = "";
      for await (const part of result.fullStream) {
        if (part.type === "error") throw part.error;
        if (part.type === "text-delta") text += part.textDelta;
      }
      let candidate: unknown;
      try { candidate = JSON.parse(text.trim()); } catch { /* request a corrected response */ }
      const output = aiMoveOutputSchema.safeParse(candidate);
      if (!output.success) {
        previousRejection = "The previous reply did not match the requested JSON format.";
        continue;
      }
      const object = output.data;

      if (legalMoves.includes(object.move)) {
        const applied = chess.move(object.move);
        const payload = chessMoveResponseSchema.parse({
          san: applied.san,
          from: applied.from,
          to: applied.to,
          promotion: applied.promotion as PromotionPiece | undefined,
          fen: chess.fen(),
          fallbackUsed: false,
        });
        return NextResponse.json(payload);
      }

      previousRejection = "The proposed move was not in the legal list.";
    } catch (error) {
      if (request.signal.aborted) {
        return new Response(null, { status: 499 });
      }
      if (isUnauthorizedError(error)) {
        return NextResponse.json(
          { error: "ChatGPT session expired.", code: "UNAUTHORIZED" },
          { status: 401 },
        );
      }
      return NextResponse.json({ error: "The selected model could not complete its turn. Retry, or choose another model or reasoning level.", code: "AI_ERROR" }, { status: 502 });
    }
  }

  return NextResponse.json({ error: "The selected model did not return a valid legal move. Your position is unchanged; retry its turn.", code: "AI_ERROR" }, { status: 502 });
}
