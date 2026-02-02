// src/pages/Templates.jsx
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Search, Filter, UploadCloud, FileText } from "lucide-react";
import { TEMPLATES as templates } from "../data/templates/templates";
import TemplateCard from "../components/TemplateCard";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

import ImportTemplateModal from "../components/ImportTemplateModal";
import { textToHtml } from "../utils/textToHtml";

const safeStr = (v) => (typeof v === "string" ? v : v == null ? "" : String(v));

function wrapJustified(html = "") {
  const body = safeStr(html).trim();
  if (!body) return "";

  return `
<div class="lexdraft-doc" style="text-align: justify; line-height: 1.6;">
${body}
</div>
`.trim();
}

function pickExtractPayload(payload, fallbackMode = "text") {
  if (payload && typeof payload === "object") {
    const mode = safeStr(payload.mode || payload.importMode || fallbackMode).toLowerCase();
    const html = safeStr(payload.html || payload.content || "").trim();
    const text = safeStr(payload.text || payload.plainText || "").trim();
    const meta = payload.meta || null;
    return { mode, html, text, meta, raw: payload };
  }

  const text = safeStr(payload).trim();
  return { mode: fallbackMode, html: "", text, meta: null, raw: payload };
}

export default function Templates() {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("Todas");

  const [myTemplates, setMyTemplates] = useState([]);
  const [loadingMyTemplates, setLoadingMyTemplates] = useState(true);

  const [importOpen, setImportOpen] = useState(false);
  const [savingImport, setSavingImport] = useState(false);

  const categories = useMemo(
    () => ["Todas", ...new Set(templates.map((t) => t.category))],
    []
  );

  const fetchMyTemplates = async () => {
    try {
      setLoadingMyTemplates(true);
      const res = await api.get("/user-templates");
      setMyTemplates(res.data || []);
    } catch (err) {
      console.error("Erro ao carregar meus modelos:", err);
      setMyTemplates([]);
    } finally {
      setLoadingMyTemplates(false);
    }
  };

  useEffect(() => {
    fetchMyTemplates();
  }, []);

  const filteredTemplates = useMemo(() => {
    const s = searchTerm.trim().toLowerCase();
    return templates.filter(
      (t) =>
        (filterCategory === "Todas" || t.category === filterCategory) &&
        safeStr(t.title).toLowerCase().includes(s)
    );
  }, [searchTerm, filterCategory]);

  const filteredMyTemplates = useMemo(() => {
    const s = searchTerm.trim().toLowerCase();
    if (!s) return myTemplates;

    return (myTemplates || []).filter((t) =>
      safeStr(t.title).toLowerCase().includes(s)
    );
  }, [myTemplates, searchTerm]);

  const handleImportConfirm = async (payload, titleFromModal, modeFromModal = "text") => {
    const title = (titleFromModal || "Modelo Personalizado").trim();

    const picked = pickExtractPayload(payload, modeFromModal);
    const m = safeStr(modeFromModal || picked.mode || "text").toLowerCase();

    let html = "";

    if (picked.html) {
      html = picked.html;
    } else {
      const rawText = picked.text;
      if (!rawText) {
        alert(
          "Não consegui extrair conteúdo desse arquivo.\n\nSe for PDF escaneado (imagem), só OCR resolve."
        );
        return;
      }
      html = textToHtml(rawText);
    }

    html = wrapJustified(html);

    if (!html.trim()) {
      alert("Não consegui gerar o HTML do modelo.");
      return;
    }

    try {
      setSavingImport(true);

      await api.post("/user-templates", {
        title,
        content: html,
        importMode: m,
      });

      setImportOpen(false);
      await fetchMyTemplates();
      alert("Modelo importado com sucesso! ✅");
    } catch (err) {
      console.error("Erro ao importar modelo:", err);
      alert(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Erro ao importar modelo."
      );
    } finally {
      setSavingImport(false);
    }
  };

  const openMyTemplate = (tpl) => {
    navigate(`/editor/custom:${tpl.id}`);
  };

  return (
    <div className="max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="p-2 hover:bg-slate-200 rounded-lg"
          >
            <ArrowLeft />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Biblioteca de Modelos
            </h1>
            <p className="text-slate-500">
              {templates.length} modelos jurídicos disponíveis
              {myTemplates?.length ? ` • ${myTemplates.length} modelos pessoais` : ""}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Buscar modelo..."
              className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm
                focus:ring-2 focus:ring-amber-500 outline-none w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-3 text-slate-400" size={18} />
            <select
              className="pl-10 pr-8 py-2 border border-slate-300 rounded-lg text-sm
                focus:ring-2 focus:ring-amber-500 outline-none appearance-none bg-white cursor-pointer"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* CTA Importar */}
      <div className="mb-10">
        <button onClick={() => setImportOpen(true)} className="w-full group">
          <div
            className="rounded-2xl border border-slate-200 bg-slate-900 text-white p-6 md:p-8
            flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm
            hover:shadow-md transition-all"
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center">
                <UploadCloud className="text-amber-400" size={28} />
              </div>

              <div className="text-left">
                <h2 className="text-xl font-extrabold tracking-tight">
                  Importar meu modelo
                </h2>
                <p className="text-white/70 mt-1">
                  Importe DOCX/PDF/TXT e salve na sua biblioteca para reutilizar sempre.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/10 font-bold">
              <span>Importar agora</span>
              <span className="opacity-70 group-hover:opacity-100 transition-opacity">
                →
              </span>
            </div>
          </div>
        </button>
      </div>

      {/* ✅ Meus Modelos */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-black text-slate-700 uppercase tracking-wide">
            Meus modelos
          </h3>
          <span className="text-sm text-slate-500">
            {loadingMyTemplates ? "Carregando..." : `${filteredMyTemplates.length} itens`}
          </span>
        </div>

        {loadingMyTemplates ? (
          <div className="p-6 border rounded-xl bg-white text-slate-500">
            Carregando seus modelos...
          </div>
        ) : filteredMyTemplates.length === 0 ? (
          <div className="p-6 border border-dashed rounded-xl bg-white text-slate-500">
            Você ainda não tem modelos pessoais. Clique em <b>Importar meu modelo</b> acima.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredMyTemplates.map((t) => (
              <button
                key={t.id}
                onClick={() => openMyTemplate(t)}
                className="
                  text-left bg-white border border-slate-200 rounded-2xl
                  p-4 sm:p-5 lg:p-6
                  hover:border-amber-400 hover:shadow-sm transition-all
                "
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 bg-slate-100 rounded-xl flex items-center justify-center shrink-0">
                    <FileText className="text-slate-600" size={22} />
                  </div>

                  {/* ✅ min-w-0 é o segredo pra clamp/ellipsis funcionar e não estourar */}
                  <div className="flex-1 min-w-0">
                    <h4
                      className="
                        font-extrabold text-slate-800 leading-snug
                        text-base sm:text-lg
                        break-words
                        line-clamp-2
                      "
                      title={t.title}
                    >
                      {t.title}
                    </h4>

                    <p className="text-sm text-slate-500 mt-1 truncate">
                      Modelo pessoal • Clique para usar
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Biblioteca (templates do sistema) */}
      <div className="mb-4">
        <h3 className="text-sm font-black text-slate-700 uppercase tracking-wide">
          Modelos prontos
        </h3>
        <p className="text-slate-500 mt-1">
          Escolha um modelo pronto e personalize com variáveis.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <TemplateCard key={template.id} template={template} />
        ))}
      </div>

      <ImportTemplateModal
        open={importOpen}
        onClose={() => (savingImport ? null : setImportOpen(false))}
        onConfirm={handleImportConfirm}
      />
    </div>
  );
}
