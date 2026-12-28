import { Buffer } from "node:buffer";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { firefox } from "playwright-core";
import { build, preview } from "vite";

const sizes = [[320, 568], [390, 844], [768, 1024], [1024, 768], [844, 390], [1440, 900]];

async function checkLayout(page, name) {
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    if (await page.locator("#site-nav").count()) {
      assert.equal(await page.locator("#site-nav").isVisible(), width >= 768, name);
    }
    const overflow = await page.evaluate(() => {
      const root = document.documentElement;
      const title = document.querySelector("header h1")?.getBoundingClientRect();
      if (title && Math.abs(title.left + title.right - root.clientWidth) > 2) {
        return ["Заголовок смещён от центра"];
      }
      const tooWide = [...document.querySelectorAll("input, textarea, select, button, [role=dialog], article, fieldset, nav")]
        .filter((node) => {
          const box = node.getBoundingClientRect();
          return box.width && (box.left < -1 || box.right > root.clientWidth + 1);
        }).map((node) => node.outerHTML.slice(0, 90));
      if (root.scrollWidth > root.clientWidth) {
        tooWide.push(...[...document.querySelectorAll("body *")]
          .filter((node) => node.getBoundingClientRect().right > root.clientWidth + 1)
          .slice(0, 4).map((node) => node.outerHTML.slice(0, 90)), "document");
      }
      return tooWide;
    });
    assert.deepEqual(overflow, [], `${name} at ${width}: ${overflow.join(", ")}`);
    if (process.env.LAYOUT_PREVIEWS && [320, 768, 1440].includes(width)) {
      await page.screenshot({ animations: "disabled", caret: "hide", path: join(process.env.LAYOUT_PREVIEWS, `${name}-${width}.png`) });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
}

const dir = await mkdtemp(join(tmpdir(), "engblog-test-"));
const api = "http://127.0.0.1:8000";
process.env.VITE_API_BASE = api;
let browser, server;
try {
  const config = { build: { outDir: dir, emptyOutDir: false }, logLevel: "error" };
  await build(config);
  server = await preview({ ...config, preview: { host: "127.0.0.1", port: 0 } });
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = await firefox.launch();
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (e) => { errors.push(e.message); console.error(e.message); });
  const attempts = [];
  let registration;
  const writes = [];
  let admin = false;
  let expired = false;
  const posts = Array.from({ length: 60 }, (_, i) => ({
    id: i + 1, content: `Публикация ${i + 1}`, images: [],
    created_at: i < 2 ? "2026-01-02T14:32:00" : "2026-01-01T10:00:00",
    author: i === 0 ? { username: "Анна Сергеевна" } : null,
  }));
  const elements = [
    { type: "radiogroup", name: "q1", title: "Один", choices: ["A", "B"] },
    { type: "checkbox", name: "q2", title: "Несколько", choices: ["X", "Y"] },
    { type: "boolean", name: "q3", title: "Выбор" },
    { type: "ranking", name: "q4", title: "Порядок", choices: ["Первый", "Второй"] },
  ];

  const longText = "Словообразование".repeat(7);
  const quiz = {
    id: 1, title: "Тренировка перед зачётом", topic: longText,
    description: "Закрепляем материал занятия", created_at: "2026-01-01",
    quiz_schema: { pages: [{ elements }] },
  };
  posts[0].content += " " + longText;
  posts[18].author = { id: 2, username: "teacher" };
  posts[19].author_id = 3;
  await page.route("**/*", (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin === base) return route.continue();
    if (url.origin !== api) {
      errors.push(url.origin);
      return route.abort();
    }
    const reply = (json, status = 200) => route.fulfill({
      json, status, headers: { "Access-Control-Allow-Origin": base },
    });
    if (req.method() === "DELETE") {
      writes.push(["DELETE", url.pathname]);
      return reply({});
    }
    if (["/admin/posts", "/admin/posts/1", "/admin/quizzes", "/comments/1"].includes(url.pathname)
        && ["POST", "PATCH"].includes(req.method())) {
      writes.push([req.method(), url.pathname, req.postDataJSON()]);
      return reply({ id: 1, content: "После правки", author: { id: 1, username: "student" } });
    }
    if (url.pathname === "/admin/uploads/image") {
      assert.match(req.headers()["content-type"], /^multipart\/form-data; boundary=/);
      return reply({ file_url: "/mock.png" });
    }
    if (url.pathname === "/auth/register/") {
      registration = req.postDataJSON();
      return reply({ access_token: "mock" });
    }
    if (url.pathname === "/auth/login/") return reply({ access_token: "mock" });
    if (url.pathname === "/auth/me") return reply(admin
      ? { id: 3, username: "admin", is_admin: true }
      : { id: 1, username: "student_with_a_very_long_username_2026", is_admin: false });
    if (url.pathname === "/posts") {
      if (expired) return reply({}, 401);
      const offset = Number(url.searchParams.get("offset"));
      const limit = Number(url.searchParams.get("limit"));
      return reply({ items: posts.slice(offset, offset + limit), total: posts.length, limit });
    }
    if (["/quizzes", "/admin/quizzes"].includes(url.pathname)) return reply([quiz]);
    if (url.pathname === "/admin/quizzes/1") {
      if (req.method() === "PATCH") {
        writes.push([req.method(), url.pathname, req.postDataJSON()]);
        return reply(quiz);
      }
      const correct = ["B", ["X"], false, ["Первый", "Второй"]];
      return reply({ ...quiz, schema_json: { pages: [{ elements: elements.map((item, i) => ({
        ...item, correctAnswer: correct[i],
      })) }] } });
    }
    if (url.pathname === "/posts/1") return reply(posts[0]);
    if (url.pathname === "/posts/1/comments") {
      return reply([{ id: 1, content: longText, created_at: "2026-01-01", author: { id: 1, username: longText } }]);
    }
    if (url.pathname === "/quizzes/1") {
      return reply({ id: 1, title: "Проверка", quiz_schema: { pages: [{ elements }] } });
    }
    if (url.pathname === "/quizzes/1/submit") {
      attempts.push(req.postDataJSON().answers);
      return attempts.length === 1 ? reply({ detail: "internal" }, 500)
        : reply({ passed: true, score: 4, max_score: 4 });
    }
    errors.push(url.pathname);
    return route.abort();
  });

  await page.goto(base + "/register");
  await page.locator("form").waitFor();
  await checkLayout(page, "register");
  await page.getByLabel("Логин").fill("student");
  await page.getByLabel("Пароль", { exact: true }).fill("mock");
  await page.getByLabel("Повторите пароль").fill("other");
  await page.getByText("Создать аккаунт").click();
  await page.getByText("Пароли не совпадают").waitFor();
  assert.equal(registration, undefined);
  await page.getByLabel("Повторите пароль").fill("mock");
  await page.getByText("Создать аккаунт").click();
  await page.locator("article").first().waitFor();
  assert.deepEqual(registration, { username: "student", password: "mock" });
  await page.getByLabel("Открыть меню").tap();
  await page.getByRole("button", { name: "Выйти" }).click();
  await page.getByLabel("Логин").waitFor();
  await page.goto(base + "/login");
  await page.locator("form").waitFor();
  await checkLayout(page, "login");
  await page.getByLabel("Логин").fill("student");
  await page.getByLabel("Пароль").fill("mock");
  await page.getByText("Войти", { exact: true }).click();
  await page.locator("article").first().waitFor();
  await checkLayout(page, "feed");
  await page.evaluate(() => window.scrollTo(0, 250));
  await page.waitForFunction(() => document.querySelector(".post-search").getBoundingClientRect().top === 0);
  if (process.env.LAYOUT_PREVIEWS) {
    await page.screenshot({ path: join(process.env.LAYOUT_PREVIEWS, "feed-scrolled-390.png") });
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  assert.equal(await page.locator("main h2").count(), 2);
  const firstPost = page.locator("article").first();
  await firstPost.getByText("Анна Сергеевна").waitFor();
  await firstPost.getByText("АС", { exact: true }).waitFor();
  assert.equal(await firstPost.locator("time").innerText(), "14:32");
  await page.locator("article").nth(1).getByText("Преподаватель").waitFor();
  const toggle = page.getByLabel("Открыть меню");
  const nav = page.getByRole("navigation", { name: "Основная навигация" });
  await toggle.tap();
  await nav.waitFor();
  if (process.env.LAYOUT_PREVIEWS) {
    await page.screenshot({ animations: "disabled", caret: "hide", path: join(process.env.LAYOUT_PREVIEWS, "menu-390.png") });
  }
  await page.keyboard.press("Escape");
  await nav.waitFor({ state: "hidden" });
  await toggle.tap();
  await page.touchscreen.tap(10, 410);
  await nav.waitFor({ state: "hidden" });
  await toggle.tap();
  await nav.getByText("Лента").tap();
  await nav.waitFor({ state: "hidden" });
  await page.getByText("Комментарии", { exact: true }).first().click();
  await page.getByLabel("Редактировать комментарий").waitFor();
  await checkLayout(page, "comments");
  await page.getByLabel("Редактировать комментарий").click();
  await checkLayout(page, "edit-comment");
  await page.locator("textarea[rows='3']").fill("После правки");
  await page.getByText("Сохранить", { exact: true }).click();
  await page.getByText("После правки").waitFor();
  assert.deepEqual(writes.pop(), ["PATCH", "/comments/1", { content: "После правки" }]);
  await page.getByLabel("Закрыть комментарии").click();
  await firstPost.getByRole("button", { name: "Комментарии 1" }).waitFor();
  await page.goto(base + "/settings");
  await page.waitForURL(base + "/");
  await page.reload();
  await page.getByRole("searchbox").fill("публикация");
  // The result heading also appears while the first page is still loading.
  await page.getByText("Продолжить поиск").or(page.locator("article").nth(59)).first().waitFor();
  if (await page.getByText("Продолжить поиск").isVisible()) {
    await page.getByText("Продолжить поиск").click();
    await page.getByText("Продолжить поиск").waitFor({ state: "hidden" });
  }
  await page.locator("article").nth(59).waitFor();
  assert.equal(await page.locator("article").count(), 60);

  await page.getByRole("contentinfo").getByRole("link", { name: "О нас" }).click();
  await page.getByRole("heading", { name: "Наши преподаватели" }).waitFor();
  assert.equal(await page.locator("main a, main button").count(), 0);
  await checkLayout(page, "about");
  await page.goto(base + "/missing-page");
  await page.getByRole("heading", { name: "Страница не найдена" }).waitFor();
  await checkLayout(page, "not-found");
  await page.goto(base + "/quizzes");
  await page.getByText(quiz.title).waitFor();
  await checkLayout(page, "list");
  await page.getByText(quiz.title).click();
  await page.locator("fieldset").first().waitFor();
  await checkLayout(page, "quiz");
  await page.getByLabel("A", { exact: true }).check();
  await page.getByLabel("Y", { exact: true }).check();
  await page.getByLabel("Нет", { exact: true }).check();
  const first = await page.locator("ol li span").first().innerText();
  await page.locator("ol li").first().getByRole("button").last().click();
  await page.getByText("Отправить ответы").click();
  await page.getByText("Повторить отправку").waitFor();
  assert.ok(!(await page.locator("body").innerText()).includes("internal"));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await page.getByText("Повторить отправку").click();
  await page.getByText("Тест сдан!").waitFor();
  assert.deepEqual(attempts[0], attempts[1]);
  assert.deepEqual(attempts[0], {
    q1: "A", q2: ["Y"], q3: false,
    q4: first.includes("Первый") ? ["Второй", "Первый"] : ["Первый", "Второй"],
  });

  await checkLayout(page, "result");
  admin = true;
  await page.goto(base + "/settings/quizzes");
  await page.getByText("Новый тест").waitFor();
  await checkLayout(page, "admin-tests");
  await page.getByPlaceholder("Основы Python").fill("Пример");
  await page.getByPlaceholder("Текст вопроса").fill("Вопрос");
  await page.getByPlaceholder("Вариант 1").fill("A");
  await page.getByPlaceholder("Вариант 2").fill("B");
  await page.getByLabel("Правильный вариант 2").check();
  await page.getByText("Создать тест", { exact: true }).click();
  await page.waitForFunction(() => document.querySelector('input[placeholder="Основы Python"]').value === "");
  const [method, path, payload] = writes.pop();
  assert.deepEqual([method, path, payload.title, payload.schema_json.pages[0].elements[0].correctAnswer],
    ["POST", "/admin/quizzes", "Пример", "B"]);
  await page.goto(base + "/settings/quizzes/change?quizId=1");
  await page.getByText("Редактирование теста").waitFor();
  await checkLayout(page, "edit-test");
  await page.getByText("Сохранить изменения", { exact: true }).click();
  await page.waitForURL(base + "/settings/quizzes");
  const [editMethod, editPath, edited] = writes.pop();
  assert.deepEqual([editMethod, editPath], ["PATCH", "/admin/quizzes/1"]);
  assert.deepEqual(edited.schema_json.pages[0].elements.map((q) => q.correctAnswer),
    ["B", ["X"], false, ["Первый", "Второй"]]);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByLabel("Действия с тестом").tap();
  await Promise.all([
    page.waitForResponse(api + "/admin/quizzes/1"),
    page.getByRole("menuitem", { name: "Удалить" }).click(),
  ]);
  assert.deepEqual(writes.pop(), ["DELETE", "/admin/quizzes/1"]);
  await page.goto(base + "/settings/change?postId=1");
  await page.getByText("Редактировать пост").waitFor();
  await checkLayout(page, "edit-post");
  const photo = { name: "test.png", mimeType: "image/png", buffer: await page.screenshot() };
  await page.locator('input[type="file"]').setInputFiles(photo);
  await page.getByAltText("Новое фото 1").waitFor();
  await page.locator("textarea").fill("Правка поста");
  await page.getByText("Сохранить", { exact: true }).click();
  await page.waitForURL(base + "/settings");
  assert.deepEqual(writes.pop(), ["PATCH", "/admin/posts/1", { content: "Правка поста", image_urls: ["/mock.png"] }]);
  await page.goto(base + "/settings");
  await page.getByLabel("Добавить фото").click();
  await checkLayout(page, "new-post");
  await page.locator('input[type="file"]').setInputFiles({
    name: "test.txt", mimeType: "text/plain", buffer: Buffer.from("test"),
  });
  await page.getByText("Допустимы только JPEG, PNG и WebP").waitFor();
  await page.locator('input[type="file"]').setInputFiles(photo);
  await page.getByLabel("Убрать фото").tap();
  assert.equal(await page.locator('[role="dialog"] img').count(), 0);
  await page.getByLabel("Закрыть редактор").tap();
  await page.getByPlaceholder("Написать пост...").fill("Быстрый пост");
  await page.getByLabel("Опубликовать", { exact: true }).click();
  await page.waitForFunction(() => document.querySelector('input[placeholder="Написать пост..."]').value === "");
  assert.deepEqual(writes.pop(), ["POST", "/admin/posts", {
    content: "Быстрый пост", image_urls: [], is_published: true,
  }]);
  await checkLayout(page, "admin-posts");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  assert.ok(await page.evaluate(() =>
    document.querySelector("footer").getBoundingClientRect().bottom <=
    document.querySelector(".post-composer").getBoundingClientRect().top
  ), "Панель публикации перекрывает футер");
  await page.locator("article").first().getByText("admin", { exact: true }).waitFor();
  await page.locator("article").nth(1).getByText("teacher", { exact: true }).waitFor();
  const footer = page.getByRole("contentinfo");
  await footer.getByRole("link", { name: "О нас" }).click();
  await page.waitForURL(base + "/about");
  await page.getByRole("heading", { name: "Наши преподаватели" }).waitFor();
  await footer.getByRole("link", { name: "На главную" }).click();
  await page.waitForURL(base + "/settings");
  await page.getByText("Далее", { exact: true }).click();
  await page.getByText("Страница 2 из 3").waitFor();
  assert.equal(await page.locator("article").count(), 20);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByLabel("Действия с постом").first().tap();
  await Promise.all([
    page.waitForResponse(api + "/admin/posts/40"),
    page.getByRole("menuitem", { name: "Удалить" }).click(),
  ]);
  assert.deepEqual(writes.pop(), ["DELETE", "/admin/posts/40"]);
  await page.waitForURL(base + "/settings");
  await toggle.tap();
  await page.getByRole("button", { name: "Выйти" }).click();
  await page.getByLabel("Логин").waitFor();
  admin = false;
  await page.getByLabel("Логин").fill("student");
  await page.getByLabel("Пароль").fill("mock");
  await page.getByText("Войти", { exact: true }).click();
  await page.locator("article").first().waitFor();
  expired = true;
  await page.getByRole("searchbox").fill("expired");
  await page.getByLabel("Логин").waitFor();
  assert.deepEqual(errors, []);
  console.log("Firefox OK: registration, session, search, comments, posts, images, quizzes, pagination, about, 404, 15 layouts × 6 viewports");
} finally {
  await browser?.close();
  await server?.close();
  await rm(dir, { recursive: true, force: true });
}
