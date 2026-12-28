import AuthForm from "@/features/auth/components/AuthForm.jsx";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loadCurrentUser } from "@/features/auth/model/session.js";

export default function Login() {
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      try {
        const me = await loadCurrentUser();
        if (!me || cancelled) return;
        navigate(me.is_admin ? "/settings" : "/", { replace: true });
      } catch {
        // A temporary connection failure does not invalidate the token.
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return <AuthForm />;
}
