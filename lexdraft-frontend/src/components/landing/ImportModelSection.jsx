// src/components/landing/ImportModelSection.jsx
import React from "react";
import { motion } from "framer-motion";
import { FileUp, FileText, Sparkles, ShieldCheck, Puzzle, Lock } from "lucide-react";

// animações simples e premium
const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

const enterLeft = {
  hidden: { opacity: 0, x: -28 },
  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const enterRight = {
  hidden: { opacity: 0, x: 28 },
  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

function Pill({ icon: Icon, label }) {
  return (
    <div
      className="
        inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70
        px-3 py-2 text-sm text-slate-700 shadow-sm backdrop-blur
        dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200
      "
    >
      <Icon className="h-4 w-4 text-amber-400" />
      <span className="font-medium">{label}</span>
    </div>
  );
}

function Chip({ label }) {
  return (
    <span
      className="
        inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-2
        text-sm font-semibold text-slate-900 shadow-sm
        dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
      "
    >
      {label}
    </span>
  );
}

export default function ImportModelSection() {
  return (
    <section
      id="importar-modelo"
      className="relative bg-white py-16 sm:py-20 dark:bg-slate-900"
    >
      {/* fundo suave */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div
          className="
            absolute left-1/2 top-10 h-[420px] w-[420px] -translate-x-1/2 rounded-full
            bg-slate-100/70 blur-3xl
            dark:bg-slate-800/40
          "
        />
        <div
          className="
            absolute right-8 top-20 h-[280px] w-[280px] rounded-full
            bg-orange-100/50 blur-3xl
            dark:bg-orange-500/10
          "
        />
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        {/* Header */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.55 }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
            Importe seu próprio modelo com IA
          </h2>
          <p className="mt-3 text-base text-slate-600 sm:text-lg dark:text-slate-400">
            DOCX ou PDF → template reutilizável.
          </p>
        </motion.div>

        <div className="mt-10 grid items-center gap-8 lg:grid-cols-2 lg:gap-10">
          {/* ================= LEFT ================= */}
          <motion.div
            variants={enterLeft}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.35 }}
            className="relative"
          >
            <div className="relative mx-auto max-w-md">
              {/* mini cards flutuando */}
              <motion.div
                className="
                  absolute -left-6 -top-6 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm
                  dark:border-slate-700 dark:bg-slate-800
                "
                animate={{ y: [0, -8, 0], rotate: [0, -2, 0] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="flex h-10 w-10 items-center justify-center">
                  <Sparkles className="h-5 w-5 text-amber-400" />
                </div>
              </motion.div>

              {/* ✅ BALÃO GLASS: IA analisando */}
              <motion.div
                className="
                  absolute -right-8 top-10 rounded-2xl border border-slate-200 bg-white/70 px-3 py-2
                  shadow-sm backdrop-blur
                  dark:border-slate-700 dark:bg-slate-800/60
                "
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut", delay: 0.25 }}
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-amber-400/10">
                    <Sparkles className="h-4 w-4 text-amber-400" />
                  </span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    IA analisando seu contrato…
                  </span>
                </div>
              </motion.div>

              <motion.div
                className="
                  absolute left-2 bottom-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm
                  dark:border-slate-700 dark:bg-slate-800
                "
                animate={{ y: [0, -9, 0], rotate: [0, -2, 0] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 0.7 }}
              >
                <div className="flex h-10 w-10 items-center justify-center">
                  <ShieldCheck className="h-5 w-5 text-amber-400" />
                </div>
              </motion.div>

              {/* card principal */}
              <div
                className="
                  relative rounded-3xl border border-slate-200 bg-white p-6
                  shadow-[0_16px_60px_-30px_rgba(15,23,42,0.35)]
                  dark:border-slate-700 dark:bg-slate-800 dark:shadow-[0_16px_60px_-30px_rgba(0,0,0,0.8)]
                "
              >
                <div className="flex items-start gap-4">
                  <div className="rounded-2xl bg-orange-50 p-3 dark:bg-orange-500/10">
                    <FileText className="h-6 w-6 text-amber-400" />
                  </div>

                  <div className="flex-1">
                    <div className="h-3 w-40 rounded-full bg-slate-200 dark:bg-slate-700" />
                    <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-700/70" />
                    <div className="mt-2 h-2 w-11/12 rounded-full bg-slate-100 dark:bg-slate-700/70" />
                    <div className="mt-2 h-2 w-10/12 rounded-full bg-slate-100 dark:bg-slate-700/70" />

                    <div className="mt-6 flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-700/70" />
                      <div className="h-2 w-28 rounded-full bg-slate-200 dark:bg-slate-700" />
                    </div>
                  </div>
                </div>

                <div
                  className="
                    absolute -right-3 -top-3 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm
                    dark:border-slate-700 dark:bg-slate-800
                  "
                >
                  <Lock className="h-5 w-5 text-amber-400" />
                </div>
              </div>

              {/* ✅ AGORA: o “elemento de trás” vira um mini card ABAIXO (sem bug de sobreposição) */}
              <div
                className="
                  mt-4 rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm backdrop-blur
                  dark:border-slate-700 dark:bg-slate-800/60
                "
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-amber-400/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-amber-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Estrutura reconhecida
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300/80">
                      Campos sugeridos prontos para virar variáveis.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ================= RIGHT ================= */}
          <motion.div
            variants={enterRight}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.35 }}
            className="relative"
          >
            <div
              className="
                rounded-3xl border border-slate-200 bg-white p-6
                shadow-[0_16px_60px_-30px_rgba(15,23,42,0.35)]
                dark:border-slate-700 dark:bg-slate-800 dark:shadow-[0_16px_60px_-30px_rgba(0,0,0,0.8)]
              "
            >
              <div className="grid gap-5">
                {/* dropzone */}
                <div
                  className="
                    relative overflow-hidden rounded-3xl border p-6
                    border-slate-200 bg-slate-50
                    dark:border-orange-500/25
                    dark:bg-black/40
                    dark:backdrop-blur-2xl
                  "
                >
                  {/* GLASS + RAYS (dark) */}
                  <div className="pointer-events-none absolute inset-0 hidden dark:block">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/6 via-white/2 to-transparent" />
                    <div className="absolute -top-28 -left-28 h-72 w-72 rounded-full bg-amber-400/25 blur-3xl" />
                    <div className="absolute -bottom-28 -right-28 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl" />

                    <div
                      className="absolute inset-0 opacity-90"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(135deg, rgba(251,191,36,0.0) 0px, rgba(251,191,36,0.0) 12px, rgba(251,191,36,0.14) 12px, rgba(251,191,36,0.14) 13px)",
                        maskImage:
                          "radial-gradient(60% 60% at 30% 30%, black 0%, transparent 70%)",
                        WebkitMaskImage:
                          "radial-gradient(60% 60% at 30% 30%, black 0%, transparent 70%)",
                      }}
                    />

                    <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/12 to-transparent" />
                    <div className="absolute inset-2 rounded-2xl ring-1 ring-white/8" />
                  </div>

                  {/* dashed border animada */}
                  <motion.div
                    className="pointer-events-none absolute inset-3 rounded-2xl"
                    style={{ border: "1.5px dashed rgba(251,191,36,0.28)" }}
                    animate={{ opacity: [0.35, 0.9, 0.35] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                  />

                  {/* conteúdo */}
                  <div className="relative flex flex-col items-center justify-center text-center">
                    <motion.div
                      className="
                        mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm
                        bg-white
                        dark:bg-white/10 dark:backdrop-blur-xl dark:ring-1 dark:ring-white/10
                      "
                      animate={{ y: [0, -6, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <FileUp className="h-6 w-6 text-amber-400" />
                    </motion.div>

                    <div className="text-lg font-semibold text-slate-900 dark:text-white">
                      Arraste seu contrato aqui
                    </div>
                    <div className="mt-1 text-sm text-slate-600 dark:text-slate-200/80">
                      DOCX ou PDF
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                      <Chip label="DOCX" />
                      <Chip label="PDF" />
                    </div>
                  </div>
                </div>

                {/* benefícios curtos */}
                <div className="flex flex-wrap gap-3">
                  <Pill icon={Sparkles} label="Templates reutilizáveis" />
                  <Pill icon={Puzzle} label="Campos editáveis" />
                  <Pill icon={ShieldCheck} label="Assinatura integrada" />
                </div>

                {/* CTA */}
                <div className="pt-1">
                  <a
                    href="#como-funciona"
                    className="
                      inline-flex items-center justify-center rounded-full bg-amber-400 px-6 py-3
                      text-sm font-semibold text-slate-900 shadow-sm transition hover:brightness-95
                      focus:outline-none focus:ring-2 focus:ring-amber-400/30
                    "
                  >
                    Saiba mais
                  </a>
                </div>
              </div>
            </div>

            <motion.div
              className="
                pointer-events-none absolute -right-2 -top-4 hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-sm sm:block
                dark:border-slate-700 dark:bg-slate-800
              "
              animate={{ rotate: [0, 6, 0], y: [0, -6, 0] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <Sparkles className="h-5 w-5 text-amber-400" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
