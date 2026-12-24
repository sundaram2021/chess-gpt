import { expect, test } from "bun:test";
import { createChatGPT } from "@opencoredev/loginwithchatgpt-ai";
import { createCodexFetch } from "./codex-fetch";

test("the same SDK client discovers a version-gated model without restarting", async () => {
  let time = 0;
  let release = "1.0.0";
  let lookups = 0;
  const versions = [];
  const send = async (input, init) => {
    const url = new URL(input);
    if (url.hostname === "registry.npmjs.org") {
      expect(init.headers).toBeUndefined();
      lookups++;
      if (!release) throw new Error("offline");
      return Response.json({ version: release });
    }
    expect(init.cache).toBe("no-store");
    const version = url.searchParams.get("client_version");
    versions.push(version);
    const models = [{ slug: "existing" }];
    if (version === "1.1.0") models.push({ slug: "new-opponent" });
    return Response.json({ models });
  };
  const fetch = createCodexFetch("", send, () => time);
  const client = createChatGPT({
    credentials: { accessToken: "test", accountId: "test" },
    fetch,
  });
  expect(await Promise.all([client.listModels(), client.listModels()])).toEqual([
    ["existing"], ["existing"],
  ]);
  expect(lookups).toBe(1);
  release = "1.1.0";
  time += 3_600_000;
  expect(await client.listModels()).toEqual(["existing", "new-opponent"]);
  await fetch("https://chatgpt.com/backend-api/codex/responses?client_version=old", { method: "POST" });
  expect(versions).toEqual(["1.0.0", "1.0.0", "1.1.0", "1.1.0"]);
  expect(lookups).toBe(2);

  release = null;
  time += 3_600_000;
  expect(await client.listModels()).toContain("new-opponent");
  expect(await client.listModels()).toContain("new-opponent");
  expect(lookups).toBe(3);
});

test("invalid metadata falls back and retries; pinned versions skip npm", async () => {
  let time = 0;
  const requests = [];
  const send = async (input) => {
    const url = new URL(input);
    requests.push(url.searchParams.get("client_version"));
    return Response.json({ version: time ? "1.2.3" : "invalid" });
  };
  const models = "https://chatgpt.com/backend-api/codex/models?client_version=old";
  const fetch = createCodexFetch("", send, () => time);
  await fetch(models);
  time += 60_000;
  await fetch(models);
  await createCodexFetch("2.0.0", send)(models);
  expect(requests).toEqual([null, "0.172.0", null, "1.2.3", "2.0.0"]);
});
