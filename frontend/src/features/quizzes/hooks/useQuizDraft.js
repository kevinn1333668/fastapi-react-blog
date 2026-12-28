import { useState } from "react";
import { emptyQuestion, parseQuestionsFromSchema } from "@/features/quizzes/utils/quizSchema.js";

function initialDraft(quiz) {
  const questions = parseQuestionsFromSchema(quiz?.schema_json ?? quiz?.quiz_schema);
  return {
    title: quiz?.title ?? "",
    topic: quiz?.topic ?? "",
    description: quiz?.description ?? "",
    isPublished: quiz?.is_published ?? false,
    questions: questions.length ? questions : [emptyQuestion()],
  };
}

export function useQuizDraft(quiz) {
  const [draft, setDraft] = useState(() => initialDraft(quiz));
  const update = (key) => (value) => setDraft((prev) => ({ ...prev, [key]: value }));

  return {
    draft,
    reset: () => setDraft(initialDraft(quiz)),
    fields: {
      ...draft,
      onTitleChange: update("title"),
      onTopicChange: update("topic"),
      onDescriptionChange: update("description"),
      onPublishedChange: update("isPublished"),
      onQuestionsChange: update("questions"),
    },
  };
}
