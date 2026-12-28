import { Link, useMatch } from "react-router-dom";
import { useServerUser } from "@/features/auth/hooks/useServerUser.js";

const contributors = ["Дмитрий — фронтенд", "Олег — бэкенд"];

function Footer() {
  const isAbout = useMatch("/about");
  const home = useServerUser()?.is_admin ? "/settings" : "/";
  return (
    <footer className="mx-auto mt-6 w-[calc(100%-2rem)] max-w-2xl border-t border-slate-400/40 pb-5 pt-2 text-sm text-slate-600">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <p className="flex items-center gap-2">
          <strong className="font-semibold text-blue-950">EngBlog</strong>
          <span>{new Date().getFullYear()}</span>
        </p>
        <Link
          to={isAbout ? home : "/about"}
          className="inline-flex items-center font-medium text-blue-800 min-h-11 hover:underline"
        >
          {isAbout ? "На главную" : "О нас"}
        </Link>
      </div>
      {contributors.length > 0 && (
        <div className="mt-2 [overflow-wrap:anywhere]">
          <h2 className="font-semibold">Над проектом работали</h2>
          <ul className="grid mt-1 gap-y-1">
            {contributors.map((person) => (
              <li key={person}>{person}</li>
            ))}
          </ul>
        </div>
      )}
    </footer>
  );
}

export default Footer;
