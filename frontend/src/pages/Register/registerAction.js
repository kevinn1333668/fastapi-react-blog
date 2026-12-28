import { redirect } from "react-router-dom";
import { register } from "@/features/auth/api/auth.js";
import { confirmSession } from "@/features/auth/model/session.js";
import { sessionRevision } from "@/shared/api/sessionStore.js";

export default async function registerAction({ request }) {
  const revision = sessionRevision();
  const formData = await request.formData();

  const username = (formData.get("username") || "").toString().trim();
  const password = formData.get("password");
  const passwordConfirm = formData.get("password_confirm");

  if (!username || !password) {
    return { error: "Заполните все поля" };
  }

  if (password !== passwordConfirm) {
    return { error: "Пароли не совпадают" };
  }

  try {
    const data = await register(username, password);
    try {
      const me = await confirmSession(data.access_token, revision, request.signal);
      if (!me) return null;
      return redirect(me.is_admin ? "/settings" : "/");
    } catch {
      return {
        error: "Аккаунт создан, но сессию проверить не удалось. Войдите.",
      };
    }
  } catch (err) {
    if (err.status === 409) {
      return { error: "Пользователь с таким логином уже существует" };
    }
    if (err.status === 422) {
      return { error: "Проверьте логин (от 3 символов) и пароль" };
    }
    return { error: "Ошибка регистрации. Попробуйте снова." };
  }
}
