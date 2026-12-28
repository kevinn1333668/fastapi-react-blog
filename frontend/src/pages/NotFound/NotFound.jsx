import { Link } from "react-router-dom";
import { useServerUser } from "@/features/auth/hooks/useServerUser.js";

export default function NotFound() {
  const user = useServerUser();
  return (
    <section className="surface mx-auto my-8 w-[calc(100%-2rem)] max-w-lg p-6">
      <p className="text-sm font-semibold text-blue-700">Ошибка 404</p>
      <h1 className="mt-2 text-2xl font-bold">Страница не найдена</h1>
      <Link to={user?.is_admin ? "/settings" : "/"} className="primary-action mt-5">На главную</Link>
    </section>
  );
}
