import { AsyncLocalStorage } from "node:async_hooks";
import { readModelVariants, type ModelVariants } from "@/lib/model-effort";
import {
  createChatGPTHandler,
  type ChatGPTHandler,
} from "@opencoredev/loginwithchatgpt-server";

const globalForAuth = globalThis as typeof globalThis & {
  __chessGPTAuth?: ChatGPTHandler;
  __chessGPTCatalog?: AsyncLocalStorage<{ variants?: Record<string, ModelVariants> }>;
};

// The SDK returns only slugs. Retain public effort metadata from the same
// authenticated catalog response, scoped to this request (never across accounts).
const catalog = globalForAuth.__chessGPTCatalog ??= new AsyncLocalStorage();

export function getAccountModels(request: Request) {
  return catalog.run({}, async () => {
    const response = await chatgptAuth.handler(request);
    if (!response.ok) return response;
    return Response.json({ ...(await response.json()), variants: catalog.getStore()?.variants ?? {} },
      { headers: { "Cache-Control": "private, no-store" } });
  });
}

export const chatgptAuth: ChatGPTHandler =
  globalForAuth.__chessGPTAuth ??
  createChatGPTHandler({
    secret: process.env.LWC_SECRET,
    fetch: async (input, init) => {
      const response = await fetch(input, init);
      const store = catalog.getStore();
      if (store && response.ok && new URL(input instanceof Request ? input.url : input.toString()).pathname.endsWith("/models")) {
        store.variants = readModelVariants(await response.clone().json());
      }
      return response;
    },
    // The upstream catalog is filtered by Codex CLI compatibility.
    clientVersion: process.env.CODEX_CLIENT_VERSION?.trim() || "0.172.0",
  });

// Both API route bundles must use the same in-process session store.
globalForAuth.__chessGPTAuth = chatgptAuth;
