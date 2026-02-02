import { useEffect, useMemo, useState } from "react";
import { FileText, Search, Filter, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api"; // ✅ axios instance com JWT

// ✅ Normaliza qualquer status vindo do backend (EN ou PT)
function normalizeStatus(raw) {
  const s = String(raw || "").trim().toUpperCase();

  // inglês -> pt
  if (s === "SIGNED") return "ASSINADO";
  if (s === "PENDING") return "PENDENTE";
  if (s === "SENT") return "ENVIADO";
  if (s === "DRAFT") return "RASCUNHO";

  // já em pt ou outro
  return s || "RASCUNHO";
}

export default function ContractList() {
  const navigate = useNavigate();

  const [contracts, setContracts] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Todos");

  useEffect(() => {
    fetchContracts();
  }, []);

  const fetchContracts = async () => {
    try {
      const res = await api.get(`/contracts/started`);
      setContracts(res.data || []);
    } catch (err) {
      console.error("Erro ao carregar contratos:", err);
      setContracts([]);
    }
  };

  // ✅ Opções do filtro (em PT e usando status normalizado)
  const statuses = ["Todos", "PENDENTE", "ASSINADO"];

  // ✅ UI do badge (PT)
  const STATUS_UI = {
    RASCUNHO: {
      label: "Rascunho",
      badge: "bg-slate-200 text-slate-700",
      dot: "bg-slate-500",
    },
    ENVIADO: {
      label: "Enviado",
      badge: "bg-blue-200 text-blue-700",
      dot: "bg-blue-600",
    },
    PENDENTE: {
      label: "Pendente",
      badge: "bg-amber-200 text-amber-700",
      dot: "bg-amber-500", // 🟠
    },
    ASSINADO: {
      label: "Assinado",
      badge: "bg-green-200 text-green-700",
      dot: "bg-green-500", // 🟢
    },
  };

  function StatusBadge({ status }) {
    const norm = normalizeStatus(status);
    const s = STATUS_UI[norm] || {
      label: norm || "Status",
      badge: "bg-slate-200 text-slate-700",
      dot: "bg-slate-500",
    };

    return (
      <span
        className={`inline-flex items-center gap-2 px-4 py-1 rounded-full text-xs font-bold uppercase ${s.badge}`}
      >
        <span className={`w-2 h-2 rounded-full ${s.dot}`} />
        {s.label}
      </span>
    );
  }

  // ✅ lista filtrada usando status normalizado
  const filtered = useMemo(() => {
    return (contracts || []).filter((c) => {
      const title = (c.title || "").toLowerCase();
      const matchesSearch = title.includes(search.toLowerCase());

      const normStatus = normalizeStatus(c.status);
      const matchesStatus =
        filterStatus === "Todos" || normStatus === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [contracts, search, filterStatus]);

  return (
    <div className="max-w-7xl mx-auto animate-fade-in">
      {/* Título */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Contratos Iniciados
          </h1>
          <p className="text-slate-500">
            Acompanhe contratos, assinantes e status em tempo real.
          </p>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex gap-3 mb-8">
        {/* Busca */}
        <div className="relative">
          <Search size={18} className="absolute left-3 top-3 text-slate-400" />
          <input
            className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm 
            focus:ring-2 focus:ring-amber-500 outline-none w-64"
            placeholder="Buscar contrato..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filtro Status */}
        <div className="relative">
          <Filter size={18} className="absolute left-3 top-3 text-slate-400" />
          <select
            className="pl-10 pr-8 py-2 border border-slate-300 rounded-lg text-sm 
            focus:ring-2 focus:ring-amber-500 outline-none cursor-pointer bg-white"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s === "Todos" ? "Todos" : STATUS_UI[s]?.label || s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* LISTA */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <p className="text-slate-500 text-center py-10">
            Nenhum contrato encontrado.
          </p>
        )}

        {filtered.map((c) => (
          <div
            key={c.id}
            className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex justify-between items-center hover:border-amber-400 transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                <FileText size={26} className="text-slate-500" />
              </div>

              <div>
                <h3 className="font-bold text-lg text-slate-800">{c.title}</h3>

                <p className="text-sm text-slate-500">
                  {c.createdAt
                    ? new Date(c.createdAt).toLocaleDateString("pt-BR")
                    : "-"}
                </p>

                <p className="text-sm text-slate-600 mt-1">
                  {c.total_assinantes ?? 0} assinante(s)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* ✅ Agora fica verde/laranja e em PT */}
              <StatusBadge status={c.status} />

              <button
                onClick={() => navigate(`/contrato/${c.id}`)}
                className="flex items-center gap-1 text-blue-600 hover:underline font-bold"
              >
                Ver <ChevronRight size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
