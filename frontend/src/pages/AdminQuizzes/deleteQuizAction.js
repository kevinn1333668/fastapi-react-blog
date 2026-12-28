import { redirect } from "react-router-dom";
import { deleteQuiz } from "@/features/quizzes/api/quizzes.js";
import { ensureAdminAccess, authRedirect } from "@/features/auth/model/guards.js";

export default async function deleteQuizAction({ request }) {
  await ensureAdminAccess();

  const formData = await request.formData();
  const quizId = formData.get("quiz_id");

  try {
    await deleteQuiz(quizId);
    return redirect("/settings/quizzes");
  } catch (err) {
    const target = authRedirect(err);
    if (target) return redirect(target);
    return { error: "Ошибка при удалении теста" };
  }
}
