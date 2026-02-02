import { NavLink, useNavigate } from "react-router-dom";
import { Layout, FileText, Settings, LogOut, X } from "lucide-react";

export default function MobileMenu({ open, onClose }) {
  const navigate = useNavigate();

  const linkBase =
    "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all";
  const linkInactive = "text-slate-300 hover:bg-slate-800 hover:text-white";
  const linkActive =
    "bg-amber-500 text-slate-900 font-bold shadow-lg shadow-amber-500/20";

  const go = (to) => {
    onClose?.();
    navigate(to);
  };

  const handleLogout = () => {
    localStorage.clear();
    onClose?.();
    navigate("/login", { replace: true });
  };

  // trava scroll quando abre
  // (deixo aqui pra ser independente do layout)
  if (typeof document !== "undefined") {
    document.body.style.overflow = open ? "hidden" : "";
  }

  return (
    <div
      className={[
        "md:hidden fixed inset-0 z-[9999] transition",
        open ? "pointer-events-auto" : "pointer-events-none",
      ].join(" ")}
      aria-hidden={!open}
    >
      {/* Overlay */}
      <button
        type="button"
        onClick={onClose}
        className={[
          "absolute inset-0 bg-black/40 transition-opacity",
          open ? "opacity-100" : "opacity-0",
        ].join(" ")}
        aria-label="Fechar menu"
      />

      {/* Painel */}
      <aside
        className={[
          "absolute left-0 top-0 h-full w-[82%] max-w-[340px] bg-slate-900 text-white shadow-2xl",
          "transition-transform duration-200 ease-out",
          open ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
              <span className="font-bold text-2xl text-slate-900">L</span>
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-lg leading-none truncate">Isigna</h2>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                Enterprise
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-200"
            aria-label="Fechar menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Links */}
        <div className="p-4 space-y-2">
          <div className="text-xs font-bold text-slate-500 uppercase px-4 py-2">
            Menu
          </div>

          <NavLink
            to="/app"
            onClick={onClose}
            className={({ isActive }) =>
              `${linkBase} ${isActive ? linkActive : linkInactive}`
            }
          >
            <Layout size={20} />
            Dashboard
          </NavLink>

          <NavLink
            to="/modelos"
            onClick={onClose}
            className={({ isActive }) =>
              `${linkBase} ${isActive ? linkActive : linkInactive}`
            }
          >
            <FileText size={20} />
            Meus Modelos
          </NavLink>

          <NavLink
            to="/contratos"
            onClick={onClose}
            className={({ isActive }) =>
              `${linkBase} ${isActive ? linkActive : linkInactive}`
            }
          >
            <FileText size={20} />
            Contratos Iniciados
          </NavLink>

          <div className="text-xs font-bold text-slate-500 uppercase px-4 py-2 mt-6">
            Gestão
          </div>

          <NavLink
            to="/configuracoes"
            onClick={onClose}
            className={({ isActive }) =>
              `${linkBase} ${isActive ? linkActive : linkInactive}`
            }
          >
            <Settings size={20} />
            Configurações
          </NavLink>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full mt-6 flex items-center gap-2 text-red-400 hover:bg-slate-800 px-4 py-3 rounded-xl transition-all text-sm font-medium"
          >
            <LogOut size={18} /> Sair
          </button>
        </div>
      </aside>
    </div>
  );
}
