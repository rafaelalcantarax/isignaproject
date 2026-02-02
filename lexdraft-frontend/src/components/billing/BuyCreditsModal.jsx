import React, { useMemo, useState } from "react";
import { createPixCredits } from "../../services/billing.service";

const PACKAGES = [
  { credits: 10, price: 29.9 },
  { credits: 30, price: 69.9 },
  { credits: 100, price: 189.9 },
];

export default function BuyCreditsModal({ open, onClose, onSuccess }) {
  const [selected, setSelected] = useState(30);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [pixData, setPixData] = useState(null);

  const selectedPkg = useMemo(
    () => PACKAGES.find((p) => p.credits === selected),
    [selected]
  );

  if (!open) return null;

  const startPix = async () => {
    setErr("");
    setLoading(true);
    try {
      const data = await createPixCredits(selected);
      setPixData(data);

      // opcional: notificar tela pai que gerou cobrança (não é crédito ainda!)
      onSuccess?.(data);
    } catch (e) {
      const msg =
        e?.response?.data?.error ||
        e?.message ||
        "Erro ao gerar cobrança PIX.";
      setErr(msg);
    } finally {
      setLoading(false);
    }
  };

  const copyPayload = async () => {
    try {
      await navigator.clipboard.writeText(pixData?.pix?.payload || "");
    } catch {
      // fallback silencioso
    }
  };

  const reset = () => {
    setPixData(null);
    setErr("");
    setLoading(false);
  };

  const close = () => {
    reset();
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-50">
      {/* overlay */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={close}
      />

      {/* modal */}
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Comprar créditos
              </h2>
              <p className="text-slate-500 text-sm">
                1 crédito = 1 documento gerado
              </p>
            </div>

            <button
              onClick={close}
              className="px-3 py-2 rounded-xl hover:bg-slate-100 text-slate-700"
            >
              ✕
            </button>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* esquerda: pacotes */}
            <div className="space-y-3">
              <div className="text-sm font-bold text-slate-700">
                Escolha um pacote
              </div>

              {PACKAGES.map((p) => (
                <button
                  key={p.credits}
                  onClick={() => setSelected(p.credits)}
                  className={`w-full text-left border rounded-2xl p-4 transition ${
                    selected === p.credits
                      ? "border-amber-400 ring-2 ring-amber-200"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-slate-900">
                      {p.credits} créditos
                    </div>
                    <div className="font-extrabold text-slate-900">
                      R$ {p.price.toFixed(2).replace(".", ",")}
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Ideal para {p.credits} documentos
                  </div>
                </button>
              ))}

              {!pixData && (
                <button
                  onClick={startPix}
                  disabled={loading}
                  className="w-full mt-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-900 font-extrabold py-3 transition disabled:opacity-60"
                >
                  {loading ? "Gerando PIX..." : "Pagar com PIX"}
                </button>
              )}

              {err && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl p-3">
                  {err}
                </div>
              )}

              <div className="text-xs text-slate-500">
                Ao confirmar o pagamento, os créditos entram automaticamente.
              </div>
            </div>

            {/* direita: QR */}
            <div className="border border-slate-200 rounded-2xl p-4">
              {!pixData ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="text-slate-700 font-bold">
                    QR Code aparecerá aqui
                  </div>
                  <div className="text-slate-500 text-sm mt-1">
                    Selecione um pacote e clique em “Pagar com PIX”.
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        PIX gerado
                      </div>
                      <div className="text-xs text-slate-500">
                        Pacote: {pixData.credits} créditos • R$ {pixData.value?.toFixed(2)?.replace(".", ",")}
                      </div>
                    </div>

                    {pixData.invoiceUrl && (
                      <a
                        href={pixData.invoiceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-bold text-amber-700 hover:underline"
                      >
                        Abrir fatura
                      </a>
                    )}
                  </div>

                  {pixData?.pix?.encodedImage && (
                    <img
                      alt="QR Code PIX"
                      className="w-full max-w-xs mx-auto rounded-xl border"
                      src={`data:image/png;base64,${pixData.pix.encodedImage}`}
                    />
                  )}

                  <div className="text-xs font-bold text-slate-700">
                    Copia e cola
                  </div>
                  <textarea
                    readOnly
                    value={pixData?.pix?.payload || ""}
                    className="w-full h-24 text-xs p-3 rounded-xl border border-slate-200 bg-slate-50"
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={copyPayload}
                      className="flex-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 text-sm"
                    >
                      Copiar código
                    </button>
                    <button
                      onClick={reset}
                      className="rounded-xl border border-slate-200 hover:bg-slate-50 px-4 text-sm font-bold"
                    >
                      Novo PIX
                    </button>
                  </div>

                  <div className="text-xs text-slate-500">
                    Após pagar, volte para esta tela. Vamos atualizar seus créditos automaticamente no próximo passo.
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="p-6 border-t border-slate-100 flex justify-end gap-2">
            <button
              onClick={close}
              className="rounded-xl border border-slate-200 hover:bg-slate-50 px-4 py-2 font-bold text-sm"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
