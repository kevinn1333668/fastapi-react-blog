export default function QuizResult({ result, onBack }) {
  const { score, max_score, passed, details } = result;
  const percent = max_score > 0 ? Math.round((score / max_score) * 100) : 0;

  return (
    <div className="surface mx-auto max-w-lg p-5 sm:p-6">
      <h2 className="mb-2 text-2xl font-bold text-center">
        {passed ? "Тест сдан!" : "Тест не сдан"}
      </h2>
      <p className="mb-3 text-center text-slate-600">
        Результат: {score} из {max_score} ({percent}%)
      </p>

      <progress className="mb-5 h-2 w-full overflow-hidden rounded-full" aria-label="Результат теста" max="100" value={percent} />

      {details?.length > 0 && (
        <ul className="mb-6 space-y-2">
          {details.map((item) => (
            <li
              key={item.question}
              className={`flex justify-between gap-2 px-3 py-2 rounded-lg text-sm ${
                item.correct ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
              }`}
            >
              <span>{item.question}</span>
              <span className="shrink-0">{item.correct ? "Верно" : "Неверно"}</span>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={onBack}
        className="primary-action w-full"
      >
        К списку тестов
      </button>
    </div>
  );
}
