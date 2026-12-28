import SubmitButton from "@/shared/ui/SubmitButton.jsx";
import { Form, Link, useActionData, useLoaderData, useNavigation } from "react-router-dom";
import QuizFormFields from "@/features/quizzes/components/QuizFormFields.jsx";
import { useQuizDraft } from "@/features/quizzes/hooks/useQuizDraft.js";

export default function ChangeQuiz() {
  const quiz = useLoaderData();
  return <QuizEditor key={quiz.id} quiz={quiz} />;
}

function QuizEditor({ quiz }) {
  const actionData = useActionData();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const { draft, fields } = useQuizDraft(quiz);
  const { title, topic, description, isPublished, questions } = draft;

  return (
    <div className="px-4 pb-10">
      <div className="mx-auto max-w-2xl">
        <Link
          to="/settings/quizzes"
          className="mb-4 inline-flex min-h-11 items-center text-sm font-medium text-blue-700 hover:underline"
        >
          ← К списку тестов
        </Link>

        <h1 className="mb-6 text-2xl font-bold">Редактирование теста</h1>

        <Form method="post" className="editor">
          <input type="hidden" name="quiz_id" value={quiz.id} />
          <input type="hidden" name="title" value={title} />
          <input type="hidden" name="topic" value={topic} />
          <input type="hidden" name="description" value={description} />
          <input type="hidden" name="is_published" value={String(isPublished)} />
          <input type="hidden" name="questions_json" value={JSON.stringify(questions)} />

          <QuizFormFields {...fields} />

          {actionData?.error && (
            <p className="text-sm text-red-600">{actionData.error}</p>
          )}

          <SubmitButton pending={isSubmitting} pendingText="Сохранение...">
            Сохранить изменения
          </SubmitButton>
        </Form>
      </div>
    </div>
  );
}
