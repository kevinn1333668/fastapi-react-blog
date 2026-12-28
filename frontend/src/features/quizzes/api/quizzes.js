import { request } from "@/shared/api/client.js";

export function fetchPublishedQuizzes() {
  return request("/quizzes");
}

export function fetchQuizForUser(quizId) {
  return request(`/quizzes/${quizId}`);
}

export function submitQuiz(quizId, answers) {
  return request(`/quizzes/${quizId}/submit`, {
    method: "POST",
    json: { answers },
  });
}

export function fetchAdminQuizzes() {
  return request("/admin/quizzes");
}

export function fetchAdminQuizById(quizId) {
  return request(`/admin/quizzes/${quizId}`, { method: "POST" });
}

export function createQuiz(payload) {
  return request("/admin/quizzes", {
    method: "POST",
    json: payload,
  });
}

export function updateQuiz(quizId, payload) {
  return request(`/admin/quizzes/${quizId}`, {
    method: "PATCH",
    json: payload,
  });
}

export function deleteQuiz(quizId) {
  return request(`/admin/quizzes/${quizId}`, { method: "DELETE" });
}
