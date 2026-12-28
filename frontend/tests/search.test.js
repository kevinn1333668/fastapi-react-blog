import test from "node:test";
import assert from "node:assert/strict";
import { scanPosts } from "../src/features/posts/utils/postSearch.js";

const items = Array.from({ length: 50 }, (_, id) => ({ id, content: "Тест" }));
const opts = { query: "тест", offset: 0, excluded: [], signal: new AbortController().signal };

test("all 40 matches beyond 10 local posts survive a page boundary", async () => {
  const result = await scanPosts(async () => ({ items, total: 50 }), {
    ...opts, excluded: items.slice(0, 10).map((item) => item.id),
  });
  assert.deepEqual(result.found, items.slice(10));
  assert.equal(result.exhausted, true);
});

test("pause after three pages and resume from the next post", async () => {
  const fetchPage = async ({ offset }) => ({
    items: offset < 150 ? items : [{ id: 150, content: "found" }], total: 151,
  });
  const first = await scanPosts(fetchPage, { ...opts, query: "found" });
  assert.deepEqual(first, { found: [], offset: 150, exhausted: false });
  const next = await scanPosts(fetchPage, { ...opts, query: "found", offset: first.offset });
  assert.equal(next.found[0].id, 150);
  assert.equal(next.exhausted, true);
});

test("cancel the running page and discard its result", async () => {
  const controller = new AbortController();
  await assert.rejects(scanPosts(async ({ signal }) => {
    assert.equal(signal, controller.signal);
    controller.abort();
    return { items, total: 50 };
  }, { ...opts, signal: controller.signal }), { name: "AbortError" });
});
