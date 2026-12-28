import test from "node:test";
import assert from "node:assert/strict";
import { initialAnswers, playerQuestions, buildSchemaJson, buildQuizPayload, parseQuestionsFromSchema } from "../src/features/quizzes/utils/quizSchema.js";

test("player keeps only supported fields across pages and shuffles ranking", (t) => {
  t.mock.method(Math, "random", () => 0);
  const schema = buildSchemaJson([{ type: "ranking", title: "Sort", choices: ["A", "B", "C"] }]);
  schema.pages.push({ elements: [{
    type: "boolean", name: "q2", title: "True?", correctAnswer: true, html: "ignored",
  }] });
  const result = playerQuestions(schema);
  assert.deepEqual(initialAnswers(result).q1, ["B", "C", "A"]);
  assert.deepEqual(schema.pages[0].elements[0].choices, ["A", "B", "C"]);
  assert.equal(result.length, 2);
  assert.ok(result.every((item) => !("correctAnswer" in item) && !("html" in item)));
});

test("reject unsupported elements, reserved fields and duplicate question names", () => {
  const q = { type: "boolean", name: "q1", title: "Yes?" };
  for (const elements of [[{ ...q, type: "html" }], [{ ...q, name: "__proto__" }], [q, q]]) {
    assert.throws(() => playerQuestions({ elements }));
  }
});

test("create and edit serialize the same quiz, including false and checkbox answers", () => {
  const draft = {
    title: " Lesson ", topic: " ", description: " Intro ", isPublished: true,
    questions: [
      { type: "boolean", title: "One", correctAnswer: false },
      { type: "checkbox", title: "Two", choices: ["A", "B", "C"], correctAnswer: [0, 2] },
    ],
  };
  const payload = buildQuizPayload(draft);
  assert.equal(payload.topic, null);
  assert.equal(payload.title, "Lesson");
  assert.equal(payload.description, "Intro");
  assert.equal(payload.is_published, true);
  assert.deepEqual(payload.schema_json.pages[0].elements.map((q) => q.correctAnswer), [false, ["A", "C"]]);
  const questions = parseQuestionsFromSchema(payload.schema_json);
  assert.deepEqual(buildQuizPayload({ ...draft, questions }), payload);
});
