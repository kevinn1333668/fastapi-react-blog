import { redirect } from "react-router-dom";
import { updateQuiz } from "@/features/quizzes/api/quizzes.js";
import { ensureAdminAccess, authRedirect } from "@/features/auth/model/guards.js";
import { buildQuizPayload, validateQuizForm } from "@/features/quizzes/utils/quizSchema.js";
import { publicErrorMessage } from "@/shared/utils/publicError.js";

export default async function changeQuizAction({ request }) {
  await ensureAdminAccess();

  const formData = await request.formData();
  const quizId = formData.get("quiz_id");

  if (!quizId) {
    return redirect("/settings/quizzes");
  }

  const title = (formData.get("title") || "").toString();
  const topic = (formData.get("topic") || "").toString();
  const description = (formData.get("description") || "").toString();
  const isPublished = formData.get("is_published") === "true";

  let questions = [];
  try {
    questions = JSON.parse(formData.get("questions_json") || "[]");
  } catch {
    return { error: "Некорректные данные вопросов" };
  }

  const validationError = validateQuizForm({ title, questions });
  if (validationError) {
    return { error: validationError };
  }

  try {
    await updateQuiz(quizId, buildQuizPayload({ title, topic, description, questions, isPublished }));

    return redirect("/settings/quizzes");
  } catch (err) {
    const target = authRedirect(err);
    if (target) return redirect(target);
    return {
      error: publicErrorMessage(err, "Ошибка при сохранении теста"),
    };
  }
}
