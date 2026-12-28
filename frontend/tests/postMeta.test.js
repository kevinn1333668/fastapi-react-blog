import test from "node:test";
import assert from "node:assert/strict";
import { dayLabel, postAuthor, postDate, postTime } from "../src/features/posts/utils/postMeta.js";

test("Разделители учитывают локальную полночь и смену года", () => {
  const today = new Date(2027, 0, 1, 0, 1);
  assert.equal(dayLabel(today, today), "Сегодня");
  assert.equal(dayLabel(new Date(2026, 11, 31, 23, 59), today), "Вчера");
  assert.equal(dayLabel(new Date(2026, 11, 30), today), "30 декабря 2026");
  assert.equal(dayLabel(new Date(2027, 0, 1), new Date(2027, 0, 5)), "1 января");
  assert.equal(postDate(null), null);
  assert.equal(postTime("invalid"), "");
});

test("Подпись берётся из поста, без имени показывается общая роль", () => {
  assert.deepEqual(postAuthor({ author: { username: " Анна Сергеевна " } }),
    { name: "Анна Сергеевна", initials: "АС" });
  assert.equal(postAuthor({ author: { username: " " } }).name, "Преподаватель");
});

test("Логин из шапки используется только для своих постов с совпадающим ID", () => {
  const admin = { id: 7, username: "admin" };
  assert.deepEqual(postAuthor({ author_id: 7 }, admin), { name: "admin", initials: "A" });
  assert.equal(postAuthor({ user_id: "7" }, admin).name, "admin");
  assert.equal(postAuthor({ author: { id: 8 } }, admin).name, "Преподаватель");
  assert.equal(postAuthor({}, admin).name, "Преподаватель");
  assert.equal(postAuthor({}, { username: "admin" }).name, "Преподаватель");
});

test("У разных читателей один и тот же автор", () => {
  for (const viewer of [{ id: 2, username: "student" }, { id: 3, username: "teacher" }]) {
    assert.equal(postAuthor({ author: { id: 7, username: "admin" } }, viewer).name, "admin");
    assert.equal(postAuthor({ user: { id: 7, username: "admin" } }, viewer).name, "admin");
    assert.equal(postAuthor({ author_id: 7 }, viewer).name, "Преподаватель");
  }
});
