// src/components/Topbar.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, FileText, Mail, PenLine, Eye, CheckCircle2, Menu } from "lucide-react";
import { api } from "../services/api";
import toast from "react-hot-toast";
import MobileMenu from "./MobileMenu";

const ME_ENDPOINT = "/auth/me";
const FEED_ENDPOINT = "/contracts/timeline-feed";

function timeAgo(dateString) {
  const d = new Date(dateString);
  const diff = Date.now() - d.getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `${min} min atrás`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h atrás`;
  const days = Math.floor(h / 24);
  return `${days}d atrás`;
}

function notifIcon(action) {
  const a = String(action || "").toUpperCase();
  if (a === "ASSINADO") return <PenLine size={16} className="text-emerald-600" />;
  if (a === "LINK_OPENED") return <Eye size={16} className="text-amber-600" />;
  if (a === "LINK_ENVIADO") return <Mail size={16} className="text-blue-600" />;
  if (a.includes("MODEL") || a.includes("TEMPLATE"))
    return <FileText size={16} className="text-fuchsia-600" />;
  return <CheckCircle2 size={16} className="text-slate-600" />;
}

function buildMessageFromEvent(ev) {
  const action = String(ev.action || "").toUpperCase();
  const who = ev.signerName || ev.nome || "Alguém";

  if (action === "ASSINADO") return `${who} assinou o documento.`;
  if (action === "LINK_OPENED") return `${who} visualizou o documento.`;
  if (action === "LINK_ENVIADO") return `Convite enviado para ${ev.signerEmail || "assinante"}.`;
  return ev.message || ev.details || "Atualização do documento.";
}

export default function Topbar() {
  const today = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  // ✅ menu mobile novo
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Notificações
  const [open, setOpen] = useState(false);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [feed, setFeed] = useState([]);
  const [user, setUser] = useState({ name: "Usuário", plan: "Plano" });

  const wrapRef = useRef(null);

  const unreadCount = useMemo(
    () => feed.filter((n) => n.read === false).length,
    [feed]
  );

  // trava scroll quando menu abre
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [mobileMenuOpen]);

  // ESC fecha menu + notifs
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function fetchMe() {
    try {
      const cached =
        localStorage.getItem("user") ||
        localStorage.getItem("me") ||
        localStorage.getItem("auth_user");

      if (cached) {
        const obj = JSON.parse(cached);
        const name = obj?.name || obj?.nome || obj?.user?.name || obj?.user?.nome;
        const plan = obj?.plan || obj?.plano || obj?.user?.plan || obj?.user?.plano;

        if (name || plan) {
          setUser({ name: name || "Usuário", plan: plan || "Plano" });
          return;
        }
      }
    } catch (e) {}

    try {
      const { data } = await api.get(ME_ENDPOINT);
      const name = data?.name || data?.nome || data?.user?.name || data?.user?.nome;
      const plan = data?.plan || data?.plano || data?.user?.plan || data?.user?.plano;
      setUser({ name: name || "Usuário", plan: plan || "Plano" });
    } catch (e) {}
  }

  async function fetchFeed() {
    try {
      setLoadingFeed(true);
      const { data } = await api.get(FEED_ENDPOINT);
      const events = Array.isArray(data) ? data : data?.events || [];

      const normalized = events.map((ev) => ({
        id: ev.id || `${ev.contractId}-${ev.signerId}-${ev.created_at}`,
        action: ev.action,
        createdAt: ev.created_at || ev.createdAt,
        contractId: ev.contractId || ev.contract_id,
        contractTitle: ev.contractTitle || ev.title || ev.contract_title,
        signerName: ev.signerName || ev.signer_nome || ev.nome,
        signerEmail: ev.signerEmail || ev.email,
        read: ev.read,
        message: buildMessageFromEvent(ev),
      }));

      setFeed(normalized);
    } catch (e) {
      setFeed([]);
    } finally {
      setLoadingFeed(false);
    }
  }

  async function markAllAsRead() {
    try {
      await api.post(`${FEED_ENDPOINT}/read`, { all: true });
      setFeed((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (e) {}
  }

  useEffect(() => {
    fetchMe();
    fetchFeed();
    const t = setInterval(fetchFeed, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    function onDocClick(e) {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const initial = (user?.name?.[0] || "U").toUpperCase();

  return (
    <>
      <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 sticky top-0 z-40">
        <div className="flex items-center gap-3 text-slate-400 text-sm min-w-0">
          {/* ✅ MENU MOBILE com fundo azul suave */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="
              md:hidden
              p-2 rounded-xl
              bg-blue-50 text-blue-700
              hover:bg-blue-100
              ring-1 ring-blue-100
              transition
            "
            aria-label="Abrir menu"
          >
            <Menu size={20} />
          </button>

          <span className="capitalize hidden sm:inline truncate">{today}</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* NOTIFS */}
          <div className="relative" ref={wrapRef}>
            <button
              onClick={() => setOpen((v) => !v)}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-full relative"
              title="Notificações"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white" />
              )}
            </button>

            {open && (
              <div className="absolute right-0 mt-3 w-[92vw] max-w-[420px] rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden">
                <div className="px-4 py-3 border-b flex items-center justify-between">
                  <div className="font-semibold text-slate-800">Atualizações</div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={fetchFeed}
                      className="text-xs px-2 py-1 rounded-lg border border-slate-200 hover:bg-slate-50"
                    >
                      {loadingFeed ? "Carregando..." : "Atualizar"}
                    </button>
                    <button
                      onClick={markAllAsRead}
                      className="text-xs px-2 py-1 rounded-lg bg-slate-900 text-white hover:bg-slate-800"
                    >
                      Marcar lidas
                    </button>
                  </div>
                </div>

                <div className="max-h-[360px] overflow-auto">
                  {feed.length === 0 ? (
                    <div className="p-6 text-sm text-slate-500">
                      Nenhuma atualização por enquanto.
                    </div>
                  ) : (
                    <div className="p-3 space-y-2">
                      {feed.map((n) => (
                        <div
                          key={n.id}
                          className={[
                            "flex gap-3 p-3 rounded-xl border",
                            n.read === false
                              ? "border-orange-200 bg-orange-50/40"
                              : "border-slate-200 bg-white",
                          ].join(" ")}
                        >
                          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                            {notifIcon(n.action)}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-3">
                              <div className="text-sm font-semibold text-slate-800 truncate">
                                {n.contractTitle || "Documento"}
                              </div>
                              <div className="text-xs text-slate-400 whitespace-nowrap">
                                {n.createdAt ? timeAgo(n.createdAt) : ""}
                              </div>
                            </div>

                            <div className="text-sm text-slate-600 leading-snug">
                              {n.message}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="px-4 py-3 border-t text-xs text-slate-500">
                  Atualizações baseadas na timeline (envio / visualização / assinatura).
                </div>
              </div>
            )}
          </div>

          {/* AVATAR */}
          <div className="flex items-center gap-3 pl-3 sm:pl-4 border-l">
            <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold">
              {initial}
            </div>
            <div className="text-sm hidden sm:block">
              <p className="font-bold text-slate-800 leading-none">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.plan}</p>
            </div>
          </div>
        </div>
      </header>

      {/* ✅ MENU MOBILE NOVO (único) */}
      <MobileMenu open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
}
