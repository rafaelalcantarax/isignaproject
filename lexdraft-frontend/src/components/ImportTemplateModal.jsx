// src/components/ImportTemplateModal.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UploadCloud,
  Search,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
} from "lucide-react";
import Lottie from "lottie-react";

import docAnim from "../assets/lotties/sca1.json";
import { api } from "../services/api";
import { applySuggestionsToString } from "./importModal.utils";

/**
 * ✅ Fluxo definitivo (anti-repetição):
 * - DOC/DOCX: extrai HTML direto via /user-templates/extract (Mammoth) -> SALVA HTML
 *   - (Opcional) também gera PDF via /convert-pdf só para preview fiel
 * - PDF/TXT: extrai texto via /user-templates/extract -> SALVA texto (convertido depois)
 *
 * ✅ Segurança:
 * - remove duplicação comum
 * - remove linhas duplicadas consecutivas
 * - corrige hifenização por quebra de linha (sem usar \p{L})
 */

// ------------------------
// Helpers
// ------------------------
const safeStr = (v) => (typeof v === "string" ? v : v == null ? "" : String(v));

function normalizeText(s) {
  let out = safeStr(s);
  out = out.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  out = out.replace(/[^\S\n\t]+/g, " "); // colapsa espaços, mantém \n
  return out.trim();
}

// sem \p{L} (compatível)
function dehyphenateLineBreaks(text) {
  // "procu-\nração" -> "procuração"
  // inclui letras comuns + acentos pt-br
  const L = "A-Za-zÁÉÍÓÚÀÈÌÒÙÂÊÎÔÛÃÕÇáéíóúàèìòùâêîôûãõç";
  const re = new RegExp(`([${L}])\\-\\n([${L}])`, "g");
  return safeStr(text).replace(re, "$1$2");
}

function removeConsecutiveDuplicateLines(text) {
  const lines = safeStr(text).split("\n");
  const out = [];
  let prev = null;

  for (const raw of lines) {
    const line = raw.replace(/\s+/g, " ").trim();

    if (!line) {
      if (out.length && out[out.length - 1] !== "") out.push("");
      prev = "";
      continue;
    }

    if (line === prev) continue;

    out.push(raw.trimEnd());
    prev = line;
  }

  while (out.length && !out[0].trim()) out.shift();
  while (out.length && !out[out.length - 1].trim()) out.pop();

  return out.join("\n");
}

function removeFullRepeat(text) {
  const t = safeStr(text).trim();
  if (t.length < 400) return t;

  // metade repetida (A + A)
  if (t.length % 2 === 0) {
    const half = t.length / 2;
    const a = t.slice(0, half).trim();
    const b = t.slice(half).trim();
    if (a && a === b) return a;
  }

  // parágrafos duplicados por metade
  const paras = t
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paras.length >= 8) {
    const mid = Math.floor(paras.length / 2);
    const left = paras.slice(0, mid).join("\n\n");
    const right = paras.slice(mid).join("\n\n");
    if (left && right && left === right) return left;
  }

  return t;
}

function cleanupExtractedText(input) {
  let t = normalizeText(input);
  if (!t) return "";

  t = dehyphenateLineBreaks(t);
  t = t.replace(/\n{4,}/g, "\n\n\n");
  t = removeFullRepeat(t);
  t = removeConsecutiveDuplicateLines(t);

  // normaliza espaços por linha
  t = t
    .split("\n")
    .map((l) => l.replace(/\t/g, "  ").replace(/[ \u00A0]{2,}/g, " ").trimEnd())
    .join("\n");

  return t.trim();
}

function textToPrettyHtml(text) {
  const t = cleanupExtractedText(text);
  if (!t) return "";

  const blocks = t
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  const escapeHtml = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const html = blocks
    .map((b) => {
      const joined = b
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .join(" ");
      return `<p>${escapeHtml(joined)}</p>`;
    })
    .join("\n");

  return html;
}

// ✅ NOVO: remove imagens/base64 do HTML (dupla proteção)
function stripImagesAndBase64(html = "") {
  let out = String(html || "");

  // remove tags img inteiras
  out = out.replace(/<img[\s\S]*?>/gi, "");

  // remove data-uri (caso venha em outras tags/attrs)
  out = out.replace(/data:image\/[a-zA-Z]+;base64,[^"'\s>]+/gi, "");

  // remove “restos” de base64 quebrado que sobram tipo:  .../9k=" />
  out = out.replace(/[A-Za-z0-9+/]{150,}={0,2}\s*"\s*\/?>/g, "");
  out = out.replace(/{{[^}]+}}[A-Za-z0-9+/]{50,}={0,2}\s*"\s*\/?>/g, "");

  return out.trim();
}

// ✅ NOVO: injeta título fixo centralizado no começo do HTML
function injectCenteredTitle(html = "", title = "") {
  const t = String(title || "").trim();
  if (!t) return html;

  // se já tem h1 no começo, não duplica
  const head = String(html || "").slice(0, 500).toLowerCase();
  if (head.includes("<h1")) return html;

  const esc = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const block = `
    <div style="margin:0 0 18px 0;">
      <h1 style="text-align:center;font-weight:800;font-size:22px;margin:0;color:#0f172a;">
        ${esc(t)}
      </h1>
      <div style="height:1px;background:#e2e8f0;margin:12px 0 0 0;"></div>
    </div>
  `.trim();

  return `${block}\n${String(html || "").trim()}`;
}

function PDFPreview({ blob }) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!blob) {
      setUrl("");
      return;
    }
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);

  if (!url) return null;

  return (
    <iframe
      title="PDF preview"
      src={url}
      className="w-full h-[65vh] rounded-xl border border-slate-200"
    />
  );
}

// ------------------------
// Component
// ------------------------
export default function ImportTemplateModal({
  open,
  onClose,
  onConfirm, // agora vamos mandar PAYLOAD OBJETO
  title = "Importar contrato próprio",
  scanLottieUrl = "", // mantido por compatibilidade, mas não é mais necessário
}) {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 upload, 2 scanning, 3 approve
  const [modelTitle, setModelTitle] = useState("");

  // base do documento
  const [mode, setMode] = useState("text"); // "text" | "html"
  const [rawText, setRawText] = useState("");
  const [rawHtml, setRawHtml] = useState("");
  const [plainText, setPlainText] = useState("");

  const [busy, setBusy] = useState(false);
  const [extractMsg, setExtractMsg] = useState("");

  const [suggestions, setSuggestions] = useState([]);
  const [selected, setSelected] = useState({});
  const [q, setQ] = useState("");

  // Mantidos (não quebram nada), mas agora STEP 2 usa lotties locais
  const [scanAnim, setScanAnim] = useState(null);
  const [scanAnimFailed, setScanAnimFailed] = useState(false);

  // PDF (preview fiel opcional)
  const [pdfBlob, setPdfBlob] = useState(null);

  const [showPreview, setShowPreview] = useState(true);
  const fileInputRef = useRef(null);

  // reset ao abrir
  useEffect(() => {
    if (!open) return;

    setStep(1);
    setModelTitle("");
    setMode("text");
    setRawText("");
    setRawHtml("");
    setPlainText("");

    setSuggestions([]);
    setSelected({});
    setQ("");
    setExtractMsg("");
    setBusy(false);

    setScanAnim(null);
    setScanAnimFailed(false);
    setShowPreview(true);

    setPdfBlob(null);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // esc fecha
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !busy) onClose && onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, busy]);

  // lottie via URL (mantido por compatibilidade — não afeta o novo STEP 2)
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!open) return;
      if (!scanLottieUrl) return;

      try {
        setScanAnimFailed(false);
        const r = await fetch(scanLottieUrl);
        if (!r.ok) throw new Error("Lottie fetch failed");
        const json = await r.json();
        if (!mounted) return;
        setScanAnim(json);
      } catch {
        if (!mounted) return;
        setScanAnimFailed(true);
        setScanAnim(null);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [open, scanLottieUrl]);

  const progressLabel = useMemo(() => {
    if (step === 1) return "1/3 • Importar arquivo";
    if (step === 2) return "2/3 • Escaneando";
    return "3/3 • Aprovar campos";
  }, [step]);

  const filteredSuggestions = useMemo(() => {
    const term = (q || "").trim().toLowerCase();
    if (!term) return suggestions.map((s, idx) => ({ ...s, _idx: idx }));

    return suggestions
      .map((s, idx) => ({ ...s, _idx: idx }))
      .filter((s) => {
        const blob = `${s.label || ""} ${s.sugestao || ""} ${
          s.valor_detectado || ""
        }`.toLowerCase();
        return blob.includes(term);
      });
  }, [suggestions, q]);

  const totalSelected = useMemo(
    () => Object.values(selected).filter(Boolean).length,
    [selected]
  );

  const canFinish = useMemo(() => {
    if (busy) return false;
    if ((modelTitle || "").trim().length < 3) return false;

    if (mode === "html") return (rawHtml || "").trim().length >= 20;
    return cleanupExtractedText(rawText).length >= 20;
  }, [busy, modelTitle, mode, rawHtml, rawText]);

  const pickFile = () => {
    if (busy) return;
    fileInputRef.current?.click();
  };

  // ✅ handler do botão Manual (Step 1)
  const handleManual = async () => {
    if (busy) return;

    const titleFinal = (modelTitle || "").trim();
    if (titleFinal.length < 3) {
      setExtractMsg("Informe um título para criar o modelo.");
      return;
    }

    try {
      setBusy(true);
      setExtractMsg("");

      const initialHtml = injectCenteredTitle("<p></p>", titleFinal);

      // ✅ cria template vazio (AJUSTE o endpoint se necessário)
      const res = await api.post("/user-templates", {
        title: titleFinal,
        content: initialHtml, // conteúdo inicial vazio + título centralizado
        required_fields: {},
      });

      const templateId = res.data?.id;
      if (!templateId) throw new Error("Backend não retornou id do template.");

      onClose && onClose();
      navigate(`/editor/${templateId}`);
    } catch (err) {
      setExtractMsg(
        err?.response?.data?.message || err?.message || "Erro ao criar modelo manual."
      );
    } finally {
      setBusy(false);
    }
  };

  const detectFields = async (plain) => {
    const res = await api.post("/ai/detect-fields", { text: plain, maxItems: 80 });

    const list = Array.isArray(res.data?.campos_detectados)
      ? res.data.campos_detectados
      : [];

    const norm = list.map((s) => ({
      label: safeStr(s?.label).trim(),
      sugestao: safeStr(s?.sugestao).trim(),
      valor_detectado: safeStr(s?.valor_detectado).trim(),
      confidence:
        typeof s?.confidence === "number" && Number.isFinite(s.confidence)
          ? s.confidence
          : null,
      source: safeStr(s?.source).trim(),
    }));

    setSuggestions(norm);

    const sel = {};
    norm.forEach((s, idx) => {
      if (s.source === "regex" || s.source === "validator") sel[idx] = true;
      else if (s.confidence == null) sel[idx] = true;
      else sel[idx] = s.confidence >= 0.55;
    });
    setSelected(sel);
  };

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const ext = (file.name.split(".").pop() || "").toLowerCase();
    const isDoc = ext === "doc" || ext === "docx";

    try {
      setBusy(true);
      setExtractMsg("");
      setStep(2);

      const baseName = file.name.replace(/\.[^/.]+$/, "");
      setModelTitle((prev) => (prev?.trim() ? prev : baseName.slice(0, 80)));

      // ✅ Se for DOCX: faz PDF só pra preview (opcional) + extrai DOCX direto (principal)
      if (isDoc) {
        // 1) dispara PDF preview (não bloqueia o resto)
        (async () => {
          try {
            const formConvert = new FormData();
            formConvert.append("file", file);
            const pdfRes = await api.post(
              "/user-templates/convert-pdf",
              formConvert,
              { responseType: "blob" }
            );
            setPdfBlob(pdfRes.data || null);
          } catch {
            setPdfBlob(null);
          }
        })();

        // 2) extrai DOCX direto (HTML fiel via Mammoth)
        const form = new FormData();
        form.append("file", file);

        const ex = await api.post("/user-templates/extract", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        const extractedMode = safeStr(ex.data?.mode || "text").toLowerCase();
        const extractedHtml = safeStr(ex.data?.html || ex.data?.content || "").trim();

        const extractedPlainRaw = ex?.data?.text ?? ex?.data?.plainText ?? "";
        const extractedPlain = cleanupExtractedText(extractedPlainRaw);

        if (extractedMode === "html" && extractedHtml) {
          setMode("html");
          setRawHtml(stripImagesAndBase64(extractedHtml)); // ✅ remove img/base64
          setRawText(extractedPlain); // só pra debug/fallback
        } else {
          // fallback (caso Mammoth volte vazio)
          if (!extractedPlain) {
            setExtractMsg(ex.data?.message || "Não consegui extrair conteúdo desse DOCX.");
            setStep(1);
            return;
          }
          setMode("text");
          setRawText(extractedPlain);
          setRawHtml("");
        }

        setPlainText(extractedPlain);

        await detectFields(extractedPlain);
        setStep(3);
        return;
      }

      // ✅ PDF/TXT normal
      const form = new FormData();
      form.append("file", file);

      const ex = await api.post("/user-templates/extract", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const extractedMode = safeStr(ex.data?.mode || "text").toLowerCase();
      const extractedPlainRaw = ex?.data?.text ?? ex?.data?.plainText ?? "";
      const extractedPlain = cleanupExtractedText(extractedPlainRaw);

      const extractedHtml = safeStr(ex.data?.html || ex.data?.content || "").trim();

      if (extractedMode === "html" && extractedHtml) {
        setMode("html");
        setRawHtml(stripImagesAndBase64(extractedHtml)); // ✅ remove img/base64
        setRawText(extractedPlain);
      } else {
        if (!extractedPlain) {
          setExtractMsg(ex.data?.message || "Não consegui extrair texto desse arquivo.");
          setStep(1);
          return;
        }
        setMode("text");
        setRawText(extractedPlain);
        setRawHtml("");
      }

      setPlainText(extractedPlain);

      await detectFields(extractedPlain);
      setStep(3);
    } catch (err) {
      console.log("IMPORT ERROR FULL:", err);
      setExtractMsg(
        err?.response?.data?.message ||
          err?.message ||
          "Erro ao importar/escanejar o arquivo."
      );
      setStep(1);
    } finally {
      setBusy(false);
    }
  };

  const toggleOne = (idx) =>
    setSelected((prev) => ({ ...prev, [idx]: !prev[idx] }));

  const toggleAll = () => {
    const allChecked =
      suggestions.length > 0 && suggestions.every((_, idx) => selected[idx]);
    const next = {};
    suggestions.forEach((_, idx) => (next[idx] = !allChecked));
    setSelected(next);
  };

  const updateSuggestion = (idx, field, value) => {
    setSuggestions((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const pickedSuggestions = useMemo(() => {
    return suggestions
      .map((s, idx) => ({ ...s, _idx: idx }))
      .filter((s) => selected[s._idx])
      .map(({ _idx, ...rest }) => rest)
      .filter((s) => s.valor_detectado && s.sugestao);
  }, [suggestions, selected]);

  const handleFinish = () => {
    const titleFinal = (modelTitle || "").trim();

    if (mode === "html") {
      const cleanedHtml = stripImagesAndBase64(rawHtml);
      let finalHtml = applySuggestionsToString(cleanedHtml, pickedSuggestions, "html");

      // ✅ título fixo, centralizado
      finalHtml = injectCenteredTitle(finalHtml, titleFinal);

      // ✅ garante que não voltou lixo
      finalHtml = stripImagesAndBase64(finalHtml);

      onConfirm &&
        onConfirm(
          {
            mode: "html",
            html: finalHtml,
            text: cleanupExtractedText(plainText || ""),
            plainText: cleanupExtractedText(plainText || ""),
            meta: { hasPdfPreview: !!pdfBlob },
          },
          titleFinal,
          "html",
          pdfBlob || null
        );
      return;
    }

    const baseText = cleanupExtractedText(rawText || "");
    const finalText = applySuggestionsToString(baseText, pickedSuggestions, "text");

    onConfirm &&
      onConfirm(
        {
          mode: "text",
          text: finalText,
          plainText: cleanupExtractedText(finalText),
          html: "",
          meta: { hasPdfPreview: !!pdfBlob },
        },
        titleFinal,
        "text",
        pdfBlob || null
      );
  };

  const previewHtml = useMemo(() => {
    if (mode !== "html") return "";
    // preview sem “título fixo” (vai entrar só no salvar), mas já sem lixo por segurança:
    const cleaned = stripImagesAndBase64(rawHtml);
    return applySuggestionsToString(cleaned, pickedSuggestions, "html");
  }, [mode, rawHtml, pickedSuggestions]);

  const prettyTextHtml = useMemo(() => {
    if (mode !== "text") return "";
    const baseText = cleanupExtractedText(rawText || "");
    const finalText = applySuggestionsToString(baseText, pickedSuggestions, "text");
    return textToPrettyHtml(finalText);
  }, [mode, rawText, pickedSuggestions]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[999]">
      {/* BACKDROP */}
      <button
        type="button"
        onClick={() => (!busy ? onClose && onClose() : null)}
        className="absolute inset-0 bg-black/40"
        aria-label="Fechar"
      />

      {/* FULLSCREEN PANEL */}
      <div className="absolute inset-0 bg-white flex flex-col">
        {/* TOPBAR */}
        <div className="h-16 border-b border-slate-200 flex items-center justify-between px-6">
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-500 uppercase">
              {progressLabel}
            </div>
            <div className="text-sm font-extrabold text-slate-800 truncate">{title}</div>
          </div>

          <button
            type="button"
            onClick={() => (!busy ? onClose && onClose() : null)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 disabled:opacity-50"
            disabled={busy}
          >
            Fechar
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl px-6 py-10">
            <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6">
                {/* ================= STEP 1 ================= */}
                {step === 1 && (
                  <div className="min-h-[70vh] flex items-center justify-center">
                    <div className="w-full max-w-5xl">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* CARD 1 — IA / ARQUIVO */}
                        <div
                          className="
                            group relative rounded-3xl border border-slate-300 bg-white
                            shadow-[0_8px_24px_rgba(15,23,42,0.08)]
                            transition-all duration-300 ease-out
                            hover:-translate-y-1
                            hover:border-orange-300
                            hover:shadow-[0_16px_40px_rgba(15,23,42,0.14)]
                            overflow-hidden
                          "
                        >
                          {/* ✅ GLASS LAYER (hover-only, não pega clique) */}
                          <span
                            aria-hidden
                            className="
                              pointer-events-none
                              absolute inset-0
                              opacity-0 group-hover:opacity-100
                              transition duration-300 ease-out
                              bg-orange-400/10
                              backdrop-blur-md
                            "
                          />

                          {/* ✅ Conteúdo acima do blur */}
                          <div className="relative z-10 p-10 flex flex-col items-center text-center">
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-orange-50 border border-orange-200">
                              <UploadCloud className="text-orange-600" size={30} />
                            </div>

                            <div className="mt-5 text-lg font-extrabold text-slate-900">
                              Usar Inteligência Artificial
                              <span className="ml-2 text-[11px] font-bold px-2 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-200 align-middle">
                                Versão Beta
                              </span>
                            </div>

                            <div className="mt-2 text-sm text-slate-500 max-w-sm">
                              Geração automática a partir de arquivo.
                            </div>

                            <div className="mt-6 w-full max-w-xs">
                              <button
                                type="button"
                                onClick={pickFile}
                                disabled={busy}
                                className="w-full h-12 rounded-xl font-extrabold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
                              >
                                Enviar Arquivo
                              </button>

                              <div className="mt-3 text-[11px] text-slate-400">
                                PDF / DOCX / TXT
                              </div>
                            </div>

                            <input
                              ref={fileInputRef}
                              type="file"
                              className="hidden"
                              accept=".pdf,.doc,.docx,.txt"
                              onChange={handleFilePick}
                              disabled={busy}
                            />
                          </div>
                        </div>

                        {/* CARD 2 — MANUAL */}
                        <div
                          className="
                            group relative rounded-3xl border border-slate-300 bg-white
                            shadow-[0_8px_24px_rgba(15,23,42,0.08)]
                            transition-all duration-300 ease-out
                            hover:-translate-y-1
                            hover:border-orange-300
                            hover:shadow-[0_16px_40px_rgba(15,23,42,0.14)]
                            overflow-hidden
                          "
                        >
                          {/* ✅ GLASS LAYER (hover-only, não pega clique) */}
                          <span
                            aria-hidden
                            className="
                              pointer-events-none
                              absolute inset-0
                              opacity-0 group-hover:opacity-100
                              transition duration-300 ease-out
                              bg-orange-400/10
                              backdrop-blur-md
                            "
                          />

                          {/* ✅ Conteúdo acima do blur */}
                          <div className="relative z-10 p-10 flex flex-col items-center text-center">
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-slate-50 border border-slate-200">
                              <FileText className="text-slate-700" size={28} />
                            </div>

                            <div className="mt-5 text-lg font-extrabold text-slate-900">
                              Criar Manualmente
                            </div>

                            <div className="mt-2 text-sm text-slate-500 max-w-sm">
                              Preencher campos do zero.
                            </div>

                            <div className="mt-6 w-full max-w-xs">
                              <button
                                type="button"
                                onClick={handleManual}
                                disabled={busy || (modelTitle || "").trim().length < 3}
                                className="w-full h-12 rounded-xl font-extrabold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-60 disabled:cursor-not-allowed"
                              >
                                Preencher Manualmente
                              </button>

                              <div className="mt-2 text-[11px] text-slate-400">
                                Para criar manualmente, informe um título acima.
                              </div>

                              <div className="mt-3 text-[11px] text-slate-400">
                                Você poderá adicionar variáveis e escrever o modelo.
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Rodapé do step 1 */}
                      <div className="mt-10 max-w-2xl mx-auto">
                        <label className="text-xs font-bold text-slate-600 uppercase block mb-2">
                          Título do modelo
                        </label>

                        <input
                          value={modelTitle}
                          onChange={(e) => setModelTitle(e.target.value)}
                          className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-500"
                          placeholder="Ex: Procuração (meu modelo)"
                          disabled={busy}
                        />

                        {extractMsg && (
                          <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-3 text-sm text-orange-800">
                            {extractMsg}
                          </div>
                        )}

                        <div className="mt-3 text-[11px] text-slate-400 text-center">
                          Dica: para “vir igual ao Word”, use DOCX. PDF escaneado pode não ter
                          texto.
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ================= STEP 2 ================= */}
                {step === 2 && (
                  <div className="py-8 flex flex-col items-center justify-center text-center">
                    {/* ✅ Container “glass” opcional, combina com o modal */}
                    <div className="rounded-2xl bg-slate-50/70 backdrop-blur-sm p-6">
                      <div className="w-full max-w-sm mx-auto">
                        <div className="relative w-full aspect-[3/4] flex items-center justify-center">
                          {/* DOCUMENTO (base) */}
                          <Lottie
                            animationData={docAnim}
                            loop
                            autoplay
                            className="w-full h-full rounded-xl shadow-md"
                          />

                          {/* SCANNER (por cima) */}
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 text-base font-bold text-slate-800">
                      Escaneando documento…
                    </div>
                    <div className="text-sm text-slate-500 mt-1">
                      Extraindo conteúdo e detectando campos sugeridos.
                    </div>
                  </div>
                )}

                {/* ================= STEP 3 ================= */}
                {step === 3 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* LADO ESQUERDO */}
                    <div className="space-y-5">
                      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                        <div className="flex-1">
                          <label className="text-xs font-bold text-slate-600 uppercase block mb-2">
                            Título do modelo
                          </label>
                          <input
                            value={modelTitle}
                            onChange={(e) => setModelTitle(e.target.value)}
                            className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-500"
                            placeholder="Título do modelo"
                            disabled={busy}
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="px-4 py-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold flex items-center gap-2"
                            disabled={busy}
                          >
                            <ArrowLeft size={16} />
                            Voltar
                          </button>

                          <button
                            type="button"
                            onClick={toggleAll}
                            className="px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-bold"
                            disabled={busy || suggestions.length === 0}
                          >
                            Selecionar/Desmarcar todos
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                        <div className="text-sm text-slate-600">
                          Campos detectados: <b>{suggestions.length}</b> • Selecionados:{" "}
                          <b>{totalSelected}</b>{" "}
                          <span className="ml-2 text-xs text-slate-400">
                            ({mode === "html" ? "DOCX → HTML" : "Texto"})
                          </span>
                        </div>

                        <div className="relative w-full md:w-96">
                          <Search size={18} className="absolute left-3 top-3 text-slate-400" />
                          <input
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500 w-full bg-white"
                            placeholder="Buscar sugestão..."
                            disabled={busy}
                          />
                        </div>
                      </div>

                      <div className="max-h-[52vh] overflow-auto pr-1">
                        {suggestions.length === 0 ? (
                          <div className="rounded-2xl border border-slate-200 p-6 text-center text-slate-500">
                            Nenhuma sugestão retornada.
                            <div className="text-xs text-slate-400 mt-1">
                              Você ainda pode salvar o documento normalmente.
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {filteredSuggestions.map((r) => {
                              const idx = r._idx;
                              const checked = !!selected[idx];

                              return (
                                <div
                                  key={idx}
                                  className={
                                    "rounded-2xl border p-4 transition " +
                                    (checked
                                      ? "border-amber-300 bg-amber-50/40"
                                      : "border-slate-200 bg-white")
                                  }
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <button
                                      type="button"
                                      onClick={() => toggleOne(idx)}
                                      className="flex items-center gap-2 text-left"
                                      disabled={busy}
                                    >
                                      <span
                                        className={
                                          "inline-flex items-center justify-center w-6 h-6 rounded-lg border " +
                                          (checked
                                            ? "bg-amber-600 border-amber-600 text-white"
                                            : "bg-white border-slate-300 text-slate-500")
                                        }
                                      >
                                        ✓
                                      </span>

                                      <div>
                                        <div className="font-bold text-slate-800">
                                          {r.label || "Campo detectado"}
                                        </div>
                                        <div className="text-xs text-slate-500">
                                          {r.source ? `Fonte: ${r.source}` : ""}
                                          {r.confidence != null
                                            ? ` • Confiança: ${(r.confidence * 100).toFixed(0)}%`
                                            : ""}
                                        </div>
                                      </div>
                                    </button>

                                    <span className="text-xs font-bold text-slate-500 uppercase">
                                      {checked ? "vai aplicar" : "ignorar"}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                                    <div>
                                      <label className="text-xs font-bold text-slate-600 uppercase block mb-1">
                                        Valor detectado
                                      </label>
                                      <input
                                        value={r.valor_detectado || ""}
                                        onChange={(e) =>
                                          updateSuggestion(
                                            idx,
                                            "valor_detectado",
                                            e.target.value
                                          )
                                        }
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                                        disabled={busy || !checked}
                                      />
                                    </div>

                                    <div>
                                      <label className="text-xs font-bold text-slate-600 uppercase block mb-1">
                                        Variável
                                      </label>
                                      <input
                                        value={r.sugestao || ""}
                                        onChange={(e) =>
                                          updateSuggestion(idx, "sugestao", e.target.value)
                                        }
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                                        disabled={busy || !checked}
                                        placeholder="{{outorgante_nome}}"
                                      />
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => onClose && onClose()}
                          disabled={busy}
                          className="px-4 py-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold disabled:opacity-50"
                        >
                          Cancelar
                        </button>

                        <button
                          type="button"
                          onClick={handleFinish}
                          disabled={!canFinish}
                          className={
                            "px-5 py-3 rounded-xl font-bold text-white flex items-center gap-2 " +
                            (!canFinish
                              ? "bg-slate-400 cursor-not-allowed"
                              : "bg-slate-900 hover:bg-slate-800")
                          }
                        >
                          <CheckCircle2 size={18} />
                          Salvar e usar
                        </button>
                      </div>

                      {!busy && (modelTitle || "").trim().length < 3 && (
                        <p className="text-xs text-amber-600">
                          Informe um título (mínimo ~3 caracteres).
                        </p>
                      )}
                    </div>

                    {/* LADO DIREITO: Preview */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-bold text-slate-800">
                          Pré-visualização {mode === "html" ? "(HTML fiel)" : "(texto formatado)"}
                          {pdfBlob ? " • PDF disponível" : ""}
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowPreview((v) => !v)}
                          className="px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold flex items-center gap-2"
                        >
                          {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
                          {showPreview ? "Ocultar" : "Mostrar"}
                        </button>
                      </div>

                      {showPreview && (
                        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                          <div className="p-3 border-b text-xs text-slate-500 bg-slate-50">
                            {mode === "html"
                              ? "HTML extraído do DOCX (fonte principal)."
                              : "Preview do texto com parágrafos e justificado."}
                          </div>

                          <div className="p-4 max-h-[65vh] overflow-auto space-y-4">
                            {pdfBlob && (
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-slate-700 font-semibold">
                                  <FileText size={18} />
                                  Preview PDF (fiel ao DOCX)
                                </div>
                                <PDFPreview blob={pdfBlob} />
                                <div className="h-px bg-slate-200" />
                              </div>
                            )}

                            {mode === "html" ? (
                              <div
                                className="prose max-w-none prose-p:my-2 prose-h1:my-3 prose-h2:my-3"
                                dangerouslySetInnerHTML={{
                                  __html: previewHtml || rawHtml,
                                }}
                              />
                            ) : (
                              <div
                                className="prose max-w-none"
                                style={{ textAlign: "justify", lineHeight: "1.7" }}
                                dangerouslySetInnerHTML={{ __html: prettyTextHtml }}
                              />
                            )}
                          </div>
                        </div>
                      )}

                      <div className="text-xs text-slate-400">
                        plainText (IA) tem {cleanupExtractedText(plainText || "").length}{" "}
                        caracteres.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScannerFallback({ hint = "" }) {
  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-8">
      <div className="mx-auto w-20 h-20 rounded-full border-4 border-slate-300 border-t-slate-900 animate-spin" />
      <div className="mt-4 text-sm text-slate-600 font-semibold">Processando…</div>
      {!!hint && <div className="mt-1 text-xs text-slate-400">{hint}</div>}
    </div>
  );
}
