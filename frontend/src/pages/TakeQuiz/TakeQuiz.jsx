import { useCallback, useState } from "react";
import { useLoaderData, useNavigate } from "react-router-dom";
import QuizPlayer from "@/features/quizzes/components/QuizPlayer.jsx";
import QuizResult from "@/features/quizzes/components/QuizResult.jsx";
import { submitQuiz } from "@/features/quizzes/api/quizzes.js";
import { authRedirect } from "@/features/auth/model/guards.js";
import { publicErrorMessage } from "@/shared/utils/publicError.js";

export default function TakeQuiz() {
  const quiz = useLoaderData();
  return <Attempt key={quiz.id} quiz={quiz} />;
}

function Attempt({ quiz }) {
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleComplete = useCallback(
    async (answers) => {
      setIsSubmitting(true);
      setError("");
      try {
        const data = await submitQuiz(quiz.id, answers);
        setResult(data);
      } catch (err) {
        const target = authRedirect(err);
        if (target) return navigate(target, { replace: true });
        setError(publicErrorMessage(err, "Не удалось отправить ответы"));
      } finally {
        setIsSubmitting(false);
      }
    },
    [quiz.id, navigate],
  );

  if (result) {
    return (
      <div className="px-4 py-8">
        <QuizResult result={result} onBack={() => navigate("/quizzes")} />
      </div>
    );
  }

  return (
    <div className="px-4 pb-10">
      <div className="mx-auto mb-6 max-w-2xl">
        <h1 className="text-3xl font-bold">{quiz.title}</h1>
        {quiz.description && (
          <p className="mt-2 text-gray-600">{quiz.description}</p>
        )}
      </div>

      <div className="mx-auto max-w-2xl">
        <QuizPlayer
          schema={quiz.quiz_schema}
          onComplete={handleComplete}
          isSubmitting={isSubmitting}
          error={error}
        />
      </div>
    </div>
  );
}
