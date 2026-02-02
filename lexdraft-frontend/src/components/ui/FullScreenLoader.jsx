import { Loader2, Shield } from "lucide-react";

export default function FullScreenLoader({ text = "Carregando..." }) {
  return (
    <div className="fixed inset-0 bg-slate-900 flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-6">
        {/* Ícone principal */}
        <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
          <Shield size={32} className="text-slate-900" />
        </div>

        {/* Loader */}
        <div className="flex items-center gap-3 text-slate-300">
          <Loader2 className="animate-spin" size={20} />
          <span className="text-sm font-medium tracking-wide">
            {text}
          </span>
        </div>

        {/* Subtexto */}
        <p className="text-xs text-slate-500">
          Ambiente seguro • Criptografia ativa
        </p>
      </div>
    </div>
  );
}
