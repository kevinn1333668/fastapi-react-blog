import { createBrowserRouter, redirect } from "react-router-dom";
import Layout from "../Components/Layout";
import ErrorBoundary from "../Components/ErrorBoundary";
import ProtectedRoute from "../Components/ProtectedRoute";
import {
  homePostsLoader,
  adminPostsLoader,
  changePostLoader,
} from "./loaders/posts";
import {
  quizzesLoader,
  quizTakeLoader,
  adminQuizzesLoader,
  changeQuizLoader,
} from "./loaders/quizzes";

export const router = createBrowserRouter([
  {
    path: "/login",
    lazy: async () => {
      const [{ default: Login }, { authAction }] = await Promise.all([
        import("../Pages/Login"),
        import("../Pages/authAction"),
      ]);
      return { Component: Login, action: authAction };
    },
  },
  {
    path: "/register",
    lazy: async () => {
      const [{ default: Register }, { registerAction }] = await Promise.all([
        import("../Pages/Register"),
        import("../Pages/registerAction"),
      ]);
      return { Component: Register, action: registerAction };
    },
  },
  {
    path: "/admin",
    loader: () => redirect("/login"),
  },
  {
    path: "/",
    element: (
      <ProtectedRoute userFeedOnly>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        lazy: async () => {
          const { default: Home } = await import("../Pages/Home");
          return { Component: Home, loader: homePostsLoader };
        },
        errorElement: <ErrorBoundary />,
      },
      {
        path: "about",
        lazy: async () => {
          const { default: About } = await import("../Pages/About");
          return { Component: About };
        },
      },
      {
        path: "*",
        lazy: async () => {
          const { default: NotFound } = await import("../Pages/NotFound");
          return { Component: NotFound };
        },
      },
    ],
  },
  {
    path: "/quizzes",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        lazy: async () => {
          const { default: QuizList } = await import("../Pages/QuizList");
          return { Component: QuizList, loader: quizzesLoader };
        },
        errorElement: <ErrorBoundary />,
      },
      {
        path: ":id",
        lazy: async () => {
          const { default: TakeQuiz } = await import("../Pages/TakeQuiz");
          return { Component: TakeQuiz, loader: quizTakeLoader };
        },
        errorElement: <ErrorBoundary />,
      },
    ],
  },
  {
    path: "settings",
    element: (
      <ProtectedRoute requireAdmin>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        lazy: async () => {
          const [{ default: AdminPosts }, { deletePostAction }] =
            await Promise.all([
              import("../Pages/AdminPosts"),
              import("../Pages/deletePostAction"),
            ]);
          return {
            Component: AdminPosts,
            loader: adminPostsLoader,
            action: deletePostAction,
          };
        },
      },
      {
        path: "change",
        lazy: async () => {
          const [{ default: ChangePost }, { changePostAction }] =
            await Promise.all([
              import("../Pages/ChangePost"),
              import("../Pages/changePostAction"),
            ]);
          return {
            Component: ChangePost,
            loader: changePostLoader,
            action: changePostAction,
          };
        },
      },
      {
        path: "*",
        lazy: async () => {
          const { default: NotFound } = await import("../Pages/NotFound");
          return { Component: NotFound };
        },
      },
    ],
  },
  {
    path: "settings/quizzes",
    element: (
      <ProtectedRoute requireAdmin>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        lazy: async () => {
          const [{ default: AdminQuizzes }, { deleteQuizAction }] =
            await Promise.all([
              import("../Pages/AdminQuizzes"),
              import("../Pages/deleteQuizAction"),
            ]);
          return {
            Component: AdminQuizzes,
            loader: adminQuizzesLoader,
            action: deleteQuizAction,
          };
        },
      },
      {
        path: "change",
        lazy: async () => {
          const [{ default: ChangeQuiz }, { changeQuizAction }] =
            await Promise.all([
              import("../Pages/ChangeQuiz"),
              import("../Pages/changeQuizAction"),
            ]);
          return {
            Component: ChangeQuiz,
            loader: changeQuizLoader,
            action: changeQuizAction,
          };
        },
      },
      {
        path: "*",
        lazy: async () => {
          const { default: NotFound } = await import("../Pages/NotFound");
          return { Component: NotFound };
        },
      },
    ],
  },
  {
    path: "*",
    lazy: async () => {
      const { default: NotFound } = await import("../Pages/NotFound");
      return { Component: NotFound };
    },
  },
]);
