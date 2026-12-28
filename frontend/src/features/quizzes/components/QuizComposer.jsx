import SubmitButton from "@/shared/ui/SubmitButton.jsx";
import { useState } from "react";
import { useNavigate, useRevalidator } from "react-router-dom";
import { createQuiz } from "@/features/quizzes/api/quizzes.js";
import { authRedirect } from "@/features/auth/model/guards.js";
import QuizFormFields from "./QuizFormFields.jsx";
import { useQuizDraft } from "@/features/quizzes/hooks/useQuizDraft.js";
import { buildQuizPayload, validateQuizForm } from "@/features/quizzes/utils/quizSchema.js";
import { publicErrorMessage } from "@/shared/utils/publicError.js";

export default function QuizComposer() {
  const navigate = useNavigate();
  const revalidator = useRevalidator();
  const { draft, fields, reset } = useQuizDraft();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateQuizForm(draft);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      await createQuiz(buildQuizPayload(draft));
      reset();
      revalidator.revalidate();
    } catch (err) {
      const target = authRedirect(err);
      if (target) return navigate(target, { replace: true });
      setError(publicErrorMessage(err, "Не удалось создать тест"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-4 w-[calc(100%-2rem)] max-w-2xl editor"
    >
      <h2 className="text-xl font-semibold">Новый тест</h2>

      <QuizFormFields {...fields} />

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <SubmitButton pending={isSubmitting} pendingText="Сохранение..." className="mt-5">
        Создать тест
      </SubmitButton>
    </form>
  );
}
