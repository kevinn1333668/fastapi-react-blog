import { redirect } from "react-router-dom";
import {
  fetchAdminQuizById,
  fetchAdminQuizzes,
  fetchPublishedQuizzes,
  fetchQuizForUser,
} from "../../api/quizzes";
import {
  requireAdminOrRedirect,
  requireAuthOrRedirect,
  withApiGuard,
} from "./helpers";

export async function quizzesLoader() {
  requireAuthOrRedirect();
  return withApiGuard(() => fetchPublishedQuizzes());
}

export async function quizTakeLoader({ params }) {
  requireAuthOrRedirect();
  return withApiGuard(async () => {
    try {
      return await fetchQuizForUser(params.id);
    } catch (err) {
      if (err.status === 404) {
        throw redirect("/quizzes");
      }
      throw err;
    }
  });
}

export async function adminQuizzesLoader() {
  requireAdminOrRedirect();
  return withApiGuard(() => fetchAdminQuizzes());
}

export async function changeQuizLoader({ request }) {
  requireAdminOrRedirect();
  const url = new URL(request.url);
  const quizId = url.searchParams.get("quizId");

  if (!quizId) {
    throw redirect("/settings/quizzes");
  }

  return withApiGuard(async () => {
    try {
      return await fetchAdminQuizById(quizId);
    } catch (err) {
      if (err.status === 404) {
        throw redirect("/settings/quizzes");
      }
      throw err;
    }
  });
}
