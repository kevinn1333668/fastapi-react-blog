import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { initialAnswers, playerQuestions } from "@/features/quizzes/utils/quizSchema.js";

function Ranking({ options, value, onChange }) {
  const dragged = useRef(null);
  const labels = new Map(options.map((option) => [option.value, option.label]));

  function move(from, to) {
    if (from === null || from === to) return;
    const next = [...value];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  }

  return (
    <>
      <p className="mb-3 text-sm text-gray-600">Расставьте по порядку. Перетаскивайте строки или используйте стрелки.</p>
      <ol className="space-y-2" aria-live="polite">
        {value.map((item, index) => (
          <li
            key={item}
            draggable
            onDragStart={() => { dragged.current = index; }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              move(dragged.current, index);
              dragged.current = null;
            }}
            onDragEnd={() => { dragged.current = null; }}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1"
          >
            <GripVertical size={18} className="shrink-0 cursor-grab text-gray-400" />
            <span className="min-w-0 flex-1 break-words">{index + 1}. {labels.get(item)}</span>
            {[-1, 1].map((step) => (
              <button
                key={step}
                type="button"
                aria-label={`${labels.get(item)} — ${step < 0 ? "выше" : "ниже"}`}
                disabled={index + step < 0 || index + step >= value.length}
                className="grid size-11 shrink-0 place-items-center rounded text-blue-700 hover:bg-blue-100 disabled:text-gray-300"
                onClick={() => move(index, index + step)}
              >
                {step < 0 ? <ArrowUp size={18} /> : <ArrowDown size={18} />}
              </button>
            ))}
          </li>
        ))}
      </ol>
    </>
  );
}

export default function QuizPlayer({ schema, onComplete, isSubmitting, error }) {
  const [questions] = useState(() => {
    try {
      return playerQuestions(schema);
    } catch {
      return [];
    }
  });
  const [answers, setAnswers] = useState(() => initialAnswers(questions));
  if (!questions.length) {
    return <p role="alert">Не удалось открыть вопросы. Сообщите преподавателю о проблеме с тестом.</p>;
  }

  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      if (!isSubmitting) onComplete(answers);
    }}>
      {questions.map(({ name, title, type, options, required }, index) => {
        const value = answers[name];
        const multiple = type === "checkbox";
        const update = (next) => setAnswers((prev) => ({ ...prev, [name]: next }));
        return (
          <fieldset key={name} disabled={isSubmitting} className="surface mb-4 min-w-0 p-4 sm:p-5">
            <legend className="float-left mb-3 w-full break-words font-semibold">
              {index + 1}. {title}{required && " *"}
            </legend>
            <div className="clear-both space-y-2">
              {type === "ranking" ? (
                <Ranking options={options} value={value} onChange={update} />
              ) : options.map((option, i) => {
                const checked = multiple ? value.includes(option.value) : value === option.value;
                return (
                  <label key={option.value} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 hover:bg-blue-50/50 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                    <input
                      type={multiple ? "checkbox" : "radio"}
                      name={name}
                      checked={checked}
                      required={required && (!multiple || (!value.length && i === 0))}
                      onChange={() => {
                        if (!multiple) update(option.value);
                        else if (checked) update(value.filter((v) => v !== option.value));
                        else update([...value, option.value]);
                      }}
                    />
                    <span className="min-w-0 break-words">{option.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
      {error && <p role="alert" className="mb-3 text-center text-red-700">{error}</p>}
      <button type="submit" disabled={isSubmitting} className="primary-action w-full">
        {isSubmitting ? "Проверяем ответы…" : error ? "Повторить отправку" : "Отправить ответы"}
      </button>
    </form>
  );
}
