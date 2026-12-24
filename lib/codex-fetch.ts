const releaseUrl = "https://registry.npmjs.org/@openai%2fcodex/latest";
const hour = 60 * 60 * 1000;

// Keep the handler (and its in-memory sessions) alive across CLI releases.
export function createCodexFetch(
  pin = process.env.CODEX_CLIENT_VERSION?.trim(),
  send: typeof fetch = (input, init) => fetch(input, init),
  now = Date.now,
): typeof fetch {
  let version = "0.172.0";
  let expires = 0;
  let pending: Promise<void> | undefined;

  async function refresh() {
    try {
      const response = await send(releaseUrl, {
        cache: "no-store",
        signal: AbortSignal.timeout(2000),
      });
      if (!response.ok) return;
      const latest = (await response.json())?.version;
      if (typeof latest !== "string" || !/^\d+\.\d+\.\d+$/.test(latest)) return;
      version = latest;
      expires = now() + hour;
    } catch {
      // Registry outages must not prevent matches. Keep the last good version.
    } finally {
      if (expires <= now()) expires = now() + 60_000;
    }
  }

  return async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input);
    if (!url.searchParams.has("client_version")) return send(input, init);

    if (!pin && now() >= expires) {
      pending ??= refresh().finally(() => { pending = undefined; });
      await pending;
    }
    url.searchParams.set("client_version", pin || version);
    return send(input instanceof Request ? new Request(url, input) : url, {
      ...init, cache: "no-store",
    });
  };
}
