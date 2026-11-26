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
- **Persistence**: Login sessions use the SDK’s in-memory store in both development and production. Sessions are local to one server process and are lost when it restarts. Match configuration and move history stay in the player's browser.
- **Reasoning effort**: Match setup offers the levels advertised for the selected model. The choice is saved with the match and forwarded on each turn. When no levels are reported, the provider default is used.
- **Move validation**: The server derives legal SAN moves from the board, validates streamed model output with Zod and `chess.js`, and requests a correction for malformed or illegal moves. Failed turns leave the board unchanged for retry.

## Production setup and staging check

Set `LWC_SECRET` in the server environment using `openssl rand -hex 32`. No external session service is required.

On staging, sign in, start a match, and refresh. The same running server should recognize the session. After a server restart, sign in again and use Resume Match to continue from the saved board.
