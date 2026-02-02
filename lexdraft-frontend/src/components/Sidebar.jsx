import { NavLink, useNavigate } from "react-router-dom";
import { Layout, FileText, Settings, LogOut } from "lucide-react";

export default function Sidebar() {
  const linkBase =
    "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all";

  const linkInactive =
    "text-slate-400 hover:bg-slate-800 hover:text-white";

  const linkActive =
    "bg-amber-500 text-slate-900 font-bold shadow-lg shadow-amber-500/20";

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  return (
    <aside
      className="
        hidden md:flex
        w-72 bg-slate-900 text-white flex-col
        fixed left-0 top-0 h-screen z-30
        shadow-2xl
      "
    >
      {/* LOGO */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/20">
            <span className="font-bold text-2xl text-slate-900">L</span>
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-lg leading-none truncate">Isign</h2>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider">
              Enterprise
            </span>
          </div>
        </div>
      </div>

      {/* LINKS */}
      <div className="p-4 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
        <div className="text-xs font-bold text-slate-500 uppercase px-4 py-2 mt-2">
          Menu Principal
        </div>

        <NavLink
          to="/app"
          className={({ isActive }) =>
            `${linkBase} ${isActive ? linkActive : linkInactive}`
          }
        >
          <Layout size={20} />
          Dashboard
        </NavLink>

        <NavLink
          to="/modelos"
          className={({ isActive }) =>
            `${linkBase} ${isActive ? linkActive : linkInactive}`
          }
        >
          <FileText size={20} />
          Meus Modelos
        </NavLink>

        <NavLink
          to="/contratos"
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
          className={({ isActive }) =>
            `${linkBase} ${isActive ? linkActive : linkInactive}`
          }
        >
          <Settings size={20} />
          Configurações
        </NavLink>
      </div>

      {/* SAIR */}
      <div className="p-4 border-t border-slate-800">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 text-red-400 hover:bg-slate-800 p-3 rounded-xl transition-all text-sm font-medium"
        >
          <LogOut size={18} /> Sair
        </button>
      </div>
    </aside>
  );
}
