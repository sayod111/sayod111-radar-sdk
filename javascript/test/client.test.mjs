import test from "node:test";
import assert from "node:assert/strict";
import { RadarClient } from "../index.mjs";

test("requires API key on paid route", async () => {
  const c = new RadarClient();
  await assert.rejects(() => c.me(), /requires apiKey/);
});

test("public request serialization and response", async (t) => {
  const transport = t.mock.method(globalThis, "fetch", async () => Response.json({ ok: true, data: [] }));
  const result = await new RadarClient().riaSearch({ q: "Vanguard", limit: 3 });
  const [address, options] = transport.mock.calls[0].arguments;
  const url = new URL(address);
  assert.equal(url.pathname, "/v1/public/ria-search");
  assert.equal(url.searchParams.get("q"), "Vanguard");
  assert.equal(url.searchParams.get("limit"), "3");
  assert.equal(options.method, "GET");
  assert.deepEqual(result.data, []);
});

test("live public health, riaSearch, and biotechSearch", {skip: process.env.SAYOD_LIVE_TESTS !== "1"}, async () => {
  const c = new RadarClient();
  const h = await c.health();
  assert.equal(h.ok, true);
  const r = await c.riaSearch({ q: "vanguard", limit: 3 });
  assert.equal(r.ok, true);
  const b = await c.biotechSearch({ limit: 3 });
  assert.equal(b.ok, true);
});

test("cached observations use the read-only API contract and return cache misses", async (t) => {
  const transport = t.mock.method(globalThis, "fetch", async () =>
    Response.json({error: "cached_record_not_found"}, {status: 404}));
  const client = new RadarClient({apiKey: "fixture", timeoutMs: 2000});
  await assert.rejects(client.cachedAudit("example.test"), error =>
    error.status === 404 && error.body.error === "cached_record_not_found");
  const [url, options] = transport.mock.calls[0].arguments;
  assert.equal(new URL(url).pathname, "/v1/public/live-audit");
  assert.deepEqual(JSON.parse(options.body), {domain: "example.test", mode: "shopify", cached_only: true});
  assert.equal(options.headers.Authorization, "Bearer fixture");
  assert.equal(options.redirect, "error");
  assert.ok(options.signal instanceof AbortSignal);
  assert.equal(transport.mock.calls.length, 1);
});

test("credential transport, deadline and finance-feed cursor", async (t) => {
  assert.throws(() => new RadarClient({apiKey: "fixture", baseUrl: "http://example.test"}), /HTTPS/);
  assert.throws(() => new RadarClient({timeoutMs: Infinity}), /timeoutMs/);
  const transport = t.mock.method(globalThis, "fetch", async () => Response.json({data: []}));
  const client = new RadarClient({apiKey: "fixture"});
  await client.radar("ria_wealth", {cursor: 42});
  await client.radar("form_d", {cursor: "A-1"});
  assert.equal(new URL(transport.mock.calls[0].arguments[0]).searchParams.get("after_crd"), "42");
  assert.equal(new URL(transport.mock.calls[1].arguments[0]).searchParams.get("after_id"), "A-1");
});
