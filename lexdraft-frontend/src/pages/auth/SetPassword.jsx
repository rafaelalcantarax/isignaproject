import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { setPassword } from "../../services/auth.services";

export default function SetPassword() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const email = state?.email || "";

  const [password, setPass] = useState("");
  const [password2, setPass2] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("E-mail não encontrado. Volte e refaça o cadastro.");
      return;
    }
    if (password.length < 6) {
      setError("Sua senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (password !== password2) {
      setError("As senhas não conferem.");
      return;
    }

    try {
      setLoading(true);
      await setPassword({ email, password });
      navigate("/login", { state: { email } });
    } catch (err) {
      const msg =
        err?.message?.data?.error ||
        err?.message?.data?.message ||
        "Não foi possível criar a senha.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 className="text-2xl font-extrabold text-slate-900 mb-6">Criar senha</h2>

      <form onSubmit={onSubmit} className="space-y-4">
        <input
          type="password"
          className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-400/100"
          value={password}
          onChange={(e) => setPass(e.target.value)}
          placeholder="Senha"
        />

        <input
          type="password"
          className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-400/100"
          value={password2}
          onChange={(e) => setPass2(e.target.value)}
          placeholder="Confirmar senha"
        />

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl p-3">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-amber-400/100 hover:bg-amber-400/30 text-white font-bold py-3 transition disabled:opacity-60"
        >
          {loading ? "Salvando..." : "Criar conta"}
        </button>
      </form>
    </>
  );
}
