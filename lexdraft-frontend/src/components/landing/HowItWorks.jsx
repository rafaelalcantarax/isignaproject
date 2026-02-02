import { motion, useInView } from "framer-motion";
import { useMemo, useRef } from "react";
import {
  FileText,
  Send,
  Eye,
  PenTool,
  Mail,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

/**
 * Como Funciona — Story + Steps
 * - Cards (passos) conectados por linhas curvas/diagonais
 * - Feed de eventos (mini-história) aparece card a card
 * - Tema claro e escuro via Tailwind `dark:`
 * - Reveal individual por scroll
 */

const steps = [
  {
    id: 1,
    title: "Criar o contrato",
    desc: "Escolha um modelo, preencha os campos e gere o documento em segundos.",
    icon: FileText,
    side: "left",
  },
  {
    id: 2,
    title: "Adicionar os assinantes",
    desc: "Informe nome, CPF, e-mail, telefone e tipo (locador, locatário…).",
    icon: ShieldCheck,
    side: "right",
  },
  {
    id: 3,
    title: "Enviar e verificar",
    desc: "O assinante recebe o link e confirma por e-mail e WhatsApp antes de assinar.",
    icon: Send,
    side: "left",
  },
  {
    id: 4,
    title: "Assinar e gerar o PDF",
    desc: "Assinatura com evidências + geração do PDF final para download.",
    icon: PenTool,
    side: "right",
  },
];

const story = [
  {
    id: "s1",
    name: "Tiago Costa",
    action: "Criou o documento",
    time: "agora",
    icon: FileText,
    tone: "neutral",
  },
  {
    id: "s2",
    name: "Tiago Costa",
    action: "Enviou para Carla Santos",
    time: "há 1 min",
    icon: Send,
    tone: "orange",
  },
  {
    id: "s3",
    name: "Carla Santos",
    action: "Visualizou o documento",
    time: "há 2 min",
    icon: Eye,
    tone: "blue",
  },
  {
    id: "s4",
    name: "Carla Santos",
    action: "Confirmou por e-mail",
    time: "há 3 min",
    icon: Mail,
    tone: "green",
  },
  {
    id: "s5",
    name: "Carla Santos",
    action: "Confirmou por WhatsApp",
    time: "há 3 min",
    icon: MessageCircle,
    tone: "green",
  },
  {
    id: "s6",
    name: "Carla Santos",
    action: "Assinou o documento. Parabéns!",
    time: "há 4 min",
    icon: PenTool,
    tone: "orange",
  },
];

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function useRevealOnce(options = { margin: "-15% 0px -20% 0px" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, ...options });
  return { ref, inView };
}

/**
 * ✅ Dot premium pulsando (estilo “online/ativo”)
 * - ring animado (scale + fade)
 * - bolinha sólida no centro
 * - cores por tone
 */
function ToneDotPulse({ tone }) {
  const color =
    tone === "orange"
      ? { dot: "#F97316", ring: "rgba(249,115,22,.45)", glow: "rgba(249,115,22,.35)" }
      : tone === "green"
      ? { dot: "#10B981", ring: "rgba(16,185,129,.45)", glow: "rgba(16,185,129,.35)" }
      : tone === "blue"
      ? { dot: "#0EA5E9", ring: "rgba(14,165,233,.45)", glow: "rgba(14,165,233,.35)" }
      : { dot: "#94A3B8", ring: "rgba(148,163,184,.35)", glow: "rgba(148,163,184,.25)" };

  const size = 11; // 👈 meio termo (nem 10 nem 12)

  return (
    <span className="relative inline-flex" style={{ width: size, height: size }}>
      {/* Ring pulsando (visível, mas elegante) */}
      <motion.span
        className="absolute inset-0 rounded-full"
        style={{ background: color.ring }}
        animate={{
          scale: [1, 2.0, 1],        // 👈 reduzido
          opacity: [0.55, 0.0, 0.55] // 👈 menos agressivo
        }}
        transition={{
          duration: 1.4,             // 👈 mais suave
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Glow fixo bem leve */}
      <span
        className="absolute inset-0 rounded-full"
        style={{
          boxShadow: `0 0 0 3px ${color.glow}`,
          opacity: 0.35,
        }}
      />

      {/* Dot central */}
      <span
        className="relative rounded-full"
        style={{
          width: size,
          height: size,
          background: color.dot,
          boxShadow: `0 0 8px ${color.glow}`,
        }}
      />
    </span>
  );
}



export default function HowItWorksStory() {
  const paths = useMemo(
    () => ({
      // Linhas curvas em “caminho” (print 1 vibe)
      // Cada conexão é um SVG absoluto entre os cards.
      // Você pode ajustar os pontos facilmente.
      p12: "M 60 40 C 220 40, 220 140, 60 140",
      p23: "M 60 40 C 220 40, 220 140, 60 140",
      p34: "M 60 40 C 220 40, 220 140, 60 140",
    }),
    []
  );

  return (
    <section className="relative py-24">
      {/* Fundo claro/escuro */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white via-white to-slate-50 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900" />

      <div className="mx-auto max-w-6xl px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Como funciona
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Um processo simples, guiado e com foco em confiança.
          </p>
        </div>

        {/* Layout: passos (esquerda) + story feed (direita) */}
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          {/* ====== COLUNA: Steps com “caminhos” ====== */}
          <div className="relative">
            {/* Container “card” grande estilo print */}
            <div className="relative rounded-3xl border border-slate-200 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/40">
              <div className="mx-auto max-w-md">
                <div className="text-center mb-6">
                  <div className="mx-auto mb-3 h-10 w-10 rounded-2xl bg-amber-400/15 ring-1 ring-amber-400/20 flex items-center justify-center">
                    <div className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                    Como funciona
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Etapas claras, do começo ao fim.
                  </p>
                </div>

                <div className="relative space-y-6">
                  {/* Step 1 */}
                  <StepCard step={steps[0]} />
                  <ConnectorCurve className="left-8 -mt-1" d={paths.p12} />

                  {/* Step 2 */}
                  <StepCard step={steps[1]} />
                  <ConnectorCurve className="left-8 -mt-1" d={paths.p23} />

                  {/* Step 3 */}
                  <StepCard step={steps[2]} />
                  <ConnectorCurve className="left-8 -mt-1" d={paths.p34} />

                  {/* Step 4 */}
                  <StepCard step={steps[3]} />

                  <div className="pt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                   
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ====== COLUNA: Story feed (mini-história) ====== */}
          <div className="relative">
            <div className="rounded-3xl border border-slate-200 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/40">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Acontecendo agora
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                 
                </p>
              </div>

              <div className="space-y-3">
                {story.map((e, idx) => (
                  <StoryEvent key={e.id} event={e} delay={idx * 0.05} />
                ))}
              </div>
            </div>

            {/* CTA opcional no final */}
            <div className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-500/10 p-5 dark:border-amber-400/20 dark:bg-amber-400/10">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Pronto para enviar seu primeiro contrato?
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Leva menos de 2 minutos para começar.
                  </p>
                </div>
                <button className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400 transition">
                  Criar contrato
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Observação para dev */}
        
      </div>
    </section>
  );
}

function StepCard({ step }) {
  const { ref, inView } = useRevealOnce({ margin: "-10% 0px -20% 0px" });
  const Icon = step.icon;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className={cx(
        "relative rounded-2xl border bg-white p-5 shadow-sm",
        "border-slate-200 dark:border-slate-800 dark:bg-slate-950/40",
        "hover:border-amber-500/30 dark:hover:border-amber-400/30 transition"
      )}
    >
      {/* Badge número */}
      <div
        className={cx(
          "absolute -left-3 -top-3 flex h-10 w-10 items-center justify-center rounded-full",
          "bg-amber-500 text-slate-900 font-semibold shadow-md shadow-amber-500/20"
        )}
      >
        {step.id}
      </div>

      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/12 ring-1 ring-amber-500/15 text-amber-600 dark:text-amber-400">
          <Icon size={20} />
        </div>
        <div className="min-w-0">
          <h4 className="text-base font-semibold text-slate-900 dark:text-white">
            {step.title}
          </h4>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {step.desc}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/** Conector curvo entre cards (diagonal “caminho”) */
function ConnectorCurve({ d, className }) {
  return (
    <div className={cx("relative h-10", className)}>
      <svg
        viewBox="0 0 280 180"
        className="absolute left-0 top-0 h-16 w-64 overflow-visible"
        fill="none"
      >
        <path
          d={d}
          stroke="currentColor"
          strokeWidth="3"
          className="text-amber-500/70 dark:text-amber-400/60"
          strokeLinecap="round"
        />
        <circle
          cx="60"
          cy="40"
          r="4"
          className="fill-amber-500 dark:fill-amber-400"
        />
        <circle
          cx="60"
          cy="140"
          r="4"
          className="fill-amber-500 dark:fill-amber-400"
        />
      </svg>
    </div>
  );
}

function StoryEvent({ event, delay = 0 }) {
  const { ref, inView } = useRevealOnce({ margin: "-5% 0px -15% 0px" });
  const Icon = event.icon;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16, scale: 0.99 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.45, ease: "easeOut", delay }}
      className={cx(
        "flex items-start gap-3 rounded-2xl border p-4",
        "border-slate-200 bg-white",
        "dark:border-slate-800 dark:bg-slate-950/40"
      )}
    >
      <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
        <Icon size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {/* ✅ DOT PREMIUM PULSANDO */}
          <ToneDotPulse tone={event.tone} />
          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
            {event.name}
          </p>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {event.time}
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {event.action}
        </p>
      </div>
    </motion.div>
  );
}
