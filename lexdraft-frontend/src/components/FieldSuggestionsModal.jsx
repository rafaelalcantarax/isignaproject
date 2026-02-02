// src/components/FieldSuggestionsModal.jsx
import { useEffect, useMemo, useState } from "react";
import { X, CheckSquare, Square, Wand2, Search } from "lucide-react";

function normalizeSuggestion(s) {
  const label = String(s?.label || "").trim();
  const sugestao = String(s?.sugestao || "").trim();
  const valor_detectado = String(s?.valor_detectado || "").trim();
  const confidence =
    typeof s?.confidence === "number" && Number.isFinite(s.confidence)
      ? s.confidence
      : null;

  return { label, sugestao, valor_detectado, confidence };
}

export default function FieldSuggestionsModal({
  open,
  onClose,
  suggestions = [],
  loading = false,
  onApply, // (selectedSuggestions[]) => void
  title = "Sugestões de campos dinâmicos",

  // ✅ novos (opcionais)
  showHeader = true,
  showFooter = true,
}) {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState({}); // { idx: true/false }

  useEffect(() => {
    if (!open) return;

    const normalized = (suggestions || []).map(normalizeSuggestion);
    setRows(normalized);

    // seleciona por padrão os mais confiáveis (>= 0.6) OU todos se não tiver confidence
    const sel = {};
    normalized.forEach((s, idx) => {
      if (s.confidence == null) sel[idx] = true;
      else sel[idx] = s.confidence >= 0.6;
    });
    setSelected(sel);

    setQ("");
  }, [open, suggestions]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose && onClose();
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const term = (q || "").trim().toLowerCase();
    if (!term) return rows.map((r, idx) => ({ ...r, _idx: idx }));

    return rows
      .map((r, idx) => ({ ...r, _idx: idx }))
      .filter((r) => {
        const blob = `${r.label} ${r.sugestao} ${r.valor_detectado}`.toLowerCase();
        return blob.includes(term);
      });
  }, [rows, q]);

  const totalSelected = useMemo(() => {
    return Object.values(selected).filter(Boolean).length;
  }, [selected]);

  const allChecked = useMemo(() => {
    if (!rows.length) return false;
    return rows.every((_, idx) => selected[idx]);
  }, [rows, selected]);

  const toggleAll = () => {
    const next = {};
    rows.forEach((_, idx) => (next[idx] = !allChecked));
    setSelected(next);
  };

  const toggleOne = (idx) => {
    setSelected((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const updateRow = (idx, field, value) => {
    setRows((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const handleApply = () => {
    const selectedRows = rows
      .map((r, idx) => ({ ...r, _idx: idx }))
      .filter((r) => selected[r._idx])
      .map(({ _idx, ...rest }) => rest)
      .filter((r) => r.sugestao && r.valor_detectado);

    onApply && onApply(selectedRows);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[999]">
      {/* Backdrop */}
      <button
        type="button"
        onClick={() => (!loading ? onClose && onClose() : null)}
        className="absolute inset-0 bg-black/40"
        aria-label="Fechar"
      />

      {/* Modal */}
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="w-full max-w-4xl rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden">
          {/* Header */}
          {showHeader && (
            <div className="p-5 border-b flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Wand2 size={18} className="text-amber-600" />
                  {title}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Selecione o que faz sentido. Você pode ajustar o nome da variável antes de aplicar.
                </p>
              </div>

              <button
                type="button"
                onClick={() => (!loading ? onClose && onClose() : null)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 disabled:opacity-50"
                disabled={loading}
                aria-label="Fechar"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Controls */}
          <div className="p-5 border-b bg-slate-50 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleAll}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-sm font-bold flex items-center gap-2"
                disabled={loading || rows.length === 0}
              >
                {allChecked ? <CheckSquare size={16} /> : <Square size={16} />}
                {allChecked ? "Desmarcar todos" : "Selecionar todos"}
              </button>

              <span className="text-sm text-slate-600">
                Selecionados: <b>{totalSelected}</b>
              </span>
            </div>

            <div className="relative">
              <Search size={18} className="absolute left-3 top-3 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500 w-full md:w-80 bg-white"
                placeholder="Buscar sugestão..."
                disabled={loading}
              />
            </div>
          </div>

          {/* Content */}
          <div className="p-5 max-h-[60vh] overflow-auto">
            {rows.length === 0 ? (
              <div className="text-center py-10 text-slate-500">
                Nenhuma sugestão retornou da IA.
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((r) => {
                  const idx = r._idx;
                  const checked = !!selected[idx];

                  return (
                    <div
                      key={idx}
                      className={
                        "rounded-2xl border p-4 transition " +
                        (checked ? "border-amber-300 bg-amber-50/40" : "border-slate-200 bg-white")
                      }
                    >
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => toggleOne(idx)}
                          className="flex items-center gap-2 text-left"
                          disabled={loading}
                        >
                          {checked ? (
                            <CheckSquare className="text-amber-600" size={18} />
                          ) : (
                            <Square className="text-slate-400" size={18} />
                          )}

                          <div>
                            <div className="font-bold text-slate-800">
                              {r.label || "Campo detectado"}
                            </div>
                            <div className="text-xs text-slate-500">
                              {r.confidence != null
                                ? `Confiança: ${(r.confidence * 100).toFixed(0)}%`
                                : "Confiança: —"}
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
                            onChange={(e) => updateRow(idx, "valor_detectado", e.target.value)}
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                            disabled={loading || !checked}
                          />
                          <p className="text-[11px] text-slate-400 mt-1">
                            Dica: mantenha exatamente como aparece no contrato.
                          </p>
                        </div>

                        <div>
                          <label className="text-xs font-bold text-slate-600 uppercase block mb-1">
                            Variável (placeholder)
                          </label>
                          <input
                            value={r.sugestao || ""}
                            onChange={(e) => updateRow(idx, "sugestao", e.target.value)}
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                            disabled={loading || !checked}
                            placeholder="{{contratante_nome}}"
                          />
                          <p className="text-[11px] text-slate-400 mt-1">
                            Formato recomendado: <b>{"{{snake_case}}"}</b>
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {showFooter && (
            <div className="p-5 border-t bg-slate-50 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => (!loading ? onClose && onClose() : null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold disabled:opacity-50"
                disabled={loading}
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleApply}
                disabled={loading || totalSelected === 0}
                className={
                  "px-5 py-2 rounded-xl font-bold text-white " +
                  (loading || totalSelected === 0
                    ? "bg-slate-400 cursor-not-allowed"
                    : "bg-slate-900 hover:bg-slate-800")
                }
              >
                Aplicar {totalSelected ? `(${totalSelected})` : ""}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
