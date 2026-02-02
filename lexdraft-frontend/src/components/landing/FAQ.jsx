import { useState } from "react";
import { landingContent } from "../../data/landing";
import { ChevronDown } from "lucide-react";
import useReveal from "../../hooks/useReveal";

export default function FAQ() {
  const { faq } = landingContent;
  const [open, setOpen] = useState(0);

  const { ref, shown } = useReveal();

  return (
    <section
      id="faq"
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
            {faq.title}
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Respostas rápidas para dúvidas comuns.
          </p>
        </div>

        <div className="mt-10 max-w-3xl space-y-3">
          {faq.items.map((item, idx) => {
            const isOpen = open === idx;

            return (
              <button
                key={item.q}
                onClick={() => setOpen(isOpen ? -1 : idx)}
                className={[
                  "w-full text-left rounded-2xl border px-5 py-4 transition",
                  // light
                  "border-slate-200 bg-white hover:bg-slate-50",
                  // dark
                  "dark:border-slate-800 dark:bg-slate-900/30 dark:hover:bg-white/5",
                ].join(" ")}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {item.q}
                  </div>

                  <ChevronDown
                    size={18}
                    className={[
                      "transition",
                      "text-slate-500 dark:text-slate-300",
                      isOpen ? "rotate-180" : "rotate-0",
                    ].join(" ")}
                  />
                </div>

                {isOpen && (
                  <div className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.a}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
