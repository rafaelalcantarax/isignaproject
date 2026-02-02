import { Link } from "react-router-dom";
import { landingContent } from "../../data/landing";
import { ChevronRight } from "lucide-react";
import ThemeToggle from "../ui/ThemeToggle";


export default function LandingNavbar() {
  const { brand, nav } = landingContent;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800/70 dark:bg-slate-900/70">


      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
            <div className="h-3 w-3 rounded-full bg-amber-400" />
          </div>
          <div className="leading-tight">
            <div className="font-semibold tracking-tight">{brand.name}</div>
            <div className="text-xs text-slate-400">{brand.tagline}</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {nav.map((item) => (
            <a
      key={item.href}
      href={item.href}
      className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100 transition"

    >
      {item.label}
    </a>
          ))}
        </nav>

      <div className="flex items-center gap-2">
  <ThemeToggle />

  <Link
    to="/login"
    className="hidden sm:inline-flex px-3 py-2 text-sm rounded-lg text-slate-200 hover:bg-slate-800 transition dark:text-slate-200"
  >
    Entrar
  </Link>

  <Link
    to="/register"
    className="inline-flex items-center gap-1 px-4 py-2 text-sm font-semibold rounded-lg bg-amber-400 text-slate-900 hover:bg-amber-300 transition"
  >
    Começar <ChevronRight size={16} />
  </Link>
</div>

      </div>
    </header>
  );
}
