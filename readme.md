# ChessGPT — AI-Powered Chess (Next.js App Router)

ChessGPT is a two-page Next.js App Router chess web application where users sign in with their ChatGPT account (`@opencoredev/loginwithchatgpt-*`), choose a model available through Codex, pick White or Black, and play a full game of chess with strict `chess.js` validation, Zod-typed AI moves, custom Staunton SVG pieces, and Web Audio sound effects.

## Quick Start

1. Install dependencies with Bun:

```bash
bun install
```

2. Create `.env.local` from `.env.example` and set a stable secret for session cookies:

```bash
cp .env.example .env.local
# Generate a secret:
openssl rand -hex 32
```

3. Run the development server:

```bash
bun dev
```

4. Open `http://localhost:3000`, sign in with your ChatGPT account, choose any model from your session, pick your side, and start playing.

## Architecture Notes

- **Server Components for all pages**: `app/page.tsx` and `app/play/page.tsx` are React Server Components.
- **No API keys or database**: Authentication and model execution route through `app/api/chatgpt/[...lwc]/route.ts` and `chatgptAuth.proxyFetch(request)` in `app/api/chess-move/route.ts`. Match configuration and ongoing game state persist in `localStorage`.
- **Reasoning effort**: Match setup offers the levels advertised for the selected model. The choice is saved with the match and forwarded on each turn. When no levels are reported, the provider default is used.
- **Move validation**: The server derives legal SAN moves from the board, validates streamed model output with Zod and `chess.js`, and requests a correction for malformed or illegal moves. Failed turns leave the board unchanged for retry.
