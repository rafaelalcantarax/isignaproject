import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { sendWhatsappCode, verifyWhatsapp, resendWhatsappCode } from "../../services/auth.services";
import { useCooldown } from "../../hooks/useCooldown";

function normalizePhoneBR(input = "") {
  let digits = String(input).replace(/\D/g, "");
  if (digits.length >= 10 && !digits.startsWith("55")) digits = "55" + digits;
  return digits;
}

export default function VerifyWhatsapp() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const { cooldown, start, canSend } = useCooldown("otp_wa_sent_at", 30);

  const email = state?.email || localStorage.getItem("pending_email") || "";
  const rawPhone = state?.phone || localStorage.getItem("pending_phone") || "";
  const phone = useMemo(() => normalizePhoneBR(rawPhone), [rawPhone]);

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentOnce, setSentOnce] = useState(false);
  const [error, setError] = useState("");

  const getErrMsg = (err, fallback) =>
    err?.message || err?.response?.data?.error || err?.response?.data?.message || fallback;

  const sendCode = async () => {
    setError("");

    if (!email) {
      setError("E-mail não encontrado. Volte e refaça o cadastro.");
      return;
    }

    if (!canSend) return;

    try {
      setSending(true);

      // ✅ CHAVE É EMAIL
      await sendWhatsappCode({ email });

      setSentOnce(true);
      start();
    } catch (err) {
      setError(getErrMsg(err, "Não foi possível enviar o código via WhatsApp."));
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (email) localStorage.setItem("pending_email", email);
    if (rawPhone) localStorage.setItem("pending_phone", rawPhone);

    sendCode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onConfirm = async (e) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("E-mail não encontrado. Volte e refaça o cadastro.");
      return;
    }
    if (code.trim().length < 4) {
      setError("Digite o código que chegou no seu WhatsApp.");
      return;
    }

    try {
      setLoading(true);

      // ✅ VERIFICA POR EMAIL + CODE
      await verifyWhatsapp({ email, code: code.trim() });

      navigate("/set-password", { state: { email, phone: rawPhone } });
    } catch (err) {
      setError(getErrMsg(err, "Código inválido ou expirado."));
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    if (!canSend || sending) return;
    setError("");

    if (!email) {
      setError("E-mail não encontrado. Volte e refaça o cadastro.");
      return;
    }

    try {
      setSending(true);

      // ✅ REENVIO POR EMAIL
      await resendWhatsappCode({ email });

      setSentOnce(true);
      start();
    } catch (err) {
      setError(getErrMsg(err, "Não foi possível reenviar o código."));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <h2 className="text-2xl font-extrabold text-slate-900 mb-2">
        Confirmar WhatsApp
      </h2>

      <p className="text-sm text-slate-600 mb-6">
        {sentOnce ? (
          <>
            Enviamos um código para{" "}
            <span className="font-semibold">{rawPhone || phone || "seu WhatsApp"}</span>
          </>
        ) : (
          <>
            {sending ? "Enviando código..." : "Vamos enviar um código para validar seu número."}
          </>
        )}
      </p>

      <form onSubmit={onConfirm} className="space-y-4">
        <input
          className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-400/100 text-center tracking-widest text-lg"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Código"
          inputMode="numeric"
        />

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl p-3">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-amber-400/100 hover:bg-amber-400/40 text-white font-bold py-3 transition disabled:opacity-60"
        >
          {loading ? "Validando..." : "Confirmar WhatsApp"}
        </button>

        <button
          type="button"
          disabled={sending || !canSend}
          className="w-full rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold py-3 transition disabled:opacity-60"
          onClick={onResend}
        >
          {sending
            ? "Reenviando..."
            : cooldown > 0
            ? `Reenviar código (${cooldown}s)`
            : "Reenviar código"}
        </button>

        
      </form>
    </>
  );
}
