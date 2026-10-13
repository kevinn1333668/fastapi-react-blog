import { apiFetch } from "./client";

export async function fetchPublishedQuizzes() {
  const res = await apiFetch("/quizzes");
  if (!res.ok) {
    const err = new Error("Failed to fetch quizzes");
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function fetchQuizForUser(quizId) {
  const res = await apiFetch(`/quizzes/${quizId}`);
  if (!res.ok) {
    const err = new Error("Failed to fetch quiz");
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function submitQuiz(quizId, answers) {
  const res = await apiFetch(`/quizzes/${quizId}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answers }),
  });

  if (!res.ok) {
    const err = new Error("Failed to submit quiz");
    err.status = res.status;
    try {
      const data = await res.json();
      err.detail = data.detail;
    } catch {
      /* ignore */
    }
    throw err;
  }

  return res.json();
}

export async function fetchAdminQuizzes() {
  const res = await apiFetch("/admin/quizzes");
  if (!res.ok) {
    const err = new Error("Failed to fetch admin quizzes");
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function fetchAdminQuizById(quizId) {
  const res = await apiFetch(`/admin/quizzes/${quizId}`, { method: "POST" });
  if (!res.ok) {
    const err = new Error("Failed to fetch quiz");
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function createQuiz(payload) {
  const res = await apiFetch("/admin/quizzes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = new Error("Failed to create quiz");
    err.status = res.status;
    try {
      const data = await res.json();
      err.detail = data.detail;
    } catch {
      /* ignore */
    }
    throw err;
  }

  return res.json();
}

export async function updateQuiz(quizId, payload) {
  const res = await apiFetch(`/admin/quizzes/${quizId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = new Error("Failed to update quiz");
    err.status = res.status;
    try {
      const data = await res.json();
      err.detail = data.detail;
    } catch {
      /* ignore */
    }
    throw err;
  }

  return res.json();
}

export async function deleteQuiz(quizId) {
  const res = await apiFetch(`/admin/quizzes/${quizId}`, { method: "DELETE" });
  if (!res.ok) {
    const err = new Error("Failed to delete quiz");
    err.status = res.status;
    throw err;
  }
  return true;
}
