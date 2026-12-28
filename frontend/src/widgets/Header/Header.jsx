import { useEffect, useRef, useState } from "react";
import { Link, useMatches, useNavigate } from "react-router-dom";
import { CircleUserRound, LogOut, Menu, X } from "lucide-react";
import NavLinkMenu from "./NavLinkMenu.jsx";
import { logout } from "@/shared/api/sessionStore.js";
import { useServerUser } from "@/features/auth/hooks/useServerUser.js";

export default function Header() {
  const user = useServerUser();
  const title = useMatches().at(-1)?.handle?.title;
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const header = useRef(null);
  const toggle = useRef(null);
  const links = user?.is_admin
    ? [["/settings", "Посты"], ["/settings/quizzes", "Тесты"], ["/quizzes", "Пройти"]]
    : [["/", "Лента"], ["/quizzes", "Тесты"], ["/about", "О нас"]];

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const close = () => setOpen(false);
    const outside = (event) => {
      if (!header.current?.contains(event.target)) close();
    };
    const escape = (event) => {
      if (event.key === "Escape") {
        close();
        toggle.current?.focus();
      }
    };
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  return (
    <header ref={header} className="relative z-40 bg-blue-200 shadow-sm">
      <div className={`mx-auto max-w-screen-2xl items-center gap-x-2 px-4 py-2 md:px-6 md:py-3 ${title
        ? "grid grid-cols-[1fr_auto_1fr] md:max-xl:grid-cols-[auto_minmax(0,1fr)]"
        : "flex justify-between"}`}>
        <Link to={links[0][0]} onClick={() => setOpen(false)} className="flex min-h-11 min-w-11 items-center gap-2 justify-self-start font-semibold text-blue-950">
          <img className="size-7" src="/favicon.svg" alt="" />
          <span className={title ? "max-sm:sr-only" : undefined}>EngBlog</span>
        </Link>
        {title && (
          <h1 className="text-center text-base font-semibold leading-tight sm:text-xl md:max-xl:col-span-2 md:max-xl:row-start-2 md:max-xl:pt-2">
            {title}
          </h1>
        )}
        <button
          ref={toggle}
          type="button"
          className="grid size-11 place-items-center justify-self-end rounded-lg text-blue-950 hover:bg-white/40 md:hidden"
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="site-nav" aria-label="Основная навигация"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh-3.75rem)] flex-col overflow-y-auto bg-white p-3 shadow-lg md:static md:flex md:max-h-none md:min-w-0 md:flex-row md:items-center md:justify-self-end md:gap-4 md:overflow-visible md:bg-transparent md:p-0 md:shadow-none`}
          onClick={(event) => { if (event.target.closest("a")) setOpen(false); }}
        >
          {links.map(([to, label]) => <NavLinkMenu key={to} to={to}>{label}</NavLinkMenu>)}
          {user && (
            <div className="mt-2 flex min-w-0 items-center justify-between gap-2 border-t px-3 pt-2 md:mt-0 md:border-l md:border-t-0 md:border-blue-300 md:gap-6 md:pl-5 md:pr-0 md:pt-0">
              <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-blue-950" title={user.username}>
                <CircleUserRound aria-hidden="true" size={21} strokeWidth={1.75} className="shrink-0" />
                <span className="max-w-48 truncate">{user.username}</span>
              </span>
              <button type="button" aria-label="Выйти" title="Выйти"
                className="grid size-11 shrink-0 place-items-center rounded-xl text-blue-950 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-blue-800"
                onClick={() => { logout(); navigate("/login", { replace: true }); }}
              >
                <LogOut aria-hidden="true" size={20} />
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
