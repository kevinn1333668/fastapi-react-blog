import { NavLink } from "react-router-dom";

function NavLinkMenu({ to, children }) {
  return (
    <NavLink
      className={({ isActive }) =>
        `flex min-h-11 shrink-0 items-center rounded-lg px-3 md:px-2 ${isActive
          ? "bg-blue-100 font-semibold text-blue-950"
          : "text-slate-700 hover:bg-blue-50"}`
      }
      end={to === "/settings"}
      to={to}
    >
      {children}
    </NavLink>
  );
}

export default NavLinkMenu;
