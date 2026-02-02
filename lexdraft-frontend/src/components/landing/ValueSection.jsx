import React, { useMemo } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

// ✅ Caminho RELATIVO (sem alias @)
import HERO_IMG from "../../assets/landing/px2.png";

const ease = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

const fadeLeft = {
  hidden: { opacity: 0, x: -18 },
  show: { opacity: 1, x: 0, transition: { duration: 0.7, ease } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

function Float({ children, delay = 0, duration = 7, y = 12 }) {
  return (
    <motion.div
      initial={{ y: 0 }}
      animate={{ y: [0, -y, 0] }}
      transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
    >
      {children}
    </motion.div>
  );
}

function PulseDot({ tone = "success" }) {
  const base = tone === "success" ? "bg-emerald-500" : "bg-amber-400";
  return (
    <span className="relative inline-flex h-2.5 w-2.5">
      <span className={`absolute inset-0 rounded-full ${base} opacity-35 animate-ping`} />
      <span className={`relative h-2.5 w-2.5 rounded-full ${base}`} />
    </span>
  );
}

function Pill({ children }) {
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs
      border-amber-400/30 bg-amber-400/10 text-amber-700
      dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
      {children}
    </span>
  );
}

function ValueCard({ icon: Icon, title, desc }) {
  return (
    <motion.div
      variants={fadeUp}
      className="group relative overflow-hidden rounded-2xl border p-5 transition
        border-slate-200 bg-white shadow-[0_18px_40px_rgba(2,6,23,0.08)]
        hover:shadow-[0_24px_55px_rgba(2,6,23,0.10)]
        dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_30px_rgba(0,0,0,0.25)]
        dark:hover:border-white/20 dark:hover:bg-white/[0.06]"
    >
      <div
        className="pointer-events-none absolute -right-14 -top-14 h-28 w-28 rounded-full blur-2xl opacity-0 transition group-hover:opacity-100
        bg-amber-200/40 dark:bg-amber-200/15"
      />

      <div className="flex items-start gap-3">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl border
          border-slate-200 bg-slate-50
          dark:border-white/10 dark:bg-white/5"
        >
          <Icon className="h-5 w-5 text-amber-400" />
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-white/70">
            {desc}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function ToastCard({ tone = "success", title, desc, icon: Icon }) {
  const lightTone =
    tone === "success"
      ? "border-emerald-200 bg-emerald-50"
      : "border-amber-200 bg-amber-50";

  const darkTone =
    tone === "success"
      ? "dark:border-emerald-400/25 dark:bg-emerald-400/10"
      : "dark:border-amber-400/25 dark:bg-amber-400/10";

  return (
    <div
      className={[
        "flex items-start gap-3 rounded-2xl border px-4 py-3 backdrop-blur-md",
        "shadow-[0_25px_70px_rgba(2,6,23,0.10)] dark:shadow-[0_18px_60px_rgba(0,0,0,0.35)]",
        lightTone,
        darkTone,
      ].join(" ")}
    >
      <div className="mt-1">
        <PulseDot tone={tone} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-900 dark:text-white">{title}</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-white/70">
          {desc}
        </p>
      </div>

      {Icon ? (
        <div
          className="ml-2 flex h-8 w-8 items-center justify-center rounded-xl border
          border-slate-200 bg-white
          dark:border-white/10 dark:bg-white/5"
        >
          <Icon className="h-4 w-4 text-slate-700 dark:text-white/80" />
        </div>
      ) : null}
    </div>
  );
}

export default function ValueSection() {
  const items = useMemo(
    () => [
      // ✅ preencha do jeito que você já usa (mantive vazio como estava no seu snippet)
      // Ex:
      // { icon: ShieldCheck, title: "Validade e rastreabilidade", desc: "..." },
    ],
    []
  );

  return (
    <section className="relative overflow-hidden bg-white dark:bg-transparent py-20">
      {/* ✅ BG TOTAL (glows + grid) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* ✅ GRID QUADRICULADO */}
        <div
          className="absolute inset-0 z-0 opacity-[0.12] dark:opacity-[0.09]"
          style={{
            backgroundImage:
              "linear-gradient(to_right, rgba(15,23,42,0.10) 1px, transparent 1px), linear-gradient(to_bottom, rgba(15,23,42,0.10) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <div
          className="absolute inset-0 z-0 hidden dark:block opacity-[0.085]"
          style={{
            backgroundImage:
              "linear-gradient(to_right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to_bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />

        {/* ✅ GLOWS (z-10) — tudo âmbar */}
        {/* white */}
        <div className="absolute -top-40 left-1/2 z-10 h-[580px] w-[580px] -translate-x-1/2 rounded-full bg-amber-400/14 blur-3xl dark:hidden" />
        <div className="absolute -top-24 left-12 z-10 h-[420px] w-[420px] rounded-full bg-amber-200/25 blur-3xl dark:hidden" />
        <div className="absolute -bottom-48 right-0 z-10 h-[520px] w-[520px] rounded-full bg-amber-300/15 blur-3xl dark:hidden" />

        {/* dark */}
        <div className="hidden dark:block absolute left-1/2 top-10 z-10 h-72 w-[46rem] -translate-x-1/2 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="hidden dark:block absolute -left-24 top-28 z-10 h-56 w-56 rounded-full bg-amber-400/8 blur-3xl" />
        <div className="hidden dark:block absolute -right-28 top-44 z-10 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

        {/* leve “wash” no white */}
        <div className="absolute inset-0 z-10 bg-gradient-to-b from-white/0 via-white/0 to-white/20 dark:hidden" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          {/* ========================= */}
          {/* LEFT: IMAGEM (LIVRE/PREMIUM) */}
          {/* ========================= */}
          <motion.div
            variants={fadeLeft}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.35 }}
            className="relative lg:order-1"
          >
            {/* ✅ Anchor “invisível” só pra posicionar e dar profundidade */}
            <div className="relative h-[620px] sm:h-[660px]">
              {/* ✅ Glow suave atrás da pessoa (sem cara de card) */}
              <div className="pointer-events-none absolute left-1/2 top-[22%] -z-10 h-[380px] w-[380px] -translate-x-1/2 rounded-full bg-amber-300/20 blur-3xl dark:bg-amber-400/10" />

              {/* ✅ “Blob” muito sutil por trás (editorial) */}
              <div className="pointer-events-none absolute left-[10%] top-[14%] h-[520px] w-[520px] rounded-[48px] bg-gradient-to-br from-amber-200/30 via-white/0 to-amber-300/10 blur-2xl dark:from-amber-400/8 dark:to-amber-400/0" />

              {/* ✅ IMAGEM LIVRE (sem borda/card) */}
              <motion.div
                className="relative mx-auto w-full max-w-[520px] lg:max-w-none"
                initial={{ opacity: 0, y: 14, scale: 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.75, ease }}
              >
                {/* ✅ Layer: imagem */}
                <img
                  src={HERO_IMG}
                  alt="Profissional usando o app"
                  loading="lazy"
                  className={[
                    "w-full h-[620px] object-cover object-[90%_22%]",
                    // recorte editorial: sem “card”, com borda orgânica sutil
                    "rounded-[34px]",
                    // sombra premium, sem borda dura
                    "shadow-[0_30px_90px_rgba(2,6,23,0.14)] dark:shadow-[0_22px_80px_rgba(0,0,0,0.45)]",
                  ].join(" ")}
                  style={{
                    // ✅ fade natural na base (efeito “fora do quadrado”)
                    WebkitMaskImage:
                      "linear-gradient(to bottom, rgba(0,0,0,1) 74%, rgba(0,0,0,0.92) 82%, rgba(0,0,0,0.0) 100%)",
                    maskImage:
                      "linear-gradient(to bottom, rgba(0,0,0,1) 74%, rgba(0,0,0,0.92) 82%, rgba(0,0,0,0.0) 100%)",
                  }}
                />

                {/* ✅ highlight de recorte (bem sutil, premium) */}
                <div className="pointer-events-none absolute inset-0 rounded-[34px] ring-1 ring-amber-200/30 dark:ring-white/10" />

                {/* ✅ etiqueta inferior (não é card, é “caption” leve) */}
                <div
                  className="absolute -bottom-4 left-1/2 w-[92%] -translate-x-1/2 rounded-2xl border px-4 py-3 backdrop-blur-md
                  border-slate-200 bg-white/80 shadow-[0_18px_50px_rgba(2,6,23,0.10)]
                  dark:border-white/10 dark:bg-black/35 dark:shadow-[0_18px_60px_rgba(0,0,0,0.40)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Assinatura em 2 etapas
                      </p>
                      <p className="text-xs text-slate-600 dark:text-white/70">
                        Link + validação • histórico do processo
                      </p>
                    </div>

                    <span
                      className="shrink-0 rounded-full border px-3 py-1 text-xs font-semibold
                      border-amber-300 bg-amber-100 text-amber-800
                      dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200"
                    >
                      Premium
                    </span>
                  </div>
                </div>

                {/* ✅ brilho passando (bem leve) */}
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute -left-1/2 top-0 h-full w-1/2 rotate-12
                    bg-gradient-to-r from-transparent via-slate-900/8 to-transparent blur-xl
                    dark:via-white/10"
                  initial={{ x: "-60%", opacity: 0 }}
                  whileInView={{ x: "220%", opacity: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 1.2, ease }}
                />
              </motion.div>

              {/* ✅ doodle (continua, mas respeita o “livre”) */}
              <svg
                className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 opacity-60 dark:opacity-70"
                viewBox="0 0 200 200"
                fill="none"
              >
                <path
                  d="M22 110 C55 70, 92 160, 130 120 C160 92, 150 60, 180 40"
                  stroke="rgba(245,158,11,0.65)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M30 150 C70 120, 100 200, 160 140"
                  stroke="rgba(15,23,42,0.22)"
                  className="dark:[stroke:rgba(255,255,255,0.25)]"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>

              {/* ✅ Toasts flutuantes (ancorados no “livre”) */}
              <div className="absolute inset-0">
                <Float delay={0.12} duration={7.2} y={10}>
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.6, ease }}
                    className="absolute left-[-10px] top-[22%]"
                  >
                    <ToastCard
                      tone="success"
                      title="Seu contrato acabou de ser assinado"
                      desc="João confirmou por e-mail • agora"
                      icon={CheckCircle2}
                    />
                  </motion.div>
                </Float>

                <Float delay={0.35} duration={8} y={12}>
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.6, ease, delay: 0.05 }}
                    className="absolute right-[-8px] top-[16%]"
                  >
                    <ToastCard
                      tone="warm"
                      title="Validação concluída"
                      desc="Token verificado • WhatsApp/E-mail"
                      icon={ShieldCheck}
                    />
                  </motion.div>
                </Float>

                <Float delay={0.2} duration={8.4} y={14}>
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.6, ease, delay: 0.1 }}
                    className="absolute right-[12%] bottom-[18%]"
                  >
                    <ToastCard
                      tone="warm"
                      title="IA organizou seu modelo"
                      desc="Campos detectados • pronto para editar"
                      icon={Sparkles}
                    />
                  </motion.div>
                </Float>
              </div>
            </div>
          </motion.div>

          {/* RIGHT: SEU BLOCO (mantido) */}
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.35 }}
            className="lg:order-2"
          >
            <motion.div variants={fadeUp} className="mb-3">
              <Pill>Geração de valor</Pill>
            </motion.div>

            <motion.h2
              variants={fadeUp}
              className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white md:text-4xl"
            >
              Uma experiência que transmite confiança e fecha mais rápido
            </motion.h2>

            <motion.p
              variants={fadeUp}
              className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-white/70"
            >
              Além de assinar: você entrega percepção de qualidade, reduz atrito,
              melhora a jornada do cliente e mantém tudo rastreável.
            </motion.p>

            {/* ✅ KPI CHIPS */}
            <motion.div variants={fadeUp} className="mt-6 flex flex-wrap gap-2">
              {[
                { label: "Menos retrabalho", value: "−35%" },
                { label: "Fechamento mais rápido", value: "2×" },
                { label: "Evidências e logs", value: "100%" },
              ].map((k) => (
                <div
                  key={k.label}
                  className="group inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs
                    border-slate-200 bg-white shadow-[0_10px_25px_rgba(2,6,23,0.06)]
                    dark:border-white/10 dark:bg-white/5 dark:shadow-[0_10px_25px_rgba(0,0,0,0.25)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.65)]" />
                  <span className="font-semibold text-slate-900 dark:text-white">{k.value}</span>
                  <span className="text-slate-600 dark:text-white/70">{k.label}</span>
                  <span className="pointer-events-none ml-1 h-5 w-5 rounded-full bg-amber-400/10 opacity-0 blur-md transition group-hover:opacity-100" />
                </div>
              ))}
            </motion.div>

            {/* ✅ TRILHA DE VALOR */}
            <motion.div
              variants={fadeUp}
              className="mt-6 rounded-2xl border p-4
                border-slate-200 bg-white/70 backdrop-blur
                shadow-[0_18px_40px_rgba(2,6,23,0.08)]
                dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_18px_40px_rgba(0,0,0,0.25)]"
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Trilha de valor
                </div>
                <span className="text-xs text-slate-500 dark:text-white/60">
                  Reduza o tempo na hora de assinar documento
                </span>
              </div>

              <div className="mt-4 grid gap-3">
                {[
                  {
                    t: "Autoridade e imagem profissional",
                    d: "Apresente contratos bem estruturados, visual moderno e envio profissional que reforçam sua credibilidade.",
                  },
                  {
                    t: "Segurança jurídica comprovada",
                    d: "Contratos com validade legal, assinatura eletrônica e histórico auditável que protegem você de prejuízos e disputas futuras.",
                  },
                  {
                    t: "Feche negócios mais rápido",
                    d: "Um fluxo rápido e ágil que reduz desistências e acelera o fechamento.",
                  },
                ].map((s, idx) => (
                  <div key={s.t} className="flex items-start gap-3">
                    <div className="mt-0.5 flex flex-col items-center">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      {idx !== 2 ? (
                        <span className="mt-2 h-8 w-px bg-amber-200 dark:bg-amber-400/25" />
                      ) : null}
                    </div>

                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {s.t}
                      </div>
                      <div className="text-sm text-slate-600 dark:text-white/70">{s.d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* ✅ CARDS OUSADOS (shine + underline) */}
            <motion.div variants={stagger} className="mt-6 grid gap-4 sm:grid-cols-2">
              {items.slice(0, 4).map((it) => (
                <motion.div
                  key={it.title}
                  variants={fadeUp}
                  className="group relative overflow-hidden rounded-2xl border p-5 transition
                    border-slate-200 bg-white
                    shadow-[0_18px_45px_rgba(2,6,23,0.08)]
                    hover:-translate-y-0.5 hover:shadow-[0_28px_70px_rgba(2,6,23,0.12)]
                    dark:border-white/10 dark:bg-white/[0.04]
                    dark:hover:bg-white/[0.06]"
                >
                  <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-amber-300/40 blur-3xl opacity-60 dark:bg-amber-400/15" />

                  <motion.div
                    aria-hidden
                    className="pointer-events-none absolute -left-1/2 top-0 h-full w-1/2 rotate-12 bg-gradient-to-r from-transparent via-white/35 to-transparent opacity-0 blur-xl dark:via-white/10"
                    initial={{ x: "-60%" }}
                    whileHover={{ x: "220%", opacity: 1 }}
                    transition={{ duration: 0.9, ease }}
                  />

                  <div className="flex items-start gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl border
                        border-slate-200 bg-slate-50
                        dark:border-white/10 dark:bg-white/5"
                    >
                      <it.icon className="h-5 w-5 text-amber-400" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {it.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-white/70">
                        {it.desc}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 h-px w-0 bg-amber-400/70 transition-all duration-300 group-hover:w-full" />
                </motion.div>
              ))}
            </motion.div>

            <motion.div variants={fadeUp} className="mt-6 flex flex-col gap-2 sm:flex-row">
              <a
                href="#pricing"
                className="inline-flex items-center justify-center rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:brightness-110"
              >
                Ver planos
              </a>

              <a
                href="#templates"
                className="inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition
                  border border-slate-200 bg-white text-slate-800 hover:bg-slate-50
                  dark:border-white/15 dark:bg-white/5 dark:text-white/90 dark:hover:bg-white/10"
              >
                Ver modelos
              </a>
            </motion.div>
          </motion.div>
        </div>

        {/* bottom (mantém os 2 últimos itens) */}
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
          className="mt-10 grid gap-4 md:grid-cols-2"
        >
          {items.slice(4).map((it) => (
            <ValueCard key={it.title} {...it} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
