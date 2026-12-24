# ChessGPT

Play chess against a model from your own ChatGPT account. Pick your opponent, choose White or Black, and see how the model handles your next move. No OpenAI API key is needed.

![ChessGPT home screen with New Match and Resume Match buttons](docs/chessgpt-home.png)

## Play a match

1. Sign in with ChatGPT and select **New Match**.
2. Choose a model available through Codex on your account. If it offers reasoning levels, you can pick one before starting.
3. Pick a side and play. Every move is checked against the rules of chess. To continue later, open **Resume Match** in the same browser.

## Run locally

With [Bun](https://bun.sh) installed:

```bash
bun install
cp .env.example .env.local
```

Run `openssl rand -hex 32` and paste its output into `.env.local` as `LWC_SECRET`. Then run `bun dev` and open [localhost:3000](http://localhost:3000).

Login sessions stay in server memory. If the server restarts, sign in again; your board and move history are saved in your browser.

Opening **New Match** fetches your account’s current Codex models. The server checks npm for the latest stable `@openai/codex` version on demand, at most once per hour after a successful lookup. If npm is unavailable it keeps the last known version and retries after a minute. Leave `CODEX_CLIENT_VERSION` unset for automatic updates; setting it pins a specific version.
