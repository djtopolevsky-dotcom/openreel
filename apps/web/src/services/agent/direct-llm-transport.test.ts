import { afterEach, describe, expect, it, vi } from "vitest";
import { makeDirectBYOKClient, validateAIEndpoint } from "./direct-llm-transport";

afterEach(() => { vi.unstubAllGlobals(); });
describe("direct BYOK adapters", () => {
  it.each(["http://example.com/v1", "https://user:pass@example.com/v1", "https://example.com/v1?key=x", "javascript:alert(1)"])("rejects unsafe endpoint %s", (url) => expect(() => validateAIEndpoint(url)).toThrow());
  it("supports localhost without authentication and custom model IDs", async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify({ choices: [{ message: { content: "ready" }, finish_reason: "stop" }] }), { status: 200 })); vi.stubGlobal("fetch", fetch);
    const client = makeDirectBYOKClient({ provider: "compatible", baseUrl: "http://localhost:1234/v1/", model: "custom/model", apiKey: "" });
    expect((await client.complete({ messages: [], tools: [] })).text).toBe("ready");
    const [url, init] = fetch.mock.calls[0] as unknown as [string, globalThis.RequestInit];
    expect(url).toBe("http://localhost:1234/v1/chat/completions"); expect(init.credentials).toBe("omit"); expect(init.redirect).toBe("error"); expect(JSON.parse(init.body as string).model).toBe("custom/model");
  });
  it("uses the Anthropic adapter and never exposes upstream credential echoes in errors", async () => {
    const fetch = vi.fn(async () => new Response("fixture-secret-echo", { status: 401 })); vi.stubGlobal("fetch", fetch);
    const client = makeDirectBYOKClient({ provider: "anthropic", baseUrl: "https://example.com/v1", model: "fixture-model", apiKey: "fixture-key" });
    await expect(client.complete({ messages: [], tools: [] })).rejects.toThrow(/HTTP 401/);
    await expect(client.complete({ messages: [], tools: [] })).rejects.not.toThrow(/fixture-secret/);
  });
  it("explains browser network/CORS failure without proxying", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    const client = makeDirectBYOKClient({ provider: "openai", baseUrl: "https://example.com/v1", model: "fixture", apiKey: "fixture" });
    await expect(client.complete({ messages: [], tools: [] })).rejects.toThrow(/CORS/);
  });
  it("routes DeepSeek OpenAI-format and Anthropic-format endpoints correctly", async () => {
    const fetch = vi.fn(async (url: string, _init?: globalThis.RequestInit) =>
      url.endsWith("/messages")
        ? new Response(JSON.stringify({ content: [{ type: "text", text: "ok" }], stop_reason: "end_turn" }), { status: 200 })
        : new Response(JSON.stringify({ choices: [{ message: { content: "ok" }, finish_reason: "stop" }] }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetch);

    const openaiClient = makeDirectBYOKClient({ provider: "compatible", baseUrl: "https://api.deepseek.com", model: "deepseek-flash", apiKey: "ds-key" });
    await openaiClient.complete({ messages: [], tools: [] });
    expect(fetch.mock.calls[0][0]).toBe("https://api.deepseek.com/chat/completions");

    const anthropicClient = makeDirectBYOKClient({ provider: "anthropic", baseUrl: "https://api.deepseek.com/anthropic", model: "deepseek-v4-pro", apiKey: "ds-key" });
    await anthropicClient.complete({ messages: [], tools: [] });
    const [anthropicUrl, anthropicInit] = fetch.mock.calls[1] as unknown as [string, globalThis.RequestInit];
    expect(anthropicUrl).toBe("https://api.deepseek.com/anthropic/v1/messages");
    const anthropicHeaders = anthropicInit.headers as Record<string, string>;
    expect(anthropicHeaders["x-api-key"]).toBe("ds-key");
  });
});
