import { redirect } from "react-router-dom";
import { ensureAdminAccess, requireServerUser } from "@/features/auth/model/guards.js";
import {
  fetchAdminQuizById,
  fetchAdminQuizzes,
  fetchPublishedQuizzes,
  fetchQuizForUser,
} from "@/features/quizzes/api/quizzes.js";
import { protectedLoader } from "./helpers.js";

export const quizzesLoader = protectedLoader(requireServerUser, fetchPublishedQuizzes);
export const adminQuizzesLoader = protectedLoader(ensureAdminAccess, fetchAdminQuizzes);
export const quizTakeLoader = protectedLoader(
  requireServerUser,
  ({ params }) => fetchQuizForUser(params.id),
  "/quizzes",
);

export const changeQuizLoader = protectedLoader(ensureAdminAccess, ({ request }) => {
  const quizId = new URL(request.url).searchParams.get("quizId");
  if (!quizId) throw redirect("/settings/quizzes");
  return fetchAdminQuizById(quizId);
}, "/settings/quizzes");
