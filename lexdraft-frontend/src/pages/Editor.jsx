// src/pages/Editor.jsx
import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { TEMPLATES as templates } from "../data/templates/templates";
import { ArrowLeft, Loader2, PenTool, Plus, Trash } from "lucide-react";
import { applyIfBlocks } from "../services/templateEngine";
import { api } from "../services/api"; // axios com JWT
import RichHtmlEditor from "../components/RichHtmlEditor";

const API_URL = "http://localhost:3001";

function onlyDigits(v = "") {
  return String(v).replace(/\D/g, "");
}

function maskCpfCnpj(value = "") {
  const digits = onlyDigits(value).slice(0, 14);

  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }

  return digits
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

/**
 * ✅ FIX CRÍTICO
 * Normaliza placeholders que foram "corrompidos" pelo contenteditable
 */
function normalizePlaceholdersInHtml(html = "") {
  const s = String(html || "");
  return s.replace(/{{[\s\S]*?}}/g, (token) => {
    const noTags = token
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/gi, " ")
      .replace(/\u200B/g, "");

    const key = noTags.replace(/{{|}}/g, "").replace(/\s+/g, " ").trim();

    if (!key) return token;
    if (key.startsWith("#") || key.startsWith("/") || key === "else") {
      return `{{${key}}}`;
    }

    return `{{${key}}}`;
  });
}

function extractKeysFromHtml(html = "") {
  const clean = normalizePlaceholdersInHtml(html);
  const matches = clean.match(/{{\s*[^}]+\s*}}/g) || [];
  return [
    ...new Set(
      matches
        .map((m) => m.replace(/{{|}}/g, "").trim())
        .filter(
          (k) => k && !k.startsWith("#") && !k.startsWith("/") && k !== "else"
        )
    ),
  ];
}

// aplica replacements simples no HTML (placeholders => valor ou [campo])
function applyReplacements(html, data) {
  let out = normalizePlaceholdersInHtml(html);
  const matches = out.match(/{{\s*[^}]+\s*}}/g) || [];

  matches.forEach((placeholder) => {
    const key = placeholder.replace(/{{|}}/g, "").trim();
    if (!key || key.startsWith("#") || key.startsWith("/") || key === "else")
      return;

    const value = data?.[key] ?? "";
    out = out.replaceAll(placeholder, value ? String(value) : `[${key}]`);
  });

  return out;
}

export default function Editor() {
  const { templateId } = useParams();
  const navigate = useNavigate();

  const isCustom = String(templateId || "").startsWith("custom:");
  const customId = isCustom ? String(templateId).replace("custom:", "") : null;

  const [template, setTemplate] = useState(null);
  const [customTemplateTitle, setCustomTemplateTitle] = useState("");
  const [formData, setFormData] = useState({});

  // ORIGINAL (com {{}}) e RENDER (com valores)
  const [baseHtml, setBaseHtml] = useState("");
  const [htmlPreview, setHtmlPreview] = useState("");

  const [visibleKeys, setVisibleKeys] = useState([]);

  const [assinantes, setAssinantes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingTemplate, setLoadingTemplate] = useState(true);

  // =========================
  // REQUIRED FIELDS
  // =========================
  const [requiredMap, setRequiredMap] = useState({});
  const [missingRequired, setMissingRequired] = useState([]);
  const [requiredLoaded, setRequiredLoaded] = useState(false);

  // system templates -> localStorage
  const storageKeyRequired = useMemo(
    () => `ld_required:${String(templateId || "")}`,
    [templateId]
  );

  // =========================
  // AUTOSAVE STATUS (custom)
  // =========================
  const [savingDraft, setSavingDraft] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [saveError, setSaveError] = useState("");

  // =========================
  // LOAD TEMPLATE (system ou custom)
  // =========================
  useEffect(() => {
    let mounted = true;

    const run = async () => {
      setLoadingTemplate(true);
      setMissingRequired([]);
      setRequiredLoaded(false);

      try {
        // CUSTOM (banco)
        if (isCustom && customId) {
          setTemplate(null);
          setFormData({});
          setVisibleKeys([]);

          const res = await api.get(`/user-templates/${customId}`);
          const data = res.data || {};
          if (!mounted) return;

          const content = normalizePlaceholdersInHtml(data?.content || "");

          setCustomTemplateTitle(data?.title || "Modelo Personalizado");
          setBaseHtml(content);

          const keys = extractKeysFromHtml(content);
          setVisibleKeys(keys);

          const req =
            data?.required_fields && typeof data.required_fields === "object"
              ? data.required_fields
              : {};
          setRequiredMap(req);

          setRequiredLoaded(true);
          return;
        }

        // SYSTEM (local)
        const t = templates.find((tmp) => tmp.id === templateId) || null;
        if (!mounted) return;

        setTemplate(t);
        setCustomTemplateTitle("");

        setFormData((prev) => ({
          ...prev,
          contratante_tipo: prev?.contratante_tipo || "pj",
          contratado_tipo: prev?.contratado_tipo || "pj",
          pagamento_tipo: prev?.pagamento_tipo || "fixo_unico",
        }));

        if (!t?.content) {
          setBaseHtml("");
          setHtmlPreview("");
          setVisibleKeys([]);
          setRequiredMap({});
          setRequiredLoaded(true);
          return;
        }

        const content = normalizePlaceholdersInHtml(t.content);
        setBaseHtml(content);

        const keys = extractKeysFromHtml(content);
        setVisibleKeys(keys);

        try {
          const raw = localStorage.getItem(storageKeyRequired);
          const parsed = raw ? JSON.parse(raw) : {};
          setRequiredMap(parsed && typeof parsed === "object" ? parsed : {});
        } catch {
          setRequiredMap({});
        } finally {
          setRequiredLoaded(true);
        }
      } catch (err) {
        console.error("Erro ao carregar template:", err);
        if (!mounted) return;

        setBaseHtml("");
        setHtmlPreview("");
        setCustomTemplateTitle("");
        setTemplate(null);
        setVisibleKeys([]);
        setRequiredMap({});
        setRequiredLoaded(true);

        alert(
          "Não foi possível carregar este modelo. Verifique se ele ainda existe."
        );
        navigate(-1);
      } finally {
        if (mounted) setLoadingTemplate(false);
      }
    };

    run();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateId]);

  // =========================
  // SYSTEM: persist required_fields no localStorage
  // =========================
  useEffect(() => {
    if (!requiredLoaded) return;
    if (isCustom) return;

    try {
      localStorage.setItem(
        storageKeyRequired,
        JSON.stringify(requiredMap || {})
      );
    } catch {}
  }, [requiredMap, requiredLoaded, isCustom, storageKeyRequired]);

  // =========================
  // CUSTOM: atualiza keys ao digitar + limpa formData
  // =========================
 // =========================
// ✅ ATUALIZA KEYS AO DIGITAR (CUSTOM + SYSTEM)
// =========================
useEffect(() => {
  // se o editor ainda não carregou nada, evita mexer
  if (!baseHtml) {
    setVisibleKeys([]);
    return;
  }

  const keys = extractKeysFromHtml(baseHtml);
  setVisibleKeys(keys);

  // ✅ só no custom a gente limpa formData quando uma key some
  if (!isCustom) return;

  setFormData((prev) => {
    const next = { ...prev };
    Object.keys(next).forEach((k) => {
      if (!keys.includes(k)) delete next[k];
    });
    return next;
  });
}, [baseHtml, isCustom]);

  // =========================
  // ✅ Flags de variação (pra #if no editor também)
  // =========================
  const activeIf = useMemo(() => {
    if (isCustom) return {}; // custom não usa #if (em geral), então não precisa

    return {
      // pagamento
      pagamento_fixo_unico: formData?.pagamento_tipo === "fixo_unico",
      pagamento_fixo_parcelado: formData?.pagamento_tipo === "fixo_parcelado",
      pagamento_mensal: formData?.pagamento_tipo === "mensal",
      pagamento_hora: formData?.pagamento_tipo === "hora",

      // tipos de parte
      contratante_tipo_pf: formData?.contratante_tipo === "pf",
      contratante_tipo_pj: formData?.contratante_tipo === "pj",
      contratante_tipo_ei: formData?.contratante_tipo === "ei",

      contratado_tipo_pf: formData?.contratado_tipo === "pf",
      contratado_tipo_pj: formData?.contratado_tipo === "pj",
      contratado_tipo_ei: formData?.contratado_tipo === "ei",

      // campos opcionais
      tem_contratante_nome_fantasia: !!formData?.contratante_nome_fantasia?.trim(),
      tem_contratado_nome_fantasia: !!formData?.contratado_nome_fantasia?.trim(),
    };
  }, [
    isCustom,
    formData?.pagamento_tipo,
    formData?.contratante_tipo,
    formData?.contratado_tipo,
    formData?.contratante_nome_fantasia,
    formData?.contratado_nome_fantasia,
  ]);

  // =========================
  // Preview (HTML FINAL PRA CRIAR CONTRATO)
  // =========================
  useEffect(() => {
    if (!baseHtml?.trim()) {
      setHtmlPreview("");
      return;
    }

    if (isCustom) {
      const rendered = applyReplacements(baseHtml, formData);
      setHtmlPreview(rendered);
      return;
    }

    let html = baseHtml;

    const ctx = { ...formData, ...activeIf };

    html = applyIfBlocks(html, ctx);
    html = applyReplacements(html, formData);

    setHtmlPreview(html);
  }, [baseHtml, formData, isCustom, activeIf]);

  // =========================
  // Keys filtradas (system) / sem filtro (custom)
  // =========================
  const allowedKeysForCurrentSelectionFixed = (keys) => {
    const tipoContratante = formData?.contratante_tipo || "pj";
    const tipoContratado = formData?.contratado_tipo || "pj";
    const pagamentoTipo = formData?.pagamento_tipo || "fixo_unico";

    const isContratantePJ = tipoContratante === "pj";
    const isContratanteEI = tipoContratante === "ei";
    const isContratantePF = tipoContratante === "pf";

    const isContratadoPJ = tipoContratado === "pj";
    const isContratadoEI = tipoContratado === "ei";
    const isContratadoPF = tipoContratado === "pf";

    const isFixoUnico = pagamentoTipo === "fixo_unico";
    const isFixoParcelado = pagamentoTipo === "fixo_parcelado";
    const isMensal = pagamentoTipo === "mensal";
    const isHora = pagamentoTipo === "hora";

    const keepGeneral = (k) => {
      const always = new Set([
        "servicos_descricao",
        "servicos_descricao_detalhada",
        "prazo_meses",
        "data_inicio",
        "forma_pagamento",
        "multa_percentual",
        "foro_local",
        "local_assinatura",
        "data_assinatura_extenso",
      ]);

      if (always.has(k)) return true;

      const generalPrefixes = [
        "servicos_",
        "prazo_",
        "data_",
        "multa_",
        "foro_",
        "local_",
      ];
      return generalPrefixes.some((p) => k.startsWith(p));
    };

    const isContratanteField = (k) => k.startsWith("contratante_");
    const isContratadoField = (k) => k.startsWith("contratado_");

    const allowedContratante = (k) => {
      if (!isContratanteField(k)) return true;
      if (isContratantePJ)
        return (
          !k.startsWith("contratante_pf_") && !k.startsWith("contratante_ei_")
        );
      if (isContratanteEI) return k.startsWith("contratante_ei_");
      if (isContratantePF) return k.startsWith("contratante_pf_");
      return true;
    };

    const allowedContratado = (k) => {
      if (!isContratadoField(k)) return true;
      if (isContratadoPJ)
        return (
          !k.startsWith("contratado_pf_") && !k.startsWith("contratado_ei_")
        );
      if (isContratadoEI) return k.startsWith("contratado_ei_");
      if (isContratadoPF) return k.startsWith("contratado_pf_");
      return true;
    };

    const allowedPagamento = (k) => {
      const pagamentoKeys = new Set([
        "valor_total",
        "valor_total_extenso",
        "vencimento_parcela_unica",
        "num_parcelas",
        "valor_parcela",
        "valor_parcela_extenso",
        "dia_pagamento_parcelas",
        "data_primeira_parcela",
        "valor_mensal",
        "valor_mensal_extenso",
        "dia_pagamento_mensal",
        "dia_pagamento_mensal_extenso",
        "valor_hora",
        "valor_hora_extenso",
        "dia_pagamento_horas",
        "dia_pagamento_horas_extenso",
      ]);

      if (!pagamentoKeys.has(k)) return true;

      if (isFixoUnico)
        return [
          "valor_total",
          "valor_total_extenso",
          "vencimento_parcela_unica",
        ].includes(k);

      if (isFixoParcelado) {
        return [
          "valor_total",
          "valor_total_extenso",
          "num_parcelas",
          "valor_parcela",
          "valor_parcela_extenso",
          "dia_pagamento_parcelas",
          "data_primeira_parcela",
        ].includes(k);
      }

      if (isMensal) {
        return [
          "valor_mensal",
          "valor_mensal_extenso",
          "dia_pagamento_mensal",
          "dia_pagamento_mensal_extenso",
        ].includes(k);
      }

      if (isHora) {
        return [
          "valor_hora",
          "valor_hora_extenso",
          "dia_pagamento_horas",
          "dia_pagamento_horas_extenso",
        ].includes(k);
      }

      return true;
    };

    return keys.filter((k) => {
      if (keepGeneral(k)) return true;
      if (!allowedContratante(k)) return false;
      if (!allowedContratado(k)) return false;
      if (!allowedPagamento(k)) return false;
      return true;
    });
  };

  // =========================
  // ✅ Passo 1 (posicionado perto do filteredKeys, como você pediu)
  // =========================
  const filteredKeys = useMemo(() => {
    if (isCustom) return visibleKeys;
    return allowedKeysForCurrentSelectionFixed(visibleKeys);
  }, [visibleKeys, isCustom, formData]);

  useEffect(() => {
    if (!requiredLoaded) return;

    setRequiredMap((prev) => {
      const next = { ...(prev || {}) };

      filteredKeys.forEach((k) => {
        if (typeof next[k] === "undefined") next[k] = false;
      });

      Object.keys(next).forEach((k) => {
        if (!filteredKeys.includes(k)) delete next[k];
      });

      return next;
    });
  }, [filteredKeys, requiredLoaded]);

  // =========================
  // ✅ CUSTOM AUTOSAVE (ÚNICO!)
  // =========================
  useEffect(() => {
    if (!isCustom) return;
    if (!customId) return;
    if (!requiredLoaded) return;

    const t = setTimeout(async () => {
      try {
        setSavingDraft(true);
        setSaveError("");

        await api.put(`/user-templates/${customId}`, {
          title: customTemplateTitle || "Modelo Personalizado",
          content: baseHtml || "",
          required_fields: requiredMap || {},
        });

        setLastSavedAt(new Date());
      } catch (err) {
        console.error("Autosave error:", err);
        setSaveError(
          err?.response?.data?.message ||
            err?.message ||
            "Falha ao salvar automaticamente."
        );
      } finally {
        setSavingDraft(false);
      }
    }, 700);

    return () => clearTimeout(t);
  }, [
    isCustom,
    customId,
    requiredLoaded,
    customTemplateTitle,
    baseHtml,
    requiredMap,
  ]);

  // =========================
  // Helpers: Required validation + bulk actions
  // =========================
  function isEmptyValue(v) {
    return !String(v ?? "").trim();
  }

  function validateRequiredNow() {
    const missing = filteredKeys.filter((k) => {
      if (!requiredMap?.[k]) return false;
      return isEmptyValue(formData?.[k]);
    });

    setMissingRequired(missing);
    return { ok: missing.length === 0, missing };
  }

  const markAllRequired = () => {
    setRequiredMap((prev) => {
      const next = { ...(prev || {}) };
      filteredKeys.forEach((k) => (next[k] = true));
      return next;
    });
  };

  const clearAllRequired = () => {
    setRequiredMap((prev) => {
      const next = { ...(prev || {}) };
      filteredKeys.forEach((k) => (next[k] = false));
      return next;
    });
  };

  // =========================
  // Signers
  // =========================
  const addSigner = () => {
    setAssinantes([
      ...assinantes,
      { nome: "", email: "", ddd: "81", telefone: "", cpf: "", tipo: "" },
    ]);
  };

  const updateSigner = (idx, field, value) => {
    const list = [...assinantes];
    list[idx][field] = value;
    setAssinantes(list);
  };

  const removeSigner = (idx) => {
    const list = [...assinantes];
    list.splice(idx, 1);
    setAssinantes(list);
  };

  // =========================
  // Create Contract
  // =========================
  const createContract = async () => {
    const v = validateRequiredNow();
    if (!v.ok) {
      alert(`Preencha os campos obrigatórios:\n\n- ${v.missing.join("\n- ")}`);
      return;
    }

    if (assinantes.length === 0) {
      alert("Adicione pelo menos 1 assinante.");
      return;
    }

    if (!htmlPreview?.trim()) {
      alert("O contrato está vazio. Escolha um template ou um modelo pessoal.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        titulo: isCustom
          ? customTemplateTitle || "Modelo Personalizado"
          : template?.title || "Contrato",
        variaveis: formData,
        html: htmlPreview,
        html_base: isCustom ? baseHtml : undefined,
        assinantes,
        required_fields: requiredMap,
      };

      const token = localStorage.getItem("token");

      const res = await fetch(`${API_URL}/contracts/create-with-signers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.error || data?.message || "Erro ao criar contrato");
      }

      const contratoId =
        data?.contratoId || data?.contractId || data?.contrato?.id;
      if (!contratoId)
        throw new Error("Contrato criado, mas não veio o ID na resposta.");

      navigate(`/contrato/${contratoId}`);
    } catch (err) {
      console.error(err);
      alert(err?.message || "Erro ao criar contrato.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingTemplate) return <div className="p-6">Carregando...</div>;

  const hasVariations =
    !!template &&
    (template?.content?.includes("{{#if contratante_tipo_") ||
      template?.content?.includes("[#if contratante_tipo_") ||
      template?.content?.includes("{{#if contratado_tipo_") ||
      template?.content?.includes("[#if contratado_tipo_") ||
      template?.content?.includes("{{#if pagamento_") ||
      template?.content?.includes("[#if pagamento_") ||
      template?.content?.includes("{{#if tem_") ||
      template?.content?.includes("[#if tem_"));

  return (
    <div className="h-screen flex flex-col bg-slate-100">
      {/* TOPBAR */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-slate-100 rounded-lg"
            title="Voltar"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="min-w-0">
            <div className="text-sm font-extrabold text-slate-800 truncate">
              {isCustom
                ? customTemplateTitle || "Modelo Personalizado"
                : template?.title || "Editar Contrato"}
            </div>

            <div className="text-xs text-slate-500 truncate">
              {isCustom ? "Modelos pessoais" : "Modelos do sistema"}
              {isCustom && (
                <>
                  {" "}
                  •{" "}
                  {savingDraft
                    ? "Salvando..."
                    : saveError
                    ? saveError
                    : lastSavedAt
                    ? `Salvo às ${lastSavedAt.toLocaleTimeString()}`
                    : "—"}
                </>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={createContract}
          disabled={loading}
          className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed text-white px-5 py-2 rounded-xl font-bold flex items-center gap-2 shadow-sm"
        >
          {loading ? <Loader2 className="animate-spin" /> : <PenTool size={18} />}
          {loading ? "Processando..." : "Criar"}
        </button>
      </header>

      {/* CONTEÚDO */}
      <main className="flex-1 overflow-hidden">
        <div className="h-full max-w-[1600px] mx-auto px-6 py-6">
          <div className="grid grid-cols-[420px_1fr] gap-6 h-full">
            {/* COLUNA ESQUERDA */}
            <aside className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
              <div className="p-5 border-b">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                    Campos do contrato
                  </h3>

                  {filteredKeys.length > 0 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={markAllRequired}
                        className="text-[11px] font-extrabold px-3 py-1 rounded-full border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100"
                        title="Marcar todos como obrigatórios"
                      >
                        Marcar todos
                      </button>
                      <button
                        type="button"
                        onClick={clearAllRequired}
                        className="text-[11px] font-extrabold px-3 py-1 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        title="Limpar obrigatórios"
                      >
                        Limpar
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-2 text-[11px] text-slate-500">
                  {isCustom
                    ? "Obrigatórios ficam salvos no banco por modelo."
                    : "Obrigatórios ficam salvos neste navegador."}
                </div>

                {missingRequired?.length > 0 && (
                  <div className="mt-3 text-[11px] font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                    Faltando obrigatórios: {missingRequired.length}
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                {!isCustom && hasVariations && (
                  <div className="space-y-3 p-4 rounded-xl border bg-slate-50">
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase block mb-1">
                        Tipo do Contratante
                      </label>
                      <select
                        className="w-full border border-slate-300 p-3 rounded-lg bg-white"
                        value={formData.contratante_tipo || "pj"}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            contratante_tipo: e.target.value,
                          }))
                        }
                      >
                        <option value="pj">CNPJ (Empresa)</option>
                        <option value="ei">Empresário Individual</option>
                        <option value="pf">CPF (Pessoa Física)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase block mb-1">
                        Tipo do Contratado
                      </label>
                      <select
                        className="w-full border border-slate-300 p-3 rounded-lg bg-white"
                        value={formData.contratado_tipo || "pj"}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            contratado_tipo: e.target.value,
                          }))
                        }
                      >
                        <option value="pj">CNPJ (Empresa)</option>
                        <option value="ei">Empresário Individual</option>
                        <option value="pf">CPF (Pessoa Física)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase block mb-1">
                        Forma de pagamento
                      </label>
                      <select
                        className="w-full border border-slate-300 p-3 rounded-lg bg-white"
                        value={formData.pagamento_tipo || "mensal"}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            pagamento_tipo: e.target.value,
                          }))
                        }
                      >
                        <option value="mensal">Mensal</option>
                        <option value="fixo_unico">Valor fixo (1x)</option>
                        <option value="fixo_parcelado">Valor fixo (parcelado)</option>
                        <option value="hora">Por hora</option>
                      </select>
                    </div>
                  </div>
                )}

                {filteredKeys.length === 0 && (
                  <div className="p-4 border border-dashed rounded-lg text-center text-slate-400">
                    Nenhum campo dinâmico encontrado neste modelo.
                  </div>
                )}

                {filteredKeys.map((key) => {
                  const isLongText =
                    key === "servicos_descricao_detalhada" ||
                    key.includes("descricao_detalhada") ||
                    key.includes("descricao") ||
                    key.includes("observacao");

                  const isRequired = !!requiredMap?.[key];
                  const isMissing =
                    isRequired && !String(formData?.[key] || "").trim();

                  return (
                    <div key={key}>
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <label className="text-xs font-bold text-slate-600 uppercase block">
                          {key.replace(/_/g, " ")}
                        </label>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-slate-500 select-none">
                            Obrigatório
                          </span>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={isRequired}
                            onClick={() =>
                              setRequiredMap((prev) => ({
                                ...(prev || {}),
                                [key]: !prev?.[key],
                              }))
                            }
                            className={
                              "relative inline-flex h-6 w-11 items-center rounded-full border transition-all focus:outline-none focus:ring-2 " +
                              (isRequired
                                ? "bg-orange-500 border-orange-500 focus:ring-orange-200"
                                : "bg-slate-200 border-slate-300 focus:ring-slate-200")
                            }
                          >
                            <span
                              className={
                                "inline-block h-5 w-5 transform rounded-full bg-white shadow transition-all " +
                                (isRequired ? "translate-x-5" : "translate-x-1")
                              }
                            />
                          </button>
                        </div>
                      </div>

                      {isLongText ? (
                        <textarea
                          className={
                            "w-full p-3 rounded-xl text-sm outline-none transition-all min-h-[120px] resize-y " +
                            "bg-slate-50 hover:border-orange-300 focus:bg-white focus:ring-2 " +
                            (isMissing
                              ? "border border-red-300 focus:border-red-400 focus:ring-red-200"
                              : "border border-slate-200 focus:border-orange-500 focus:ring-orange-200")
                          }
                          value={formData[key] || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, [key]: e.target.value })
                          }
                          placeholder="Digite o texto..."
                        />
                      ) : (
                        <input
                          className={
                            "w-full p-3 rounded-xl text-sm outline-none transition-all " +
                            "bg-slate-50 hover:border-orange-300 focus:bg-white focus:ring-2 " +
                            (isMissing
                              ? "border border-red-300 focus:border-red-400 focus:ring-red-200"
                              : "border border-slate-200 focus:border-orange-500 focus:ring-orange-200")
                          }
                          value={formData[key] || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, [key]: e.target.value })
                          }
                        />
                      )}

                      {isMissing && (
                        <div className="mt-1 text-[11px] font-semibold text-red-500">
                          Campo obrigatório
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* ASSINANTES */}
                <div className="pt-2">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                      Assinantes
                    </h3>

                    <button
                      onClick={addSigner}
                      className="flex items-center gap-1 text-blue-600 text-sm font-semibold"
                    >
                      <Plus size={16} /> Adicionar
                    </button>
                  </div>

                  {assinantes.length === 0 && (
                    <div className="p-4 border border-dashed rounded-lg text-center text-slate-400">
                      Nenhum assinante adicionado
                    </div>
                  )}

                  {assinantes.map((a, idx) => {
                    const isCnpj = [
                      "Empresa",
                      "RepresentanteLegal",
                      "SocioAdministrador",
                      "PrestadorServico",
                    ].includes(a.tipo);

                    return (
                      <div
                        key={idx}
                        className="border p-4 rounded-xl mb-4 bg-slate-50 relative"
                      >
                        <button
                          onClick={() => removeSigner(idx)}
                          className="absolute right-3 top-3 text-red-400 hover:text-red-600"
                        >
                          <Trash size={16} />
                        </button>

                        <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">
                          Assinante {idx + 1}
                        </h4>

                        <input
                          placeholder="Nome Completo"
                          value={a.nome}
                          onChange={(e) =>
                            updateSigner(idx, "nome", e.target.value)
                          }
                          className="w-full p-2 border rounded mb-2 bg-white"
                        />

                        <select
                          value={a.tipo || ""}
                          onChange={(e) =>
                            updateSigner(idx, "tipo", e.target.value)
                          }
                          className="w-full p-2 border rounded mb-2 bg-white"
                        >
                          <option value="">Selecione o tipo</option>
                          <option value="Conjuge">Cônjuge</option>
                          <option value="Locatario">Locatário</option>
                          <option value="Locador">Locador</option>
                          <option value="Credor">Credor</option>
                          <option value="Devedor">Devedor</option>
                          <option value="Fiador">Fiador</option>
                          <option value="Testemunha">Testemunha</option>
                          <option value="Vendedor">Vendedor</option>
                          <option value="Comprador">Comprador</option>
                          <option value="Procurador">Procurador</option>
                          <option value="Socio-Administrador">Sócio-Administrador</option>
                          <option value="Representante-Legal">Representante Legal</option>
                          <option value="Outorgante">Outorgante</option>
                          <option value="Outorgado">Outorgado</option>
                          <option value="Usufrutuario">Usufrutuário</option>
                          <option value="Cliente">Cliente</option>
                          <option value="Consumidor">Consumidor</option>
                          <option value="Prestador-de-Servico">Prestador de Serviço</option>
                          <option value="Contratante">Contratante</option>
                          <option value="Contratado">Contratado</option>
                          <option value="Cedente">Cedente</option>
                          <option value="Cessionaria">Cessionária</option>
                        </select>

                        <input
                          placeholder="E-mail"
                          value={a.email}
                          onChange={(e) =>
                            updateSigner(idx, "email", e.target.value)
                          }
                          className="w-full p-2 border rounded mb-3 bg-white"
                        />

                        <label className="text-xs font-bold text-slate-500 uppercase block mb-1">
                          WhatsApp
                        </label>

                        <div className="flex rounded-lg border border-slate-300 overflow-hidden mb-3 bg-white">
                          <div className="px-3 flex items-center bg-slate-100 text-slate-600 text-sm font-semibold">
                            +55
                          </div>

                          <select
                            value={a.ddd || "81"}
                            onChange={(e) =>
                              updateSigner(idx, "ddd", e.target.value)
                            }
                            className="px-2 bg-white outline-none border-l border-slate-300"
                          >
                            {["11", "21", "31", "41", "51", "61", "71", "81", "91"].map(
                              (ddd) => (
                                <option key={ddd} value={ddd}>
                                  {ddd}
                                </option>
                              )
                            )}
                          </select>

                          <input
                            placeholder="Número"
                            value={a.telefone || ""}
                            onChange={(e) =>
                              updateSigner(
                                idx,
                                "telefone",
                                onlyDigits(e.target.value).slice(0, 9)
                              )
                            }
                            className="flex-1 px-3 py-2 outline-none"
                            inputMode="numeric"
                          />
                        </div>

                        <label className="text-xs font-bold text-slate-500 uppercase block mb-1">
                          {isCnpj ? "CNPJ" : "CPF/CNPJ"}
                        </label>

                        <input
                          placeholder={isCnpj ? "00.000.000/0000-00" : "000.000.000-00"}
                          value={a.cpf || ""}
                          onChange={(e) =>
                            updateSigner(idx, "cpf", maskCpfCnpj(e.target.value))
                          }
                          className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                          inputMode="numeric"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* ✅ COLUNA DIREITA: SOMENTE MANUAL (sem preview) */}
            <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden h-full flex flex-col">
              <div className="p-5 border-b">
                <h3 className="text-sm font-extrabold text-slate-800">
                  Editor do modelo
                </h3>

                <div className="text-xs text-slate-500 mt-1 space-y-1">
                  <div>
                    • Crie variáveis assim: <b>{"{{campo}}"}</b> ou{" "}
                    <b>{"{{campo_campo}}"}</b>
                  </div>
                  <div>
                    • Para editar uma variável: <b>duplo clique</b>
                  </div>
                  <div>
                    • Para excluir: clique no <b>×</b>
                  </div>
                  {!isCustom && (
                    <div className="text-slate-400">
                      • Alterações no modelo do sistema não são salvas (só para este contrato)
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 bg-slate-50">
                <RichHtmlEditor
  value={baseHtml}
  activeIf={isCustom ? null : activeIf}
  onChange={(html) => {
    console.log("[Editor] onChange from editor:", html.slice(0, 120));
    setBaseHtml(html);
  }}
/>
 
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
  useEffect(() => {
  console.log("[Editor] baseHtml state:", (baseHtml || "").slice(0, 120));
}, [baseHtml]);

}

