import { Navigate, Outlet, useNavigation } from "react-router-dom";
import { useSyncExternalStore } from "react";
import { getStoredToken, subscribeSession } from "@/shared/api/sessionStore.js";
import Header from "@/widgets/Header/Header.jsx";
import Footer from "@/widgets/Footer/Footer.jsx";
import AdminForbiddenNotice from "@/features/auth/components/AdminForbiddenNotice.jsx";
import { useServerUser } from "@/features/auth/hooks/useServerUser.js";

function Layout() {
  const navigation = useNavigation();
  const user = useServerUser();

  const token = useSyncExternalStore(subscribeSession, getStoredToken);
  if (!token) return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-dvh flex-col has-[.post-composer]:pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <Header />
      {user && !user.is_admin && <AdminForbiddenNotice />}
      <main className="flex-1 pt-4 md:pt-7 has-[.post-search]:pt-0">
        {navigation.state === "loading" && (
          <div
            role="progressbar"
            aria-label="Загрузка страницы"
            className="fixed inset-x-0 top-0 z-50 h-1 animate-pulse bg-blue-500"
          />
        )}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
