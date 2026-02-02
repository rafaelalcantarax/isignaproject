import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="
        inline-flex items-center justify-center
        h-9 w-9 rounded-lg
        border border-white/10
        bg-white/5 hover:bg-white/10
        transition
      "
      title="Alternar tema"
    >
      {theme === "dark" ? (
        <Sun size={18} className="text-amber-300" />
      ) : (
        <Moon size={18} className="text-slate-700" />
      )}
    </button>
  );
}
