import { Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "../services/api";
import FullScreenLoader from "../components/ui/FullScreenLoader";

export default function ConfirmedGate({ children }) {
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [confirmed, setConfirmed] = useState(null); // null = não autenticado/erro, false = não confirmado, true = ok

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    async function loadMe() {
      try {
        setLoading(true);

        const { data } = await api.get("/auth/me", {
          signal: controller.signal,
        });

        if (!mounted) return;

        const user = data?.user || data;
        setConfirmed(Boolean(user?.confirmed));
      } catch (e) {
        if (!mounted) return;

        // se abortou, não altera estado
        if (e?.name === "CanceledError" || e?.name === "AbortError") return;

        setConfirmed(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadMe();

    return () => {
      mounted = false;
      controller.abort();
    };
    // ✅ revalida quando a rota muda (ex: após pagamento / navegação)
  }, [location.pathname]);

  if (loading) {
    return <FullScreenLoader text="Verificando sua conta..." />;
  }

  if (confirmed === null) return <Navigate to="/login" replace />;
  if (confirmed === false) return <Navigate to="/choose-plan" replace state={{ from: location.pathname }} />;

  return children;
}
