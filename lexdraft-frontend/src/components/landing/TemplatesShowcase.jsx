import { Link } from "react-router-dom";
import { FileText, Sparkles, ArrowRight } from "lucide-react";
import useReveal from "../../hooks/useReveal";

export default function TemplatesShowcase() {
  const { ref, shown } = useReveal();

  const templates = [
    { title: "Contrato de Locação Residencial", desc: "Cláusulas completas, campos guiados e assinatura digital." },
    { title: "Prestação de Serviços", desc: "Escopo, prazos, pagamento, multas e entrega." },
    { title: "Declaração", desc: "Modelos rápidos para formalizar informações com segurança." },
    { title: "Autorização de Venda", desc: "Ideal para imobiliárias e corretores com assinaturas múltiplas." },
    { title: "Distrato / Rescisão", desc: "Formalize encerramentos com regras claras e registro." },
    { title: "Confissão de Dívida", desc: "Parcelas, garantias e evidências em um documento profissional." },
  ];

  return (
    <section
      ref={ref}
      className={[
        "border-t border-slate-200 dark:border-slate-800/70 transition-all duration-700",
        shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6",
      ].join(" ")}
    >
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-xs text-amber-700 dark:text-amber-200">
              <Sparkles size={14} className="text-amber-500 dark:text-amber-300" />
              Modelos prontos e editáveis
            </div>

            <h2 className="mt-4 text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Templates profissionais para você gerar contratos em minutos
            </h2>

            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Seu produto não é só assinatura — é velocidade e padrão profissional.
              Escolha um modelo, preencha e envie para assinar.
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-amber-300 transition"
            >
              Começar agora <ArrowRight size={16} />
            </Link>

            <a
              href="#planos"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 transition
                         dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/7"
            >
              Ver planos
            </a>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t, idx) => (
            <div
              key={t.title}
              className={[
                "rounded-2xl border p-5 transition-all duration-700",
                // light
                "border-slate-200 bg-white hover:bg-slate-50 hover:shadow-lg",
                // dark
                "dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/7 dark:hover:shadow-none",
                shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6",
              ].join(" ")}
              style={{ transitionDelay: `${idx * 70}ms` }}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
                  <FileText size={18} className="text-amber-500 dark:text-amber-300" />
                </div>

                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  {t.title}
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t.desc}
              </p>

              <div className="mt-4 flex items-center justify-between">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Variáveis + assinatura
                </div>

                <Link
                  to="/register"
                  className="text-sm font-semibold text-amber-700 hover:text-amber-600 transition
                             dark:text-amber-200 dark:hover:text-amber-100"
                >
                  Usar modelo →
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div
          className="mt-8 rounded-3xl border p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4
                     border-slate-200 bg-white shadow-sm
                     dark:border-white/10 dark:bg-white/5 dark:shadow-none"
        >
          <div>
            <div className="font-semibold text-slate-900 dark:text-slate-100">
              Quer mais modelos e personalização?
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              No plano Pro você libera múltiplos assinantes, verificação e mais templates.
            </div>
          </div>

          <a
            href="#planos"
            className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition
                       dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            Ver planos
          </a>
        </div>
      </div>
    </section>
  );
}
