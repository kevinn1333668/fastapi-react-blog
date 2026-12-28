import { createBrowserRouter, redirect } from "react-router-dom";
import Layout from "@/widgets/Layout/Layout.jsx";
import ErrorBoundary from "@/shared/ui/ErrorBoundary.jsx";
import { ensureAdminAccess, requireServerUser } from "@/features/auth/model/guards.js";
import { requireUserFeedOrRedirect } from "./loaders/helpers.js";
import { homePostsLoader, adminPostsLoader, changePostLoader } from "./loaders/posts.js";
import { quizzesLoader, quizTakeLoader, adminQuizzesLoader, changeQuizLoader } from "./loaders/quizzes.js";

function page(loadPage, loadAction) {
  return async () => {
    const [view, handler] = await Promise.all([loadPage(), loadAction?.()]);
    return handler
      ? { Component: view.default, action: handler.default }
      : { Component: view.default };
  };
}

function section(path, guard, children) {
  return {
    path,
    loader: async () => ({ sessionUser: await guard() }),
    element: <Layout />,
    errorElement: <ErrorBoundary />,
    children,
  };
}

const notFound = { path: "*", lazy: page(() => import("@/pages/NotFound/NotFound.jsx")) };

export const router = createBrowserRouter([
  {
    path: "/login",
    errorElement: <ErrorBoundary />,
    lazy: page(() => import("@/pages/Login/Login.jsx"), () => import("@/pages/Login/authAction.js")),
  },
  {
    path: "/register",
    errorElement: <ErrorBoundary />,
    lazy: page(() => import("@/pages/Register/Register.jsx"), () => import("@/pages/Register/registerAction.js")),
  },
  { path: "/admin", loader: () => redirect("/login") },
  section("/", requireUserFeedOrRedirect, [
    {
      index: true,
      handle: { title: "Новости курса" },
      loader: homePostsLoader,
      lazy: page(() => import("@/pages/Home/Home.jsx")),
      errorElement: <ErrorBoundary />,
    },
    notFound,
  ]),
  section("/about", requireServerUser, [
    { index: true, handle: { title: "Наши преподаватели" }, lazy: page(() => import("@/pages/About/About.jsx")) },
  ]),
  section("/quizzes", requireServerUser, [
    {
      index: true,
      handle: { title: "Доступные тесты" },
      loader: quizzesLoader,
      lazy: page(() => import("@/pages/QuizList/QuizList.jsx")),
      errorElement: <ErrorBoundary />,
    },
    {
      path: ":id",
      loader: quizTakeLoader,
      lazy: page(() => import("@/pages/TakeQuiz/TakeQuiz.jsx")),
      errorElement: <ErrorBoundary />,
    },
  ]),
  section("/settings", ensureAdminAccess, [
    {
      index: true,
      handle: { title: "Публикации курса" },
      loader: adminPostsLoader,
      lazy: page(
        () => import("@/pages/AdminPosts/AdminPosts.jsx"),
        () => import("@/pages/AdminPosts/deletePostAction.js"),
      ),
    },
    {
      path: "change",
      loader: changePostLoader,
      lazy: page(
        () => import("@/pages/ChangePost/ChangePost.jsx"),
        () => import("@/pages/ChangePost/changePostAction.js"),
      ),
    },
    notFound,
  ]),
  section("/settings/quizzes", ensureAdminAccess, [
    {
      index: true,
      handle: { title: "Управление тестами" },
      loader: adminQuizzesLoader,
      lazy: page(
        () => import("@/pages/AdminQuizzes/AdminQuizzes.jsx"),
        () => import("@/pages/AdminQuizzes/deleteQuizAction.js"),
      ),
    },
    {
      path: "change",
      loader: changeQuizLoader,
      lazy: page(
        () => import("@/pages/ChangeQuiz/ChangeQuiz.jsx"),
        () => import("@/pages/ChangeQuiz/changeQuizAction.js"),
      ),
    },
    notFound,
  ]),
  notFound,
]);
