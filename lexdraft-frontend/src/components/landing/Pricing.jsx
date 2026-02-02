import { Link } from "react-router-dom";
import { landingContent } from "../../data/landing";
import { Check } from "lucide-react";
import useReveal from "../../hooks/useReveal";

export default function Pricing() {
  const { pricing } = landingContent;
  const { ref, shown } = useReveal();

  return (
    <section
      id="planos"
      ref={ref}
      className={[
        "border-t border-slate-200 dark:border-slate-800/70",
        "transition-all duration-700",
        shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6",
      ].join(" ")}
    >
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-2xl">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {pricing.title}
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            {pricing.subtitle}
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {pricing.plans.map((p) => {
            const isHighlight = Boolean(p.highlight);

            return (
              <div
                key={p.name}
                className={[
                  "rounded-2xl border p-6 transition-all",
                  // light base
                  "bg-white border-slate-200 hover:shadow-lg",
                  // dark base
                  "dark:bg-slate-900/30 dark:border-slate-800 dark:hover:bg-white/5 dark:hover:shadow-none",
                  // highlight
                  isHighlight
                    ? "ring-1 ring-amber-400/30 border-amber-400/40 bg-amber-50 dark:bg-amber-400/10"
                    : "",
                ].join(" ")}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {p.name}
                    </div>

                    <div className="mt-1 flex items-end gap-2">
                      <div className="text-3xl font-semibold text-slate-900 dark:text-slate-100">
                        {p.price}
                      </div>
                      <div className="text-sm text-slate-500 dark:text-slate-400">
                        {p.period}
                      </div>
                    </div>
                  </div>

                  {isHighlight && (
                    <div className="text-xs rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-amber-700 dark:text-amber-200">
                      Mais escolhido
                    </div>
                  )}
                </div>

                <div className="mt-5 space-y-2">
                  {p.features.map((f) => (
                    <div
                      key={f}
                      className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200"
                    >
                      <Check size={16} className="mt-0.5 text-amber-500 dark:text-amber-300" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6">
                  {p.cta.to ? (
                    <Link
                      to={p.cta.to}
                      className={[
                        "inline-flex w-full justify-center items-center rounded-xl px-4 py-3 text-sm font-semibold transition",
                        isHighlight
                          ? "bg-amber-400 text-slate-900 hover:bg-amber-300"
                          : "bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white",
                      ].join(" ")}
                    >
                      {p.cta.label}
                    </Link>
                  ) : (
                    <a
                      href={p.cta.href}
                      className={[
                        "inline-flex w-full justify-center items-center rounded-xl px-4 py-3 text-sm font-semibold transition",
                        isHighlight
                          ? "bg-amber-400 text-slate-900 hover:bg-amber-300"
                          : "bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white",
                      ].join(" ")}
                    >
                      {p.cta.label}
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 text-xs text-slate-500 dark:text-slate-500">
          * Ajuste conforme sua estratégia.
        </div>
      </div>
    </section>
  );
}
