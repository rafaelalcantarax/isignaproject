import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

export default function DefaultLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ✅ trava scroll quando drawer abre
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [sidebarOpen]);

  // ✅ fecha com ESC
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setSidebarOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* ✅ Sidebar DESKTOP (só md+) */}
      <Sidebar variant="desktop" />

      {/* ✅ CONTEÚDO */}
      <main className="flex-1 ml-0 md:ml-72 min-w-0">
        {/* ✅ Topbar chama o drawer */}
        <Topbar onOpenSidebar={() => setSidebarOpen(true)} />

        {/* ✅ Páginas */}
        <Outlet />
      </main>

      {/* ✅ DRAWER MOBILE (fica fora do <main> pra não bugar click) */}
      <div
        className={[
          "md:hidden fixed inset-0 z-[9999]",
          sidebarOpen ? "pointer-events-auto" : "pointer-events-none",
        ].join(" ")}
        aria-hidden={!sidebarOpen}
      >
        {/* overlay */}
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className={[
            "absolute inset-0 bg-black/40 transition-opacity",
            sidebarOpen ? "opacity-100" : "opacity-0",
          ].join(" ")}
          aria-label="Fechar menu"
        />

        {/* painel */}
        <div
          className={[
            "absolute left-0 top-0 h-full w-[82%] max-w-[340px]",
            "transition-transform duration-200 ease-out",
            sidebarOpen ? "translate-x-0" : "-translate-x-full",
          ].join(" ")}
          role="dialog"
          aria-modal="true"
        >
          <Sidebar
            variant="drawer"
            onClose={() => setSidebarOpen(false)}
            onNavigate={() => setSidebarOpen(false)}
          />
        </div>
      </div>
    </div>
  );
}
