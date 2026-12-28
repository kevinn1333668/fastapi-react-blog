import { ChevronRight } from "lucide-react";
import { Link, useLoaderData } from "react-router-dom";

export default function QuizList() {
  const quizzes = useLoaderData();

  return (
    <div className="px-4 pb-10">
      {quizzes.length === 0 ? (
        <p className="text-center text-gray-500">Пока нет опубликованных тестов</p>
      ) : (
        <ul className="mx-auto flex max-w-2xl flex-col gap-4">
          {quizzes.map((quiz) => (
            <li key={quiz.id} className="min-w-0">
              <Link
                to={`/quizzes/${quiz.id}`}
                className="surface group block transition hover:ring-blue-300"
              >
                <div className="flex flex-wrap items-center gap-2 px-5 pt-5">
                  <h2 className="text-lg font-semibold text-blue-950">{quiz.title}</h2>
                  {quiz.topic && (
                    <span title={quiz.topic} className="max-w-full truncate rounded-full bg-blue-100 px-2.5 py-0.5 text-xs text-blue-800">
                      {quiz.topic}
                    </span>
                  )}
                </div>
                {quiz.description && (
                  <p className="mt-2 px-5 text-sm leading-relaxed text-slate-600">{quiz.description}</p>
                )}
                <span className="mt-4 flex min-h-12 items-center justify-between rounded-b-2xl border-t border-slate-100 px-5 text-sm font-medium text-blue-800 group-hover:bg-blue-50">
                  Пройти тест <ChevronRight size={17} aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
