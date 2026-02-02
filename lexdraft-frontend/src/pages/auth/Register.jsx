import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { registerUser } from "../../services/auth.services";

const DDD_LIST = [
  "11","12","13","14","15","16","17","18","19",
  "21","22","24","27","28",
  "31","32","33","34","35","37","38",
  "41","42","43","44","45","46",
  "47","48","49",
  "51","53","54","55",
  "61",
  "62","64",
  "63",
  "65","66",
  "67",
  "68",
  "69",
  "71","73","74","75","77",
  "79",
  "81","82","83","84","85","86","87","88","89",
  "91","92","93","94",
  "95",
  "96",
  "97",
  "98","99"
];

function onlyDigits(v) {
  return String(v || "").replace(/\D/g, "");
}

function isEmailValid(email = "") {
  const e = String(email || "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(e);
}

function isValidCPF(cpfRaw = "") {
  const cpf = onlyDigits(cpfRaw);
  if (cpf.length !== 11) return false;
  if (/^(\d)\1+$/.test(cpf)) return false;

  const calc = (base, factor) => {
    let sum = 0;
    for (let i = 0; i < base.length; i++) sum += Number(base[i]) * (factor - i);
    const mod = sum % 11;
    return mod < 2 ? 0 : 11 - mod;
  };

  const d1 = calc(cpf.slice(0, 9), 10);
  const d2 = calc(cpf.slice(0, 10), 11);
  return d1 === Number(cpf[9]) && d2 === Number(cpf[10]);
}

function isValidCNPJ(cnpjRaw = "") {
  const cnpj = onlyDigits(cnpjRaw);
  if (cnpj.length !== 14) return false;
  if (/^(\d)\1+$/.test(cnpj)) return false;

  const calc = (base, weights) => {
    let sum = 0;
    for (let i = 0; i < base.length; i++) sum += Number(base[i]) * weights[i];
    const mod = sum % 11;
    return mod < 2 ? 0 : 11 - mod;
  };

  const w1 = [5,4,3,2,9,8,7,6,5,4,3,2];
  const w2 = [6,5,4,3,2,9,8,7,6,5,4,3,2];

  const d1 = calc(cnpj.slice(0, 12), w1);
  const d2 = calc(cnpj.slice(0, 13), w2);

  return d1 === Number(cnpj[12]) && d2 === Number(cnpj[13]);
}

function validateCpfCnpj(value = "") {
  const d = onlyDigits(value);
  if (d.length <= 11) return isValidCPF(d);
  return isValidCNPJ(d);
}

function formatCpfCnpj(value) {
  const v = onlyDigits(value).slice(0, 14);

  if (v.length <= 11) {
    const p1 = v.slice(0, 3);
    const p2 = v.slice(3, 6);
    const p3 = v.slice(6, 9);
    const p4 = v.slice(9, 11);

    if (v.length <= 3) return p1;
    if (v.length <= 6) return `${p1}.${p2}`;
    if (v.length <= 9) return `${p1}.${p2}.${p3}`;
    return `${p1}.${p2}.${p3}-${p4}`;
  }

  const p1 = v.slice(0, 2);
  const p2 = v.slice(2, 5);
  const p3 = v.slice(5, 8);
  const p4 = v.slice(8, 12);
  const p5 = v.slice(12, 14);

  if (v.length <= 2) return p1;
  if (v.length <= 5) return `${p1}.${p2}`;
  if (v.length <= 8) return `${p1}.${p2}.${p3}`;
  if (v.length <= 12) return `${p1}.${p2}.${p3}/${p4}`;
  return `${p1}.${p2}.${p3}/${p4}-${p5}`;
}

function formatPhoneNumberBR(value) {
  const v = onlyDigits(value).slice(0, 9);
  if (v.length > 4) return `${v.slice(0, 5)}-${v.slice(5)}`;
  return v;
}

function parseRegisterError(err) {
  const status = err?.response?.status;
  const data = err?.response?.data || {};
  const rawMsg = String(data?.message || data?.error || err?.message || "").trim();

  if (rawMsg) {
    const m = rawMsg.toLowerCase();

    if (m.includes("cpf") && m.includes("inv")) return "CPF inválido. Confira e tente novamente.";
    if (m.includes("cnpj") && m.includes("inv")) return "CNPJ inválido. Confira e tente novamente.";
    if (m.includes("email") && (m.includes("exist") || m.includes("cadastr"))) return "Este e-mail já está cadastrado. Tente fazer login.";
    if ((m.includes("whatsapp") || m.includes("telefone") || m.includes("phone")) && (m.includes("exist") || m.includes("cadastr")))
      return "Este WhatsApp já está cadastrado. Tente fazer login.";
    if ((m.includes("cpf") || m.includes("cnpj")) && (m.includes("exist") || m.includes("cadastr")))
      return "Este CPF/CNPJ já está cadastrado. Tente fazer login.";

    return rawMsg;
  }

  if (status === 409) return "Já existe um cadastro com esses dados.";
  if (status === 400) return "Dados inválidos. Verifique os campos e tente novamente.";
  if (status === 429) return "Muitas tentativas. Aguarde um pouco e tente novamente.";

  return "Não foi possível iniciar o cadastro. Tente novamente.";
}

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    cpfCnpj: "",
    ddd: "81",
    phoneNumber: "",
    source: "",
  });

  const [loading, setLoading] = useState(false);

  const phoneE164 = useMemo(() => {
    const ddd = onlyDigits(form.ddd);
    const num = onlyDigits(form.phoneNumber);
    return `55${ddd}${num}`;
  }, [form.ddd, form.phoneNumber]);

  const fail = (msg) => {
    toast.error(msg);
    return false;
  };

  const onSubmit = async () => {
    if (loading) return;

    const name = form.name.trim();
    const email = form.email.trim();
    const cpfCnpjDigits = onlyDigits(form.cpfCnpj);
    const dddDigits = onlyDigits(form.ddd);
    const phoneDigits = onlyDigits(form.phoneNumber);

    if (!name) return fail("Informe seu nome completo.");
    if (!email) return fail("Informe seu e-mail.");
    if (!isEmailValid(email)) return fail("E-mail inválido. Confira e tente novamente.");

    if (!cpfCnpjDigits) return fail("Informe seu CPF ou CNPJ.");
    if (![11, 14].includes(cpfCnpjDigits.length)) return fail("CPF/CNPJ incompleto. Confira e tente novamente.");
    if (!validateCpfCnpj(cpfCnpjDigits)) return fail("CPF/CNPJ inválido. Confira e tente novamente.");

    if (!dddDigits) return fail("Selecione o DDD.");
    if (phoneDigits.length < 8) return fail("Informe um número de WhatsApp válido.");

    try {
      setLoading(true);

      await registerUser({
        name,
        email,
        cpfCnpj: cpfCnpjDigits,
        phone: phoneE164,
        howFound: form.source || null,
      });

      toast.success("Dados validados! Enviamos um token para seu e-mail.");

      localStorage.setItem("pending_email", email);
      localStorage.setItem("pending_phone", phoneE164);
      localStorage.setItem("pending_how_found", form.source || "");
      localStorage.setItem("pending_cpfCnpj", cpfCnpjDigits);

      // ✅ NOVO: marca o envio pra liberar “Reenviar” nas telas verify (30s)
      const now = Date.now();
      localStorage.setItem("otp_email_sent_at", String(now));
      localStorage.setItem("otp_wa_sent_at", String(now));

      navigate("/verify-email", { state: { email, phone: phoneE164 } });
    } catch (err) {
      toast.error(parseRegisterError(err));
    } finally {
      setLoading(false);
    }
  };

  const FOCUS_RING = "focus:ring-2 focus:ring-amber-400/100";

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/100 flex items-center justify-center">
          <span className="text-amber-400/100 font-bold">●</span>
        </div>
        <div>
          <div className="text-lg font-extrabold text-slate-900">ISigna</div>
          <div className="text-slate-400 text-sm -mt-0.5">Iniciar Cadastro</div>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm font-semibold text-slate-700">Nome Completo</label>
          <input
            className={`mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:outline-none ${FOCUS_RING}`}
            placeholder="Seu nome"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">Seu melhor e-mail</label>
          <input
            className={`mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:outline-none ${FOCUS_RING}`}
            placeholder="voce@email.com"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          />
          <p className="mt-2 text-xs text-slate-500">
            *Enviaremos um token no seu e-mail para validar seu cadastro
          </p>
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">CPF / CNPJ</label>
          <input
            className={`mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:outline-none ${FOCUS_RING}`}
            placeholder="000.000.000-00 ou 00.000.000/0000-00"
            value={form.cpfCnpj}
            onChange={(e) => setForm((p) => ({ ...p, cpfCnpj: formatCpfCnpj(e.target.value) }))}
          />
          <p className="mt-2 text-xs text-slate-500">
            *Necessário para gerar cobranças (PIX/Cartão)
          </p>
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">WhatsApp</label>

          <div className="mt-2 flex items-stretch w-full rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-amber-400/100">
            <div className="px-4 flex items-center bg-slate-50 text-slate-700 font-semibold border-r border-slate-200">
              +55
            </div>

            <select
              className="px-3 bg-white outline-none border-r border-slate-200 text-slate-700"
              value={form.ddd}
              onChange={(e) => setForm((p) => ({ ...p, ddd: e.target.value }))}
            >
              {DDD_LIST.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <input
              className="flex-1 px-4 py-3 outline-none"
              placeholder="9xxxx-xxxx"
              value={form.phoneNumber}
              onChange={(e) => setForm((p) => ({ ...p, phoneNumber: formatPhoneNumberBR(e.target.value) }))}
            />
          </div>

          <p className="mt-2 text-xs text-slate-500">
            *Enviaremos um código via WhatsApp para validar seu número
          </p>
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">Como nos conheceu</label>
          <select
            className={`mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 bg-white outline-none focus:outline-none ${FOCUS_RING}`}
            value={form.source}
            onChange={(e) => setForm((p) => ({ ...p, source: e.target.value }))}
          >
            <option value="">Como nos conheceu</option>
            <option value="assinando">Assinando um contrato</option>
            <option value="indicacao">Indicação</option>
            <option value="instagram">Anúncio no Instagram</option>
            <option value="google">Busca no Google</option>
            <option value="outro">Outro</option>
          </select>
        </div>

        <button
          type="button"
          disabled={loading}
          className="mt-3 w-full rounded-xl bg-amber-400/100 text-white py-3 font-bold hover:bg-amber-400/40 transition disabled:opacity-60"
          onClick={onSubmit}
        >
          {loading ? "Enviando..." : "Validar meus dados"}
        </button>

        <p className="text-sm text-slate-600 text-center mt-4">
          Já tem um cadastro?{" "}
          <button
            type="button"
            className="text-amber-400/100 font-semibold hover:underline"
            onClick={() => navigate("/login")}
          >
            Acesse sua conta.
          </button>
        </p>
      </div>
    </div>
  );
}
