export const QUESTION_TYPES = [
  { value: "radiogroup", label: "Один правильный ответ" },
  { value: "checkbox", label: "Несколько правильных" },
  { value: "boolean", label: "Да / Нет" },
  { value: "ranking", label: "Расставить по порядку" },
];

export function emptyQuestion(type = "radiogroup") {
  return {
    type,
    title: "",
    choices: type === "boolean" ? [] : ["", ""],
    // checkbox: number[] — indices of correct choices
    correctAnswer: type === "checkbox" ? [] : type === "boolean" ? true : "",
  };
}

export function parseQuestionsFromSchema(schema) {
  const elements = schema?.pages?.[0]?.elements ?? schema?.elements ?? [];
  return elements.map((el) => {
    const type = el.type || "radiogroup";
    return {
      type,
      title: el.title || "",
      choices: Array.isArray(el.choices)
        ? el.choices.map((c) =>
            typeof c === "object" && c !== null
              ? String(c.text ?? c.value ?? "")
              : String(c),
          )
        : [],
      correctAnswer:
        type === "checkbox"
          ? textsToCorrectIndices(
              el.correctAnswer,
              Array.isArray(el.choices) ? el.choices : [],
            )
          : (el.correctAnswer ??
            (type === "boolean" ? true : "")),
    };
  });
}

export function buildQuizPayload({ title, topic, description, questions, isPublished }) {
  return {
    title: title.trim(),
    topic: topic.trim() || null,
    description: description.trim(),
    schema_json: buildSchemaJson(questions),
    is_published: isPublished,
  };
}

export function buildSchemaJson(questions) {
  return {
    pages: [
      {
        elements: questions.map((q, index) => {
          const element = {
            type: q.type,
            name: `q${index + 1}`,
            title: q.title.trim(),
          };

          if (q.type === "boolean") {
            element.correctAnswer = Boolean(q.correctAnswer);
          } else {
            const choices = q.choices.map((c) => c.trim()).filter(Boolean);
            element.choices = choices;
            if (q.type === "ranking") {
              element.correctAnswer = choices;
            } else if (q.type === "checkbox") {
              let indices = Array.isArray(q.correctAnswer) ? q.correctAnswer : [];
              if (indices.length > 0 && typeof indices[0] === "string") {
                indices = textsToCorrectIndices(indices, q.choices);
              }
              element.correctAnswer = indices
                .filter((i) => Number.isInteger(i) && i >= 0 && i < choices.length)
                .map((i) => choices[i]);
            } else {
              element.correctAnswer = q.correctAnswer.trim();
            }
          }

          return element;
        }),
      },
    ],
  };
}

function choiceToValue(choice) {
  return typeof choice === "object" && choice !== null && "value" in choice
    ? String(choice.value)
    : String(choice);
}

function choiceToText(choice) {
  if (typeof choice === "object" && choice !== null) {
    if ("text" in choice && choice.text != null) return String(choice.text).trim();
    if ("value" in choice) return String(choice.value).trim();
  }
  return String(choice).trim();
}

function textsToCorrectIndices(correctTexts, rawChoices) {
  const choices = rawChoices.map((c) => String(c).trim());
  const texts = Array.isArray(correctTexts) ? correctTexts : [];
  const indices = [];

  for (const text of texts) {
    const trimmed = String(text).trim();
    const idx = choices.indexOf(trimmed);
    if (idx >= 0 && !indices.includes(idx)) {
      indices.push(idx);
    }
  }

  return indices;
}

function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Only data used by the four editor controls reaches the player.
export function playerQuestions(schema) {
  const elements = schema?.pages?.flatMap((page) => page.elements) ?? schema?.elements;
  if (!Array.isArray(elements) || !elements.length) throw new Error("Missing questions");
  const names = new Set();
  return elements.map(({ name, type, title, choices, isRequired }) => {
    if (
      !QUESTION_TYPES.some((item) => item.value === type) ||
      typeof name !== "string" || !name.trim() || name in Object.prototype ||
      names.has(name) || typeof title !== "string"
    ) {
      throw new Error("Invalid question");
    }
    names.add(name);
    const options = type === "boolean"
      ? [{ label: "Да", value: true }, { label: "Нет", value: false }]
      : choices.map((choice) => ({
          label: choiceToText(choice),
          value: type === "radiogroup" ? (choice?.value ?? choice) : choiceToValue(choice),
        }));
    if (
      options.length < 2 ||
      options.some(({ value }) => !["string", "number", "boolean"].includes(typeof value)) ||
      new Set(options.map((item) => String(item.value))).size !== options.length
    ) {
      throw new Error("Invalid choices");
    }
    return {
      name, type, title, required: isRequired === true,
      options: type === "ranking" ? shuffled(options) : options,
    };
  });
}

export function initialAnswers(questions) {
  return Object.fromEntries(questions.map(({ name, type, options }) => [
    name,
    type === "ranking" ? options.map((item) => item.value) :
      type === "checkbox" ? [] : undefined,
  ]));
}

export function validateQuizForm({ title, questions }) {
  if (!title.trim()) {
    return "Укажите название теста";
  }

  if (!questions.length) {
    return "Добавьте хотя бы один вопрос";
  }

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const n = i + 1;

    if (!q.title.trim()) {
      return `Вопрос ${n}: укажите текст`;
    }

    if (q.type === "boolean") {
      continue;
    }

    const choices = q.choices.map((c) => c.trim()).filter(Boolean);
    if (choices.length !== q.choices.length) {
      return `Вопрос ${n}: заполните или удалите пустые варианты`;
    }
    if (new Set(choices).size !== choices.length) {
      return `Вопрос ${n}: варианты ответа должны быть уникальными`;
    }
    if (choices.length < 2) {
      return `Вопрос ${n}: нужно минимум 2 варианта ответа`;
    }

    if (q.type === "checkbox") {
      const marked = Array.isArray(q.correctAnswer)
        ? q.correctAnswer.filter(
            (i) => Number.isInteger(i) && i >= 0 && i < choices.length,
          )
        : [];
      if (marked.length === 0) {
        return `Вопрос ${n}: отметьте хотя бы один правильный ответ`;
      }
      const texts = choices.map((c) => c.toLowerCase());
      if (new Set(texts).size !== texts.length) {
        return `Вопрос ${n}: варианты ответа должны быть уникальными`;
      }
    } else if (q.type === "ranking") {
      if (!Array.isArray(q.correctAnswer) || q.correctAnswer.length !== choices.length) {
        return `Вопрос ${n}: укажите правильный порядок для всех вариантов`;
      }
    } else if (!q.correctAnswer || !choices.includes(q.correctAnswer.trim())) {
      return `Вопрос ${n}: выберите правильный ответ`;
    }
  }

  return null;
}
