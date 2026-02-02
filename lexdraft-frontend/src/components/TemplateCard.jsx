import { ChevronRight, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function TemplateCard({ template }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/editor/${template.id}`)}
      className="bg-white p-6 rounded-2xl border border-slate-200 
      hover:border-amber-400 hover:shadow-xl transition-all 
      cursor-pointer group relative overflow-hidden flex flex-col h-full"
    >
      {/* Categoria */}
      <div className="absolute top-0 right-0 bg-slate-100 px-3 py-1 rounded-bl-xl 
        text-[10px] font-bold text-slate-500 uppercase tracking-wide">
        {template.category}
      </div>

      {/* Ícone */}
      <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mb-4 
        group-hover:bg-amber-100 transition-colors">
        <FileText className="text-slate-400 group-hover:text-amber-600 transition-colors" size={24}/>
      </div>

      {/* Título */}
      <h3 className="font-bold text-lg text-slate-800 mb-2 leading-tight">
        {template.title}
      </h3>

      {/* Descrição */}
      <p className="text-sm text-slate-500 mb-6 line-clamp-3 flex-1">
        {template.description}
      </p>

      {/* CTA */}
      <div className="flex items-center text-blue-600 text-sm font-bold 
        group-hover:translate-x-1 transition-transform mt-auto">
        Usar Modelo <ChevronRight size={16}/>
      </div>
    </div>
  );
}
