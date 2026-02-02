import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { verifyEmail, resendEmailCode } from "../../services/auth.services";
import { useCooldown } from "../../hooks/useCooldown";

export default function VerifyEmail() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const email = state?.email || localStorage.getItem("pending_email") || "";
  const phone = state?.phone || localStorage.getItem("pending_phone") || "";

  const { cooldown, start, canSend } = useCooldown("otp_email_sent_at", 30);

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (email) localStorage.setItem("pending_email", email);
    if (phone) localStorage.setItem("pending_phone", phone);
  }, [email, phone]);

  const onConfirm = async (e) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("E-mail não encontrado. Volte e refaça o cadastro.");
      return;
    }
    if (code.trim().length < 4) {
      setError("Digite o código que chegou no seu e-mail.");
      return;
    }

    try {
      setLoading(true);
      await verifyEmail({ email, code: code.trim() });
      navigate("/verify-whatsapp", { state: { email, phone } });
    } catch (err) {
      setError(err?.message || "Código inválido ou expirado.");
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    if (!canSend || resending) return;
    setError("");

    if (!email) {
      setError("E-mail não encontrado. Volte e refaça o cadastro.");
      return;
    }

    try {
      setResending(true);
      await resendEmailCode({ email });
      toast.success("Código reenviado para seu e-mail.");
      start();
    } catch (err) {
      setError(err?.message || "Não foi possível reenviar agora.");
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Confirmar e-mail</h2>

      <p className="text-sm text-slate-600 mb-6">
        Digite o código enviado para{" "}
        <span className="font-semibold">{email || "seu e-mail"}</span>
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
          {loading ? "Validando..." : "Confirmar e-mail"}
        </button>

        {/* ✅ BOTÃO REENVIAR (NÃO SOME) */}
        <button
          type="button"
          disabled={!canSend || resending}
          className="w-full rounded-xl border border-amber-400/30 hover:bg-amber-400/40 text-slate-800 font-bold py-3 transition disabled:opacity-60"
          onClick={onResend}
        >
          {resending
            ? "Reenviando..."
            : cooldown > 0
            ? `Reenviar e-mail (${cooldown}s)`
            : "Reenviar e-mail"}
        </button>

        <button
          type="button"
          className="w-full rounded-xl border border-amber-400/30 hover:bg-amber-400/30 text-slate-800 font-bold py-3 transition"
          onClick={() => navigate("/register")}
        >
          Voltar
        </button>
      </form>
    </>
  );
}
