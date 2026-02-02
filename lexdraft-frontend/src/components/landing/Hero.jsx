import { Link } from "react-router-dom";
import { landingContent } from "../../data/landing";
import { ShieldCheck, FileText, PenTool } from "lucide-react";
import { motion } from "framer-motion";

import heroPerson from "../../assets/landing/hero-person.png";

const ease = [0.22, 1, 0.36, 1];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
};

const fadeRight = {
  hidden: { opacity: 0, x: 16 },
  show: { opacity: 1, x: 0, transition: { duration: 0.7, ease } },
};

function Float({ children, delay = 0, duration = 10, y = 8 }) {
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

function PulseDot() {
  return (
    <span className="relative inline-flex h-2.5 w-2.5">
      <motion.span
        className="absolute inset-0 rounded-full bg-amber-400/40"
        animate={{ scale: [1, 1.7, 1], opacity: [0.55, 0.0, 0.55] }}
        transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
      />
      <span className="relative h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.35)]" />
    </span>
  );
}

function ToastMini({ title, desc }) {
  return (
    <div
      className={[
        "flex items-start gap-3 rounded-2xl border px-4 py-3 backdrop-blur-md",
        "border-emerald-200 bg-emerald-50 shadow-[0_18px_45px_rgba(2,6,23,0.08)]",
        "dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:shadow-[0_18px_60px_rgba(0,0,0,0.28)]",
      ].join(" ")}
    >
      <span className="relative mt-1 inline-flex h-2.5 w-2.5">
        <span className="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping" />
        <span className="relative h-2.5 w-2.5 rounded-full bg-emerald-500" />
      </span>

      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-900 dark:text-white">{title}</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-white/70">
          {desc}
        </p>
      </div>
    </div>
  );
}

export default function Hero() {
  const { hero } = landingContent;

  return (
    <section className="relative overflow-hidden bg-white dark:bg-transparent">
      {/* BG: grid + glows (clean) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* grid white */}
        <div
          className="absolute inset-0 z-0 opacity-[0.08] dark:hidden"
          style={{
            backgroundImage:
              "linear-gradient(to_right, rgba(15,23,42,0.10) 1px, transparent 1px), linear-gradient(to_bottom, rgba(15,23,42,0.10) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        {/* grid dark */}
        <div
          className="absolute inset-0 z-0 hidden dark:block opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(to_right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to_bottom, rgba(255,255,255,0.18) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />

        {/* glows (só âmbar, bem sutil) */}
        <div className="absolute -top-44 left-1/2 z-10 h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-amber-400/12 blur-3xl dark:hidden" />
        <div className="absolute -bottom-52 right-0 z-10 h-[520px] w-[520px] rounded-full bg-amber-300/10 blur-3xl dark:hidden" />

        <div className="hidden dark:block absolute -top-44 left-1/2 z-10 h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="hidden dark:block absolute -bottom-52 right-0 z-10 h-[520px] w-[520px] rounded-full bg-amber-400/10 blur-3xl" />

        <div className="absolute inset-0 z-10 bg-gradient-to-b from-white/0 via-white/0 to-white/20 dark:hidden" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-16 md:py-20">
        <div className="grid gap-10 md:grid-cols-2 md:items-center">
          {/* LEFT (clean) */}
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.35 }}
          >
            {/* badge */}
            <motion.div
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs"
            >
              <PulseDot />
              <span className="text-amber-700 dark:text-amber-200 font-medium">
                {hero.badge}
              </span>
            </motion.div>

            {/* headline */}
            <motion.h1
              variants={fadeUp}
              className="mt-4 text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 dark:text-white"
            >
              {hero.title}
            </motion.h1>

            {/* subtitle (mais curto e limpo) */}
            <motion.p
              variants={fadeUp}
              className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300"
            >
              {hero.subtitle}
            </motion.p>

            {/* micro “proof” clean */}
            <motion.div
              variants={fadeUp}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600
                         dark:border-white/10 dark:bg-white/5 dark:text-white/70"
            >
              <ShieldCheck size={14} className="text-amber-400" />
              Validação em 2 etapas + histórico do processo
            </motion.div>

            {/* CTAs */}
            <motion.div variants={fadeUp} className="mt-7 flex flex-col sm:flex-row gap-3">
              <Link
                to={hero.primaryCta.to}
                className="inline-flex justify-center items-center px-5 py-3 rounded-xl bg-amber-400 text-slate-900 font-semibold transition hover:brightness-110"
              >
                {hero.primaryCta.label}
              </Link>

              <a
                href={hero.secondaryCta.href}
                className="inline-flex justify-center items-center px-5 py-3 rounded-xl border
                  border-slate-200 bg-white text-slate-800 hover:bg-slate-50 transition
                  dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
              >
                {hero.secondaryCta.label}
              </a>
            </motion.div>
          </motion.div>

          {/* RIGHT (clean + micro animações) */}
          <motion.div
            variants={fadeRight}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.35 }}
            className="md:pl-6"
          >
            <div className="relative">
              {/* imagem */}
              <div
                className="relative rounded-3xl overflow-hidden border border-slate-200 bg-white
                           shadow-[0_18px_60px_rgba(2,6,23,0.10)]
                           dark:border-white/10 dark:bg-white/5 dark:shadow-[0_18px_60px_rgba(0,0,0,0.38)]"
              >
                {/* overlay bem leve */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/40 via-transparent to-amber-200/25 dark:from-black/30 dark:to-amber-400/10" />

                {/* shine MUITO sutil e lento */}
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute -left-1/2 top-0 h-full w-1/2 rotate-12
                             bg-gradient-to-r from-transparent via-white/18 to-transparent blur-xl"
                  initial={{ x: "-80%", opacity: 0 }}
                  whileInView={{ x: "240%", opacity: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 1.6, ease }}
                />

                <img
                  src={heroPerson}
                  alt="Pessoa analisando contrato"
                  className="w-full h-[420px] object-cover object-[70%_40%]"
                />
              </div>

              {/* overlay card (só 1, clean) */}
              <div className="mt-4 md:mt-0 md:absolute md:right-4 md:-right-[120px] md:top-10 md:w-[280px]">
                <Float delay={0.15} duration={11} y={7}>
                  <motion.div
                    initial={{ opacity: 0, y: 60, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.7, ease }}
                    className="w-full rounded-3xl border border-white/12 bg-slate-950/55 backdrop-blur p-5
                               shadow-[0_10px_30px_rgba(0,0,0,0.40)]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-semibold text-slate-100">Contrato</div>
                      <div className="text-xs rounded-full border border-amber-400/25 bg-amber-400/10 px-2 py-1 text-amber-200">
                        Pendente
                      </div>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div className="h-3 w-24 rounded bg-white/15" />
                      <div className="h-2 w-full rounded bg-white/10" />
                      <div className="h-2 w-5/6 rounded bg-white/10" />
                    </div>

                    <div className="mt-5 flex items-center gap-2 text-xs text-slate-200">
                      <ShieldCheck size={16} className="text-amber-300" />
                      Verificação 2 etapas
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2">
                      <div className="rounded-xl border border-white/10 bg-white/5 p-2">
                        <div className="flex items-center gap-2 text-xs text-slate-200">
                          <FileText size={14} className="text-amber-300" />
                          Doc
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/5 p-2">
                        <div className="flex items-center gap-2 text-xs text-slate-200">
                          <PenTool size={14} className="text-amber-300" />
                          Ass.
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/5 p-2">
                        <div className="text-xs text-slate-200">
                          PDF <span className="ml-2 inline-block h-2 w-2 rounded-full bg-amber-400" />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </Float>
              </div>

              {/* 1 toast apenas (clean) */}
              <div className="pointer-events-none absolute inset-0 hidden md:block">
                <Float delay={0.22} duration={12} y={8}>
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.99 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.6, ease }}
                    className="absolute left-[-6px] top-[12%]"
                  >
                    <ToastMini
                      title="Contrato assinado agora"
                      desc="Confirmado por e-mail • instantâneo"
                    />
                  </motion.div>
                </Float>
              </div>
            </div>

            <div className="mt-4 text-xs text-slate-500 dark:text-white/60">
              {/* opcional: *Imagem ilustrativa */}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
