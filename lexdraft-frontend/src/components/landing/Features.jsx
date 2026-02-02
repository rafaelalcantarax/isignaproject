import * as Icons from "lucide-react";
import { landingContent } from "../../data/landing";
import useReveal from "../../hooks/useReveal";

function getIcon(name) {
  const Icon = Icons[name] || Icons.Sparkles;
  return Icon;
}

export default function Features() {
  const { features } = landingContent;

  // animação de entrada
  const { ref, shown } = useReveal();

  return (
    <section
      id="recursos"
      ref={ref}
      className={[
        "border-t border-slate-200 dark:border-slate-800/70",
        "transition-all duration-700",
        shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6",
      ].join(" ")}
    >
      <div className="mx-auto max-w-6xl px-4 py-16">
        {/* TÍTULO */}
        <div className="max-w-2xl">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {features.title}
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            {features.subtitle}
          </p>
        </div>

        {/* CARDS */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.items.map((f, idx) => {
            const Icon = getIcon(f.icon);

            return (
              <div
                key={f.title}
                className={[
                  "rounded-2xl border p-5",
                  // light
                  "bg-white border-slate-200 hover:bg-slate-50",
                  // dark
                  "dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/7",
                  "transition-all duration-700",
                  shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6",
                ].join(" ")}
                style={{ transitionDelay: `${idx * 70}ms` }}
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl flex items-center justify-center
                    bg-amber-400/15 border border-amber-400/30">
                    <Icon size={18} className="text-amber-500 dark:text-amber-300" />
                  </div>

                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {f.title}
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {f.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
