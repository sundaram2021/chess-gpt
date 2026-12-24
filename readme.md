# ChessGPT

Play chess against an OpenAI model from your ChatGPT account. Choose a sculpted 3D board or a flat 2D view. No API key required.

![ChessGPT home showing the Italian Game on the 3D board](docs/chessgpt-home.png)

## Play a match

1. **Explore openings.** Use the arrows under the board to browse four opening positions and their notation. These are previews; matches start from the standard position.
2. **Choose your opponent.** Sign in with ChatGPT, select **New match**, and choose a model available through Codex on your account. Some models offer a choice of reasoning effort.
3. **Pick a side.** White moves first. Tap a piece to reveal legal moves, then tap a destination. On desktop, you can also drag and drop.
4. **Continue later.** Close the tab and select **Resume match** in the same browser when you return.

![3D match after 1. e4 e5, with highlighted squares and move history](docs/chessgpt-match.png)

### Board and sound

- Switch between **3D** and **2D** on the homepage or mid-game without resetting the position. The 3D view loads on demand with Three.js and falls back to 2D if WebGL 2 is unavailable. Reduced-motion preferences disable piece travel.
- **Sound** toggles wooden taps for moves, a double knock for captures, and chimes for check and game end. The browser generates the sounds locally.
- The browser remembers both preferences.

## Run locally

With [Bun](https://bun.sh) installed:

```bash
bun install
cp .env.example .env.local
```

Run `openssl rand -hex 32` and paste its output into `.env.local` as `LWC_SECRET`. Then run `bun dev` and open [localhost:3000](http://localhost:3000).

Login sessions stay in server memory. If the server restarts, sign in again; your board and move history are saved in your browser.

Opening **New Match** fetches your account’s current Codex models. The server checks npm for the latest stable `@openai/codex` version on demand, at most once per hour after a successful lookup. If npm is unavailable it keeps the last known version and retries after a minute. Leave `CODEX_CLIENT_VERSION` unset for automatic updates; setting it pins a specific version.
