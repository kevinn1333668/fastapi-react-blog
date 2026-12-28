import { redirect } from "react-router-dom";
import { login } from "@/features/auth/api/auth.js";
import { confirmSession } from "@/features/auth/model/session.js";
import { sessionRevision } from "@/shared/api/sessionStore.js";

export default async function authAction({ request }) {
  const revision = sessionRevision();
  const formData = await request.formData();

  const username = formData.get("username");
  const password = formData.get("password");

  try {
    const data = await login(username, password);

    try {
      const me = await confirmSession(data.access_token, revision, request.signal);
      if (!me) return null;
      return redirect(me.is_admin ? "/settings" : "/");
    } catch {
      return { error: "Не удалось проверить сессию. Попробуйте снова." };
    }
  } catch (err) {
    if (err.status === 401 || err.status === 404) {
      return { error: "Неверный логин или пароль" };
    }
    return { error: "Ошибка сети или сервера" };
  }
}
