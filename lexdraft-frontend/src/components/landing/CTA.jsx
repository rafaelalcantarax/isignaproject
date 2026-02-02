import { Link } from "react-router-dom";
import { landingContent } from "../../data/landing";

export default function CTA() {
  const { cta } = landingContent;

  return (
    <section
      id="cta"
      className="border-t border-slate-200 dark:border-slate-800/70"
    >
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div
          className="
            rounded-3xl p-8 md:p-10
            border border-amber-400/30
            bg-amber-50
            dark:bg-amber-400/10
          "
        >
          {/* TÍTULO */}
          <h3 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {cta.title}
          </h3>

          {/* SUBTÍTULO */}
          <p className="mt-3 text-slate-600 dark:text-slate-300 max-w-2xl">
            {cta.subtitle}
          </p>

          {/* BOTÕES */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            {/* PRIMARY */}
            <Link
              to={cta.primary.to}
              className="
                inline-flex justify-center items-center
                rounded-xl px-6 py-3
                bg-amber-400 text-slate-900
                font-semibold
                hover:bg-amber-300
                transition
              "
            >
              {cta.primary.label}
            </Link>

            {/* SECONDARY */}
            <Link
              to={cta.secondary.to}
              className="
                inline-flex justify-center items-center
                rounded-xl px-6 py-3
                border border-slate-300
                bg-white text-slate-900
                font-semibold
                hover:bg-slate-50
                transition
                dark:border-white/10
                dark:bg-white/5
                dark:text-slate-100
                dark:hover:bg-white/10
              "
            >
              {cta.secondary.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
