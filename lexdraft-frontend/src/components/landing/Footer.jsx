import { Link } from "react-router-dom";
import { landingContent } from "../../data/landing";

export default function Footer() {
  const { brand, footer } = landingContent;

  return (
    <footer className="border-t border-slate-800/70">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="font-semibold text-slate-100">{brand.name}</div>
            <div className="text-sm text-slate-400">{brand.tagline}</div>
            <div className="mt-3 text-xs text-slate-500">{footer.note}</div>
          </div>

          <div className="flex flex-wrap gap-3">
            {footer.links.map((l) =>
              l.to ? (
                <Link
                  key={l.label}
                  to={l.to}
                  className="text-sm text-slate-300 hover:text-slate-100 transition"
                >
                  {l.label}
                </Link>
              ) : (
                <a
                  key={l.label}
                  href={l.href}
                  className="text-sm text-slate-300 hover:text-slate-100 transition"
                >
                  {l.label}
                </a>
              )
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
