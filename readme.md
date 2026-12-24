# ChessGPT

Play a 3D chess match against an OpenAI model from your ChatGPT account. No API key required.

![ChessGPT playing an opening on the homepage](docs/chessgpt-opening.gif)

The homepage plays four openings one move at a time, with the notation below the board. Select **Pause** to study a position or **Play** to continue. The preview runs locally without contacting a model. [View a still image](docs/chessgpt-home.png).

## Play a match

1. **Choose your opponent.** Sign in with ChatGPT, select **New match**, and choose a model available through Codex on your account. Some models offer a choice of reasoning effort.
2. **Pick a side.** White moves first. Tap a piece to reveal legal moves, then tap a destination. On desktop, you can also drag and drop.
3. **Continue later.** Close the tab and select **Resume match** in the same browser when you return.

![3D match after 1. e4 e5, with highlighted squares and move history](docs/chessgpt-match.png)

### Board and sound

- The 3D board uses Three.js and requires WebGL 2. If you prefer reduced motion, the opening starts paused and moves update without sliding.
- Listen for distinct wooden taps for your move and the model’s reply, a quick clatter for captures, and soft chimes for check and game end. The browser generates the stereo sounds locally. Use **Sound** to mute them; your choice is saved in this browser.

## Run locally

With [Bun](https://bun.sh) installed:

```bash
bun install
cp .env.example .env.local
```

Run `openssl rand -hex 32` and paste its output into `.env.local` as `LWC_SECRET`. Then run `bun dev` and open [localhost:3000](http://localhost:3000).

Login sessions stay in server memory. If the server restarts, sign in again; your board and move history are saved in your browser.

Opening **New Match** fetches your account’s current Codex models. The server checks npm for the latest stable `@openai/codex` version on demand, at most once per hour after a successful lookup. If npm is unavailable it keeps the last known version and retries after a minute. Leave `CODEX_CLIENT_VERSION` unset for automatic updates; setting it pins a specific version.
