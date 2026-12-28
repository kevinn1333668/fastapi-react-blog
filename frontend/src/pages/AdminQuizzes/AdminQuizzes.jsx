import { useMemo } from "react";
import { useSubmit, useLoaderData, useNavigate } from "react-router-dom";
import ActionsMenu from "@/shared/ui/ActionsMenu.jsx";
import QuizComposer from "@/features/quizzes/components/QuizComposer.jsx";

export default function AdminQuizzes() {
  const quizzes = useLoaderData();
  const navigate = useNavigate();
  const submit = useSubmit();

  const sortedQuizzes = useMemo(
    () => [...quizzes].sort((a, b) => b.id - a.id),
    [quizzes],
  );

  return (
    <>
      <div className="px-4 pb-8">
        {sortedQuizzes.length === 0 ? (
          <p className="text-center text-gray-500">Тестов пока нет</p>
        ) : (
          <ul className="mx-auto flex max-w-2xl flex-col gap-4">
            {sortedQuizzes.map((quiz) => (
              <li
                key={quiz.id}
                className="surface relative p-5"
              >
                <ActionsMenu
                  label="Действия с тестом"
                  confirmMessage="Удалить этот тест?"
                  onEdit={() =>
                    navigate(`/settings/quizzes/change?quizId=${quiz.id}`)
                  }
                  onDelete={() => submit({ quiz_id: String(quiz.id) }, { method: "post" })}
                />

                <div className="mb-1 flex flex-wrap items-center gap-2 pr-10">
                  <h2 className="text-lg font-semibold">{quiz.title}</h2>
                  {quiz.topic && (
                    <span title={quiz.topic} className="max-w-full truncate rounded-full bg-blue-100 px-2.5 py-0.5 text-xs text-blue-800">
                      {quiz.topic}
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs ${
                      quiz.is_published
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {quiz.is_published ? "Опубликован" : "Черновик"}
                  </span>
                </div>

                {quiz.description && (
                  <p className="text-sm text-gray-600">{quiz.description}</p>
                )}

                <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  {new Date(quiz.created_at).toLocaleDateString("ru-RU")}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <QuizComposer />
    </>
  );
}
