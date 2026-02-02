import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../../services/auth.services";

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ email: "", password: "" });
  
  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const data = await login(form);

// ✅ JWT
if (data?.token) {
  localStorage.setItem("token", data.token);
}

// ✅ SALVAR USUÁRIO (ISSO QUE FALTAVA)
if (data?.user) {
  localStorage.setItem("user", JSON.stringify(data.user));
}

// ✅ sua rota do Dashboard é "/"
navigate("/app", { replace: true });

    } catch (err) {
      const msg =
        err?.response?.data?.error || // seu backend usa "error"
        err?.response?.data?.message ||
        "E-mail ou senha inválidos.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 className="text-2xl font-extrabold text-slate-900 mb-6">Login</h2>

      <form onSubmit={onSubmit} className="space-y-4">
        <input
          type="email"
          autoComplete="email"
          className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-400/100"
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          placeholder="E-mail"
        />

        <input
          type="password"
          autoComplete="current-password"
          className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-400/100"
          value={form.password}
          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          placeholder="Senha"
        />

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl p-3">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-amber-400/100 hover:bg-amber-400/70 text-white font-bold py-3 transition disabled:opacity-60"
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>

        <p className="text-sm text-slate-700 text-center">
          Não tem conta?{" "}
          <span
            className="text-amber-400/100 font-semibold cursor-pointer"
            onClick={() => navigate("/register")}
          >
            Criar conta
          </span>
        </p>
      </form>
    </>
  );
}
