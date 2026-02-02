import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, FileText, Star } from "lucide-react";
import { Link } from "react-router-dom";

const TEMPLATES = [
  { title: "Prestação de Serviços", desc: "Padrão profissional • editável", featured: true, category: "Serviços" },
  { title: "Confidencialidade (NDA)", desc: "Proteção de informações", featured: false, category: "Confidencialidade" },
  { title: "Locação Residencial", desc: "Cláusulas essenciais", featured: false, category: "Locação" },
  { title: "Compra e Venda (Bem Móvel)", desc: "Transferência com segurança", featured: false, category: "Compra e Venda" },
  { title: "Autorização de Imagem", desc: "Escopo e prazo definidos", featured: false, category: "Imagem" },
  { title: "Serviço Mensal (SLA)", desc: "Recorrência e níveis de serviço", featured: false, category: "Serviços" },
];

function Dot({ active }) {
  return (
    <span
      className={[
        "h-1.5 rounded-full transition-all",
        active ? "w-6 bg-amber-400/90" : "w-1.5 bg-slate-300/70 dark:bg-white/20",
      ].join(" ")}
    />
  );
}

function TemplateCard({ t }) {
  return (
    <div
      className={[
        "group relative w-[280px] sm:w-[340px] shrink-0 snap-start",
        "rounded-2xl border p-5 backdrop-blur transition",
        "border-slate-200 bg-white/70 shadow-[0_14px_35px_rgba(2,6,23,0.06)]",
        "dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_18px_55px_rgba(0,0,0,0.28)]",
        "hover:border-amber-400/30 dark:hover:border-amber-400/25",
      ].join(" ")}
    >
      {/* micro glow (sutil) */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-36 w-36 rounded-full bg-amber-400/10 blur-2xl opacity-0 transition group-hover:opacity-100" />

      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/10 ring-1 ring-amber-400/15 text-amber-600 dark:text-amber-300">
          <FileText size={18} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h4 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                {t.title}
              </h4>
              <p className="mt-1 text-sm text-slate-600 dark:text-white/70">
                {t.desc}
              </p>
            </div>

            {t.featured ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/20 bg-amber-400/10 px-2 py-1 text-[11px] font-semibold text-amber-700 dark:text-amber-200">
                <Star size={12} className="text-amber-400" fill="currentColor" />
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TemplatesSection() {
  const [query, setQuery] = useState("");

  // autoplay control (sem “brigar” com o usuário)
  const pausedRef = useRef(false);
  const userInteractingRef = useRef(false);
  const resumeTimeoutRef = useRef(null);

  const trackRef = useRef(null);
  const [page, setPage] = useState(0);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = !q
      ? TEMPLATES
      : TEMPLATES.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.desc.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q)
        );

    // featured primeiro
    const feat = filtered.find((t) => t.featured);
    const rest = filtered.filter((t) => !t.featured);
    return feat ? [feat, ...rest] : filtered;
  }, [query]);

  // helpers: medir o "passo" (card + gap)
  function getStep() {
    const el = trackRef.current;
    if (!el) return { step: 0, maxIndex: 0 };
    const card = el.querySelector("[data-card]");
    const cardW = card ? card.getBoundingClientRect().width : 320;
    const gap = 16; // gap-4
    const step = cardW + gap;
    return { step, maxIndex: Math.max(0, items.length - 1) };
  }

  function scrollToIndex(i) {
    const el = trackRef.current;
    if (!el) return;

    const { step, maxIndex } = getStep();
    if (!step) return;

    const idx = Math.max(0, Math.min(i, maxIndex));
    el.scrollTo({ left: idx * step, behavior: "smooth" });
  }

  // index atual baseado no scroll
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const onScroll = () => {
      const { step, maxIndex } = getStep();
      if (!step) return;

      const idx = Math.round(el.scrollLeft / step);
      setPage(Math.max(0, Math.min(idx, maxIndex)));
    };

    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  // quando o usuário interage (mouse/touch/drag), pausa e depois retoma
  function markUserInteracting() {
    userInteractingRef.current = true;
    pausedRef.current = true;

    if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
    resumeTimeoutRef.current = setTimeout(() => {
      userInteractingRef.current = false;
      pausedRef.current = false;
    }, 1800);
  }

  // autoplay por “páginas” (snap-to-card)
  useEffect(() => {
    // não faz autoplay enquanto está filtrando muito (lista curta) — mas funciona igual
    if (!items.length) return;

    const interval = setInterval(() => {
      if (pausedRef.current) return;

      const next = page + 1;
      if (next >= items.length) {
        // volta pro início
        scrollToIndex(0);
        return;
      }
      scrollToIndex(next);
    }, 2600); // velocidade do slider (premium e suave)

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, items.length]);

  // cleanup timeout
  useEffect(() => {
    return () => {
      if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
    };
  }, []);

  return (
    <section id="modelos" className="relative overflow-hidden py-24">
      {/* BG premium (grid + glows) */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.08] dark:hidden"
          style={{
            backgroundImage:
              "linear-gradient(to_right, rgba(15,23,42,0.10) 1px, transparent 1px), linear-gradient(to_bottom, rgba(15,23,42,0.10) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <div
          className="absolute inset-0 hidden dark:block opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(to_right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to_bottom, rgba(255,255,255,0.18) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="absolute -bottom-48 right-0 h-[520px] w-[520px] rounded-full bg-amber-300/8 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4">
        {/* Header clean */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
             Modelos prontos, com base jurídica
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Escolha um modelo, personalize e gere em minutos.
            </p>
          </div>

          {/* Search minimal */}
          <div className="w-full md:w-[360px]">
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/75 px-4 py-3 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5">
              <Search size={18} className="text-slate-400" />
              <input
                className="w-full bg-transparent text-sm text-slate-700 placeholder:text-slate-400 outline-none dark:text-slate-200"
                placeholder="Buscar modelo…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => (pausedRef.current = true)}
                onBlur={() => {
                  // retoma após pequeno delay pra não “puxar” enquanto digitou
                  setTimeout(() => (pausedRef.current = false), 400);
                }}
              />
              <span className="rounded-full bg-amber-400/12 px-2 py-1 text-[11px] font-semibold text-amber-700 dark:text-amber-200">
                {items.length}
              </span>
            </div>
          </div>
        </div>

        {/* Slider */}
        <div className="mt-10 rounded-3xl border border-slate-200 bg-white/60 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04]">
          {/* top row minimal */}
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Biblioteca
            </p>

            <div className="flex items-center gap-2">
              {items.slice(0, 7).map((_, i) => (
                <Dot key={i} active={i === page} />
              ))}
              {items.length > 7 ? (
                <span className="text-xs text-slate-500 dark:text-white/60">
                  +{items.length - 7}
                </span>
              ) : null}
            </div>
          </div>

          <div className="relative mt-5">
            {/* fade edges */}
            <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-10 bg-gradient-to-r from-white/90 to-transparent dark:from-slate-950/60" />
            <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-10 bg-gradient-to-l from-white/90 to-transparent dark:from-slate-950/60" />

            <div
              ref={trackRef}
              className={[
                "flex gap-4 overflow-x-auto scroll-smooth",
                "snap-x snap-mandatory",
                "pb-2",
                "[scrollbar-width:none] [-ms-overflow-style:none]",
              ].join(" ")}
              style={{ WebkitOverflowScrolling: "touch" }}
              onMouseEnter={() => (pausedRef.current = true)}
              onMouseLeave={() => (pausedRef.current = false)}
              onPointerDown={markUserInteracting}
              onPointerUp={markUserInteracting}
              onTouchStart={markUserInteracting}
              onTouchEnd={markUserInteracting}
            >
              <style>{`
                #modelos .snap-x::-webkit-scrollbar { display: none; }
              `}</style>

              {items.map((t, idx) => (
                <div key={`${t.title}-${idx}`} data-card>
                  <TemplateCard t={t} />
                </div>
              ))}
            </div>
          </div>

          {/* CTA único (clean) */}
          <div className="mt-6 flex items-center justify-end">
            <Link
              to="/app"
              className="inline-flex items-center justify-center rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-900 hover:brightness-110 transition"
            >
              Ver modelos
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
