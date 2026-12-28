import { Plus, Trash2 } from "lucide-react";
import { QUESTION_TYPES, emptyQuestion } from "@/features/quizzes/utils/quizSchema.js";

function ChoiceEditor({ question, index, onChange }) {
  const syncRankingAnswer = (choices) => {
    if (question.type !== "ranking") return question.correctAnswer;
    return choices;
  };

  const updateChoice = (choiceIndex, value) => {
    const choices = [...question.choices];
    choices[choiceIndex] = value;

    onChange(index, {
      ...question,
      choices,
      correctAnswer:
        question.type === "radiogroup" && question.correctAnswer &&
        question.correctAnswer === question.choices[choiceIndex]
          ? value
          : syncRankingAnswer(choices),
    });
  };

  const addChoice = () => {
    const choices = [...question.choices, ""];
    onChange(index, {
      ...question,
      choices,
      correctAnswer: syncRankingAnswer(choices),
    });
  };

  const removeChoice = (choiceIndex) => {
    const removed = question.choices[choiceIndex];
    const choices = question.choices.filter((_, i) => i !== choiceIndex);
    let correctAnswer = question.correctAnswer;

    if (question.type === "checkbox" && Array.isArray(correctAnswer)) {
      correctAnswer = correctAnswer
        .filter((i) => i !== choiceIndex)
        .map((i) => (i > choiceIndex ? i - 1 : i));
    } else if (question.type === "radiogroup" && correctAnswer === removed) {
      correctAnswer = "";
    } else if (question.type === "ranking") {
      correctAnswer = syncRankingAnswer(choices);
    }

    onChange(index, { ...question, choices, correctAnswer });
  };

  const toggleCheckboxCorrect = (choiceIndex) => {
    if (!question.choices[choiceIndex]?.trim()) return;

    const current = Array.isArray(question.correctAnswer)
      ? question.correctAnswer
      : [];
    const next = current.includes(choiceIndex)
      ? current.filter((i) => i !== choiceIndex)
      : [...current, choiceIndex];
    onChange(index, { ...question, correctAnswer: next });
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-gray-700">Варианты ответа</p>
      {question.choices.map((choice, choiceIndex) => (
        <div key={choiceIndex} className="flex items-center gap-2">
          {question.type === "radiogroup" && (
            <label className="grid w-11 shrink-0 cursor-pointer place-items-center">
              <input
                aria-label={`Правильный вариант ${choiceIndex + 1}`}
                type="radio"
                name={`correct-${index}`}
                checked={question.correctAnswer === choice && choice.trim() !== ""}
                onChange={() => onChange(index, { ...question, correctAnswer: choice })}
              />
            </label>
          )}
          {question.type === "checkbox" && (
            <label className="grid w-11 shrink-0 cursor-pointer place-items-center">
              <input
                aria-label={`Правильный вариант ${choiceIndex + 1}`}
                type="checkbox"
                checked={
                  Array.isArray(question.correctAnswer) &&
                  question.correctAnswer.includes(choiceIndex) &&
                  choice.trim() !== ""
                }
                onChange={() => toggleCheckboxCorrect(choiceIndex)}
              />
            </label>
          )}
          <input
            type="text"
            value={choice}
            onChange={(e) => updateChoice(choiceIndex, e.target.value)}
            placeholder={`Вариант ${choiceIndex + 1}`}
            className="field flex-1 text-sm"
          />
          {question.choices.length > 2 && (
            <button
              type="button"
              onClick={() => removeChoice(choiceIndex)}
              className="p-1 text-gray-400 hover:text-red-600"
              aria-label="Удалить вариант"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={addChoice}
        className="text-sm text-blue-700 hover:underline"
      >
        + вариант
      </button>
      {question.type === "radiogroup" && (
        <p className="text-xs text-gray-500">Отметьте правильный ответ</p>
      )}
      {question.type === "checkbox" && (
        <p className="text-xs text-gray-500">Отметьте все правильные ответы</p>
      )}
      {question.type === "ranking" && (
        <p className="text-xs text-gray-500">
          Порядок вариантов выше — правильная последовательность
        </p>
      )}
    </div>
  );
}

export default function QuizFormFields({
  title,
  topic,
  description,
  isPublished,
  questions,
  onTitleChange,
  onTopicChange,
  onDescriptionChange,
  onPublishedChange,
  onQuestionsChange,
}) {
  const updateQuestion = (index, next) => {
    const copy = [...questions];
    copy[index] = next;
    onQuestionsChange(copy);
  };

  const changeQuestionType = (index, type) => {
    updateQuestion(index, emptyQuestion(type));
  };

  const addQuestion = () => {
    onQuestionsChange([...questions, emptyQuestion()]);
  };

  const removeQuestion = (index) => {
    onQuestionsChange(questions.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Название теста
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="field"
            placeholder="Основы Python"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Тема</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => onTopicChange(e.target.value)}
            className="field"
            placeholder="python"
          />
        </div>

      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Описание
        </label>
        <textarea
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          rows={2}
          className="field"
          placeholder="Краткое описание теста"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={isPublished}
          onChange={(e) => onPublishedChange(e.target.checked)}
        />
        Опубликовать (виден пользователям)
      </label>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Вопросы</h3>
          <button
            type="button"
            onClick={addQuestion}
            className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-blue-50 px-3 text-sm font-medium text-blue-800 hover:bg-blue-100"
          >
            <Plus size={16} />
            вопрос
          </button>
        </div>

        {questions.map((question, index) => (
          <div
            key={index}
            className="space-y-3 border-t border-slate-200 pt-4"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold text-blue-900">Вопрос {index + 1}</p>
              <button
                type="button"
                onClick={() => removeQuestion(index)}
                className="text-sm text-red-600 hover:underline"
              >
                Удалить
              </button>
            </div>

            <select
              value={question.type}
              onChange={(e) => changeQuestionType(index, e.target.value)}
              className="field text-sm"
            >
              {QUESTION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={question.title}
              onChange={(e) =>
                updateQuestion(index, { ...question, title: e.target.value })
              }
              placeholder="Текст вопроса"
              className="field"
            />

            {question.type === "boolean" ? (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">Правильный ответ</p>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name={`bool-${index}`}
                    checked={question.correctAnswer === true}
                    onChange={() =>
                      updateQuestion(index, { ...question, correctAnswer: true })
                    }
                  />
                  Да
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name={`bool-${index}`}
                    checked={question.correctAnswer === false}
                    onChange={() =>
                      updateQuestion(index, { ...question, correctAnswer: false })
                    }
                  />
                  Нет
                </label>
              </div>
            ) : (
              <ChoiceEditor
                question={question}
                index={index}
                onChange={updateQuestion}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
