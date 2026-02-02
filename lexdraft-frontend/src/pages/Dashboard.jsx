import { FileText, Clock, CheckCircle, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useMemo } from "react";

import { api } from "../services/api"; // ajuste o caminho se necessário

export default function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    active: 0,
    awaiting: 0,
    finalized: 0,
  });

  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState(false);

  // =========================
  // ✅ Nome + Saudação dinâmica
  // =========================
  function getFirstNameFromStorage() {
    // tenta vários padrões comuns
    const userRaw = localStorage.getItem("user");
    const nameRaw = localStorage.getItem("name");
    const fullName =
      (userRaw ? safeJsonParse(userRaw)?.name : null) ||
      nameRaw ||
      (userRaw ? safeJsonParse(userRaw)?.fullName : null) ||
      (userRaw ? safeJsonParse(userRaw)?.nome : null) ||
      "Admin";

    const first = String(fullName).trim().split(/\s+/)[0] || "Admin";
    return first;
  }

  function safeJsonParse(value) {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Bom dia";
    if (hour >= 12 && hour < 18) return "Boa tarde";
    return "Boa noite";
  }

    const firstName = useMemo(() => getFirstNameFromStorage(), []);
 const greeting = getGreeting();



  useEffect(() => {
    async function loadStats() {
      try {
        setLoadingStats(true);
        setStatsError(false);

        // baseURL = http://localhost:3001
        // então aqui é /contracts/stats
        const res = await api.get("/contracts/stats");

        setStats({
          active: Number(res.data?.active ?? 0),
          awaiting: Number(res.data?.awaiting ?? 0),
          finalized: Number(res.data?.finalized ?? 0),
        });
      } catch (err) {
        console.error("❌ Erro ao carregar stats do dashboard:", err);
        setStatsError(true);

        // mantém 0, mas você vai ver um aviso visual
        setStats({ active: 0, awaiting: 0, finalized: 0 });
      } finally {
        setLoadingStats(false);
      }
    }

    loadStats();
  }, []);

  const renderNumber = (value) => {
    if (loadingStats) return "...";
    return value;
  };
 console.log("LS keys:", Object.keys(localStorage));
console.log("LS user:", localStorage.getItem("user"));
console.log("LS name:", localStorage.getItem("name"));
console.log("LS token:", localStorage.getItem("token"));


  return (
    <div className="max-w-7xl mx-auto animate-fade-in">
      {/* TÍTULO */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900">
  {greeting}, {firstName}!
</h1>

        <p className="text-slate-500">Aqui está o resumo dos seus contratos hoje.</p>

        {statsError && !loadingStats && (
          <div className="mt-3 text-sm text-red-600">
            Não foi possível carregar os números do dashboard (verifique a API /contracts/stats).
          </div>
        )}
      </div>

      {/* CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {/* Ativos */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
            <FileText />
          </div>
          <div>
            <p className="text-2xl font-bold">{renderNumber(stats.active)}</p>
            <p className="text-sm text-slate-500">Contratos Ativos</p>
          </div>
        </div>

        {/* Aguardando */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
            <Clock />
          </div>
          <div>
            <p className="text-2xl font-bold">{renderNumber(stats.awaiting)}</p>
            <p className="text-sm text-slate-500">Aguardando Assinatura</p>
          </div>
        </div>

        {/* Finalizados */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center">
            <CheckCircle />
          </div>
          <div>
            <p className="text-2xl font-bold">{renderNumber(stats.finalized)}</p>
            <p className="text-sm text-slate-500">Finalizados</p>
          </div>
        </div>
      </div>

      {/* CALL TO ACTION */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-10 text-white flex justify-between items-center shadow-2xl relative overflow-hidden">
        {/* Marca d'água */}
        <div className="absolute top-0 right-0 opacity-10">
          <FileText size={200} />
        </div>

        {/* Texto */}
        <div className="relative z-10">
          <h2 className="text-2xl font-bold mb-2">Criar Novo Contrato</h2>
          <p className="text-slate-400 max-w-md mb-6">
            Utilize nossos modelos inteligentes com validação jurídica automática.
          </p>

          <button
            onClick={() => navigate("/modelos")}
            className="bg-amber-500 text-slate-900 px-8 py-4 rounded-xl font-bold hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2"
          >
            <Plus size={20} /> Explorar Modelos
          </button>
        </div>
      </div>
    </div>
  );
}
