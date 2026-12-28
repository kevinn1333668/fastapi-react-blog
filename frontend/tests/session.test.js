import test from "node:test";
import assert from "node:assert/strict";

function storage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

globalThis.localStorage = storage();
globalThis.sessionStorage = storage();
globalThis.window = new EventTarget();
const { setSession, logout, getStoredToken } = await import("../src/shared/api/sessionStore.js");
const { loadCurrentUser } = await import("../src/features/auth/model/session.js");
const { apiFetch } = await import("../src/shared/api/client.js");

test("logout during /me cannot restore credentials", async () => {
  setSession({ access_token: "a" });
  const reply = Promise.withResolvers();
  globalThis.fetch = () => reply.promise;
  const request = loadCurrentUser();
  logout();
  reply.resolve(Response.json({ id: 1 }));
  assert.equal(await request, null);
  assert.equal(getStoredToken(), null);
  assert.equal(localStorage.getItem("access_token"), null);
});

test("deduplicate within one session and ignore old user and old 401", async () => {
  const calls = [];
  globalThis.fetch = () => {
    const reply = Promise.withResolvers();
    calls.push(reply);
    return reply.promise;
  };
  setSession({ access_token: "a" });
  const first = loadCurrentUser();
  const duplicate = loadCurrentUser();
  const stale = apiFetch("/posts");
  setSession({ access_token: "b" });
  const current = loadCurrentUser();
  assert.equal(calls.length, 3);
  calls[2].resolve(Response.json({ id: 2 }));
  calls[0].resolve(Response.json({ id: 1 }));
  calls[1].resolve(new Response(null, { status: 401 }));
  await assert.rejects(stale, { name: "AbortError" });
  assert.equal(await first, null);
  assert.equal(await duplicate, null);
  assert.equal((await current).id, 2);
  assert.equal((await loadCurrentUser()).id, 2);
  assert.equal(getStoredToken(), "b");
});

test("current 401 invalidates session", async () => {
  setSession({ access_token: "c" });
  globalThis.fetch = async () => new Response(null, { status: 401 });
  assert.equal(await loadCurrentUser(), null);
  assert.equal(getStoredToken(), null);
});

test("protected requests pass the token and signal, 403 keeps the session", async () => {
  setSession({ access_token: "d" });
  const { signal } = new AbortController();
  globalThis.fetch = async (_, options) => {
    assert.equal(options.headers.get("Authorization"), "Bearer d");
    assert.equal(options.signal, signal);
    return new Response(null, { status: 403 });
  };
  await assert.rejects(apiFetch("/admin/posts", { signal }), { status: 403 });
  assert.equal(getStoredToken(), "d");
});

test("no token prevents a network request", async () => {
  logout();
  globalThis.fetch = () => assert.fail("unexpected fetch");
  await assert.rejects(apiFetch("/posts"), { code: "NO_TOKEN" });
});

test("API client preserves JSON, multipart bodies and empty DELETE responses", async () => {
  const { request } = await import("../src/shared/api/client.js");
  setSession({ access_token: "mock" });
  const calls = [];
  globalThis.fetch = async (_, options) => {
    calls.push(options);
    return new Response(null, { status: 204 });
  };
  await request("/posts", { method: "PATCH", json: { content: "ok" } });
  assert.equal(calls[0].headers.get("Content-Type"), "application/json");
  assert.deepEqual(JSON.parse(calls[0].body), { content: "ok" });
  const body = new FormData();
  await request("/upload", { method: "POST", body });
  assert.equal(calls[1].body, body);
  assert.equal(calls[1].headers.has("Content-Type"), false);
  assert.equal(await request("/posts/1", { method: "DELETE" }), true);
});
