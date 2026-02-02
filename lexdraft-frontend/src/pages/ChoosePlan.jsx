// src/pages/ChoosePlan.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Loader2, X } from "lucide-react";

const API_URL = "http://localhost:3001";

function hasActiveAccess(user) {
  if (!user) return false;
  if (user.confirmed) return true;

  const planCredits = Number(user.planCredits || 0);
  const oneOffCredits = Number(user.oneOffCredits || 0);
  const credits = Number(user.credits || 0);
  const creditsTotal = Number(user.creditsTotal || 0);

  return planCredits > 0 || oneOffCredits > 0 || credits > 0 || creditsTotal > 0;
}

function onlyDigits(v = "") {
  return String(v).replace(/\D/g, "");
}

// ---- MÁSCARAS ----
function maskCardNumber(value = "") {
  const digits = onlyDigits(value).slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function maskExpiry(value = "") {
  const digits = onlyDigits(value).slice(0, 4); // MMYY
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function maskCep(value = "") {
  const digits = onlyDigits(value).slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

function maskPhone(value = "") {
  const d = onlyDigits(value).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function maskUF(value = "") {
  return String(value || "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 2);
}

// heurística simples pra detectar “pendência” (mensagem do backend)
function looksLikePending(msg = "") {
  const s = String(msg || "").toLowerCase();
  return (
    s.includes("pendente") ||
    s.includes("pending") ||
    s.includes("aguarde") ||
    s.includes("em aberto") ||
    s.includes("já existe") ||
    s.includes("ja existe")
  );
}

export default function ChoosePlan() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [me, setMe] = useState(null);
  const [loadingMe, setLoadingMe] = useState(true);

  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");

  // ✅ TOAST
  const [toast, setToast] = useState({ open: false, type: "error", message: "" });
  const toastTimerRef = useRef(null);

  const showToast = (message, type = "error") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ open: true, type, message });
    toastTimerRef.current = setTimeout(() => {
      setToast({ open: false, type: "error", message: "" });
    }, 3500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // PIX UI
  const [pixData, setPixData] = useState(null);
  const [invoiceUrl, setInvoiceUrl] = useState("");
  const [paymentMeta, setPaymentMeta] = useState(null);

  // ✅ “tentar de novo”
  // - PIX: mostrar botão “Gerar novo PIX” quando polling estourar (pendente demais)
  const [pollTimedOut, setPollTimedOut] = useState(false);
  // - CARD: se backend respondeu pendente, oferecer botão “Cancelar pendência e tentar de novo”
  const [pendingRetry, setPendingRetry] = useState(null); // { kind:'SUB_CARD', plan:'PRO'|'PREMIUM' }

  // Modal cartão
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [cardMode, setCardMode] = useState(null);

  const [cardForm, setCardForm] = useState({
    holderName: "",
    holderCpfCnpj: "",
    holderEmail: "",
    holderPhone: "",

    holderCep: "",
    holderAddress: "",
    holderAddressNumber: "",
    holderProvince: "",
    holderCity: "",
    holderState: "",
    holderComplement: "",

    number: "",
    expiry: "",
    ccv: "",
  });

  // ✅ evita polling duplicado + abort no unmount
  const pollRef = useRef({ running: false, abort: false });

  // ✅ (3) UI do polling (ref não re-renderiza)
  const [isPolling, setIsPolling] = useState(false);

  // ✅ detecta localhost (fallback dev)
  const isLocalhost =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

  // ✅ busca /auth/me reutilizável (pra revalidar após pagamento)
  const fetchMe = async () => {
    try {
      if (!token) return null;

      const res = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) return null;
      const data = await res.json().catch(() => ({}));
      return data.user || data;
    } catch {
      return null;
    }
  };

  // ✅ (1) sync localStorage.user
  const syncMeToLocalStorage = (user) => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
  };

  // ✅ billing/status
  const fetchBillingStatus = async () => {
    try {
      if (!token) return null;

      const res = await fetch(`${API_URL}/billing/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) return null;

      // pode vir { user, ... } ou o próprio user/status
      return data;
    } catch {
      return null;
    }
  };

  // ✅ billing/sync (fallback dev)
  const tryBillingSync = async () => {
    if (!isLocalhost) return;
    try {
      await fetch(`${API_URL}/billing/sync`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // ignora
    }
  };

  // ✅ (2) polling até liberar (agora olhando billing/status + sync dev)
  const pollUntilActive = async ({ timeoutMs = 120000, intervalMs = 2500 } = {}) => {
    if (pollRef.current.running) return false;
    pollRef.current.running = true;
    pollRef.current.abort = false;
    setIsPolling(true);

    const start = Date.now();

    try {
      while (!pollRef.current.abort && Date.now() - start < timeoutMs) {
        // ✅ em dev, tenta sincronizar (webhook não chega em localhost)
        await tryBillingSync();

        const status = await fetchBillingStatus();

        // tenta pegar o "user" de forma robusta:
        const userFromStatus = status?.user || status?.me || status?.customer || status;

        if (userFromStatus) {
          setMe(userFromStatus);
          syncMeToLocalStorage(userFromStatus);

          if (hasActiveAccess(userFromStatus)) {
            showToast("Pagamento confirmado! ✅ Acesso liberado.", "success");
            navigate("/app", { replace: true });
            return true;
          }
        }

        await new Promise((r) => setTimeout(r, intervalMs));
      }

      // ✅ timeout: habilita UI de “tentar de novo” (PIX)
      setPollTimedOut(true);
      showToast("Ainda aguardando confirmação do pagamento…", "error");
      return false;
    } finally {
      pollRef.current.running = false;
      pollRef.current.abort = false;
      setIsPolling(false);
    }
  };

  // ✅ abort polling no unmount
  useEffect(() => {
    return () => {
      pollRef.current.abort = true;
    };
  }, []);

  useEffect(() => {
    if (!token) return;

    (async () => {
      try {
        setLoadingMe(true);

        const user = await fetchMe();

        if (!user) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
          return;
        }

        // ✅ se já tiver acesso, sai
        if (hasActiveAccess(user)) {
          syncMeToLocalStorage(user);
          navigate("/app", { replace: true });
          return;
        }

        setMe(user);

        setCardForm((prev) => ({
          ...prev,
          holderName: user?.name || "",
          holderEmail: user?.email || "",
          holderPhone: user?.phone ? maskPhone(user.phone) : "",
        }));
      } catch (e) {
        const msg = e?.message || "Erro ao carregar usuário.";
        setError(msg);
        showToast(msg, "error");
      } finally {
        setLoadingMe(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, navigate]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const resetPaymentUI = () => {
    setError("");
    setPixData(null);
    setInvoiceUrl("");
    setPaymentMeta(null);

    // ✅ reset “tentar de novo”
    setPollTimedOut(false);
    setPendingRetry(null);
  };

  // ---------- PIX (AVULSO) ----------
  const buyCreditsPix = async (credits) => {
    resetPaymentUI();
    setActionLoading(`credits_${credits}_pix`);

    try {
      const res = await fetch(`${API_URL}/billing/credits/pix`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ credits }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Falha ao gerar cobrança PIX.");
      if (!data?.pix?.encodedImage || !data?.pix?.payload) {
        throw new Error("Backend não retornou pix (encodedImage/payload).");
      }

      // ✅ mantém QR code visível (igual antigo)
      setPixData(data.pix);
      setInvoiceUrl(data.invoiceUrl || "");
      setPaymentMeta({
        type: "CREDITS",
        credits: data.credits,
        value: data.value,
        paymentId: data.paymentId,
        externalReference: data.externalReference,
      });

      showToast("PIX gerado! Você já pode pagar.", "success");

      // ✅ A) inicia polling
      pollUntilActive({ timeoutMs: 180000, intervalMs: 2500 });
    } catch (e) {
      const msg = e?.message || "Erro ao iniciar pagamento PIX.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setActionLoading("");
    }
  };

  // ---------- PIX (ASSINATURA) ----------
  // ✅ agora suporta “force:true” para cancelar pendência e reemitir
  const subscribePix = async (plan, opts = {}) => {
    const { force = false } = opts;

    // se for “tentar de novo”, mantém UI? aqui vamos resetar e re-renderizar com novo QR
    resetPaymentUI();
    setActionLoading(`${plan.toLowerCase()}_pix${force ? "_force" : ""}`);

    try {
      const res = await fetch(`${API_URL}/billing/subscription/pix`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ plan, force }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Falha ao criar assinatura PIX.");

      // ✅ mantém UI de pagamento (se teu backend manda invoiceUrl, ele aparece)
      setInvoiceUrl(data.invoiceUrl || "");
      setPaymentMeta({
        type: "SUBSCRIPTION",
        plan: data.plan,
        subscriptionId: data.subscriptionId,
        status: data.status,
        creditsMonthly: data.creditsMonthly,
        value: data.value,
        externalReference: data.externalReference,
        // útil pra “tentar de novo”
        paymentMethod: "PIX",
      });

      // se vier pix, mostra QR
      if (data?.pix?.encodedImage || data?.pix?.payload) {
        setPixData(data.pix);
      }

      showToast(force ? "Novo PIX gerado! ✅" : "Assinatura PIX criada! Pague e aguarde a confirmação.", "success");

      // ✅ polling
      pollUntilActive({ timeoutMs: 180000, intervalMs: 2500 });
    } catch (e) {
      const msg = e?.message || "Erro ao iniciar assinatura PIX.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setActionLoading("");
    }
  };

  // ---------- CARTÃO ----------
  const openCardModal = (mode) => {
    resetPaymentUI();
    setCardMode(mode);
    setCardModalOpen(true);
  };

  const closeCardModal = () => {
    setCardModalOpen(false);
    setCardMode(null);
  };

  const cardPayload = useMemo(() => {
    const [mm, yy] = String(cardForm.expiry || "")
      .split("/")
      .map((s) => s?.trim());
    const expiryMonth = Number(mm || 0);
    const expiryYear = Number(yy ? (yy.length === 2 ? `20${yy}` : yy) : 0);

    return {
      creditCard: {
        holderName: String(cardForm.holderName || "").trim(),
        number: onlyDigits(cardForm.number),
        expiryMonth,
        expiryYear,
        ccv: onlyDigits(cardForm.ccv),
      },
      creditCardHolderInfo: {
        name: String(cardForm.holderName || "").trim(),
        email: String(cardForm.holderEmail || "").trim(),
        cpfCnpj: onlyDigits(cardForm.holderCpfCnpj),
        mobilePhone: onlyDigits(cardForm.holderPhone),

        postalCode: onlyDigits(cardForm.holderCep),
        address: String(cardForm.holderAddress || "").trim(),
        addressNumber: String(cardForm.holderAddressNumber || "").trim(),
        province: String(cardForm.holderProvince || "").trim(),
        city: String(cardForm.holderCity || "").trim(),
        state: String(cardForm.holderState || "").trim(),
        complement: String(cardForm.holderComplement || "").trim(),
      },
    };
  }, [cardForm]);

  const validateCardForm = () => {
    if (!cardPayload.creditCard.holderName) return "Nome do titular é obrigatório.";
    if (!cardPayload.creditCardHolderInfo.cpfCnpj) return "CPF/CNPJ do titular é obrigatório.";

    if (!cardPayload.creditCardHolderInfo.postalCode || cardPayload.creditCardHolderInfo.postalCode.length !== 8)
      return "Informe um CEP válido (8 dígitos).";
    if (!cardPayload.creditCardHolderInfo.state || cardPayload.creditCardHolderInfo.state.length !== 2)
      return "Informe o estado (UF) com 2 letras.";
    if (!cardPayload.creditCardHolderInfo.address) return "Informe o endereço (Rua/Av.).";
    if (!cardPayload.creditCardHolderInfo.addressNumber) return "Informe o número do endereço.";
    if (!cardPayload.creditCardHolderInfo.province) return "Informe o bairro.";
    if (!cardPayload.creditCardHolderInfo.city) return "Informe a cidade.";

    if (cardPayload.creditCard.number.length < 13) return "Número do cartão inválido.";
    if (!cardPayload.creditCard.expiryMonth || !cardPayload.creditCard.expiryYear) return "Validade inválida (MM/AA).";
    if (cardPayload.creditCard.ccv.length < 3) return "CVV inválido.";

    return "";
  };

  // ✅ “Cancelar pendência e tentar de novo” (assina no cartão com force:true)
  const retrySubscriptionCard = async (plan) => {
    setError("");
    setPendingRetry(null);
    setActionLoading(`${String(plan || "").toLowerCase()}_card_force`);

    try {
      const res = await fetch(`${API_URL}/billing/subscription/card`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          plan,
          force: true,
          ...cardPayload,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Falha ao tentar novamente no cartão.");

      setPaymentMeta({
        type: "SUBSCRIPTION",
        plan: data.plan,
        subscriptionId: data.subscriptionId,
        status: data.status,
        creditsMonthly: data.creditsMonthly,
        value: data.value,
        externalReference: data.externalReference,
        paymentMethod: "CARD",
      });

      setInvoiceUrl(data.invoiceUrl || "");
      showToast("Nova tentativa criada ✅ Aguarde a confirmação.", "success");

      pollUntilActive({ timeoutMs: 180000, intervalMs: 2500 });
    } catch (e) {
      const msg = e?.message || "Erro ao tentar novamente.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setActionLoading("");
    }
  };

  const payByCard = async () => {
    setError("");
    setPendingRetry(null);
    if (!cardMode) return;

    const msg = validateCardForm();
    if (msg) {
      setError(msg);
      showToast(msg, "error");
      return;
    }

    const key =
      cardMode.kind === "ONEOFF"
        ? `credits_${cardMode.credits}_card`
        : `${cardMode.plan.toLowerCase()}_card`;

    setActionLoading(key);

    try {
      if (cardMode.kind === "ONEOFF") {
        const res = await fetch(`${API_URL}/billing/credits/card`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            credits: cardMode.credits,
            installmentCount: 1,
            ...cardPayload,
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error || "Falha ao cobrar no cartão.");

        setPaymentMeta({
          type: "CREDITS",
          credits: data.credits,
          value: data.value,
          paymentId: data.paymentId,
          status: data.status,
          externalReference: data.externalReference,
        });

        setInvoiceUrl(data.invoiceUrl || "");
        closeCardModal();

        showToast("Pagamento enviado! Aguarde a confirmação.", "success");

        // ✅ polling cartão avulso
        pollUntilActive({ timeoutMs: 90000, intervalMs: 2000 });
        return;
      }

      if (cardMode.kind === "SUB") {
        const res = await fetch(`${API_URL}/billing/subscription/card`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            plan: cardMode.plan,
            // ✅ SEM force na primeira tentativa
            ...cardPayload,
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error || "Falha ao criar assinatura no cartão.");

        setPaymentMeta({
          type: "SUBSCRIPTION",
          plan: data.plan,
          subscriptionId: data.subscriptionId,
          status: data.status,
          creditsMonthly: data.creditsMonthly,
          value: data.value,
          externalReference: data.externalReference,
          paymentMethod: "CARD",
        });

        closeCardModal();
        showToast("Assinatura criada! Aguarde a confirmação.", "success");

        // ✅ polling assinatura
        pollUntilActive({ timeoutMs: 180000, intervalMs: 2500 });
      }
    } catch (e) {
      const msg2 = e?.message || "Erro no pagamento.";
      setError(msg2);
      showToast(msg2, "error");

      // ✅ se foi “pendente”, habilita botão “Cancelar pendência e tentar de novo”
      if (cardMode?.kind === "SUB" && looksLikePending(msg2)) {
        setPendingRetry({ kind: "SUB_CARD", plan: cardMode.plan });
      }
    } finally {
      setActionLoading("");
    }
  };

  if (!token) return null;

  if (loadingMe) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-500 text-sm flex items-center gap-2">
          <Loader2 className="animate-spin" size={16} /> Carregando...
        </div>
      </div>
    );
  }

  const canRetryPix =
    pollTimedOut && paymentMeta?.type === "SUBSCRIPTION" && paymentMeta?.paymentMethod === "PIX" && !!paymentMeta?.plan;

  const retryPixPlan = paymentMeta?.plan || "PRO";

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-6xl">
        <div className="flex items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Escolha seu acesso</h1>
            <p className="text-white/70 mt-2">{me?.name ? `${me.name}, ` : ""}para continuar você precisa ativar seu acesso.</p>
          </div>

          <button
            onClick={logout}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold"
          >
            Sair
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            <div className="flex flex-col gap-3">
              <div>{error}</div>

              {/* ✅ botão “Cancelar pendência e tentar de novo” (cartão) */}
              {pendingRetry?.kind === "SUB_CARD" && pendingRetry?.plan && (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => retrySubscriptionCard(pendingRetry.plan)}
                    disabled={actionLoading !== ""}
                    className="px-4 py-2 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-extrabold transition disabled:opacity-60 disabled:cursor-not-allowed"
                    title="Cancela a pendência anterior (no backend) e cria uma nova tentativa com force:true"
                  >
                    {actionLoading === `${pendingRetry.plan.toLowerCase()}_card_force` ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="animate-spin" size={16} />
                        Tentando de novo...
                      </span>
                    ) : (
                      "Cancelar pendência e tentar de novo"
                    )}
                  </button>

                  <button
                    onClick={() => setPendingRetry(null)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold"
                  >
                    Agora não
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ✅ Mantém o bloco antigo que mostra QR na tela */}
        {(pixData || paymentMeta) && (
          <div className="mb-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-sm p-6">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="flex-1">
                <h3 className="text-lg font-extrabold mb-2">Pagamento</h3>

                {paymentMeta?.type === "CREDITS" && (
                  <p className="text-white/70 text-sm">
                    Crédito avulso: <b>{paymentMeta.credits}</b> crédito(s) • Valor:{" "}
                    <b>R$ {String(paymentMeta.value ?? "").replace(".", ",")}</b>
                  </p>
                )}

                {paymentMeta?.type === "SUBSCRIPTION" && (
                  <p className="text-white/70 text-sm">
                    Assinatura: <b>{paymentMeta.plan}</b> • Status: <b>{paymentMeta.status}</b>
                  </p>
                )}

                {invoiceUrl && (
                  <a
                    href={invoiceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block mt-3 text-sm font-bold underline text-amber-300 hover:text-amber-200"
                  >
                    Abrir fatura (Asaas)
                  </a>
                )}

                {pixData?.payload && (
                  <div className="mt-4">
                    <p className="text-xs text-white/60 mb-2">Copie e cole o código PIX:</p>
                    <div className="flex gap-2">
                      <input
                        readOnly
                        value={pixData.payload}
                        className="w-full bg-slate-800/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white/80"
                      />
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(pixData.payload);
                          showToast("Código PIX copiado!", "success");
                        }}
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold text-xs"
                      >
                        Copiar
                      </button>
                    </div>
                  </div>
                )}

                {/* ✅ estado do polling */}
                <div className="mt-4 text-xs text-white/60">
                  {isPolling ? "Aguardando confirmação automática..." : pollTimedOut ? "Demorando mais que o normal." : ""}
                </div>

                {/* ✅ PIX: “Gerar novo PIX” (force:true) quando ficar pendente por muito tempo */}
                {canRetryPix && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => subscribePix(retryPixPlan, { force: true })}
                      disabled={actionLoading !== "" || isPolling}
                      className="px-4 py-2 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-extrabold transition disabled:opacity-60 disabled:cursor-not-allowed"
                      title='POST /billing/subscription/pix com { plan, force:true }'
                    >
                      {actionLoading === `${retryPixPlan.toLowerCase()}_pix_force` ? (
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="animate-spin" size={16} />
                          Gerando...
                        </span>
                      ) : (
                        "Gerar novo PIX"
                      )}
                    </button>

                    <button
                      onClick={() => {
                        setPollTimedOut(false);
                        pollUntilActive({ timeoutMs: 180000, intervalMs: 2500 });
                      }}
                      disabled={actionLoading !== "" || isPolling}
                      className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold transition disabled:opacity-60 disabled:cursor-not-allowed"
                      title="Continua aguardando e re-tenta o polling"
                    >
                      Continuar aguardando
                    </button>
                  </div>
                )}
              </div>

              {pixData?.encodedImage && (
                <div className="w-full md:w-56">
                  <div className="rounded-2xl bg-white p-3">
                    <img
                      alt="QR Code PIX"
                      className="w-full h-auto"
                      src={`data:image/png;base64,${pixData.encodedImage}`}
                    />
                  </div>
                  <p className="text-center text-xs text-white/60 mt-2">Escaneie no app do banco</p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* AVULSO */}
          <div className="rounded-3xl p-7 border border-white/10 bg-white/5 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Avulso</h2>
              <span className="text-xs font-bold bg-amber-500 text-slate-900 px-3 py-1 rounded-full">
                Ideal para testar
              </span>
            </div>

            <div className="text-4xl font-extrabold">
              R$ 8,00 <span className="text-base font-bold text-white/60">/ 1 crédito</span>
            </div>

            <ul className="mt-6 space-y-3 text-sm text-white/75">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-amber-400" />
                1 geração + envio para assinatura
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-amber-400" />
                Sem mensalidade
              </li>
            </ul>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                onClick={() => buyCreditsPix(1)}
                disabled={actionLoading !== ""}
                className="rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-extrabold py-4 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {actionLoading === "credits_1_pix" && <Loader2 className="animate-spin" size={18} />}
                PIX
              </button>

              <button
                onClick={() => openCardModal({ kind: "ONEOFF", credits: 1 })}
                disabled={actionLoading !== ""}
                className="rounded-2xl bg-white text-slate-900 hover:bg-slate-100 font-extrabold py-4 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Cartão
              </button>
            </div>
          </div>

          {/* PRO */}
          <div className="relative rounded-3xl p-7 border border-amber-400/30 bg-white/5 backdrop-blur-sm overflow-visible">
            <div className="pointer-events-none absolute inset-0 rounded-3xl ring-2 ring-amber-400/40 shadow-[0_0_35px_rgba(245,158,11,0.45)]" />
            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
              <div className="rounded-full bg-amber-500 text-slate-900 font-extrabold text-[11px] px-4 py-1 shadow-[0_10px_30px_rgba(245,158,11,0.35)] border border-amber-300/60">
                MAIS POPULAR
              </div>
            </div>

            <h2 className="text-xl font-bold mb-2 relative">Plano Pro</h2>
            <div className="text-4xl font-extrabold relative">
              R$ 29,90 <span className="text-base font-bold text-white/60">/ mês</span>
            </div>

            <ul className="mt-6 space-y-3 text-sm text-white/75 relative">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-green-400" />
                10 créditos / mês
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-green-400" />
                Recorrente (cancela quando quiser)
              </li>
            </ul>

            <div className="mt-7 grid grid-cols-2 gap-3 relative">
              <button
                onClick={() => subscribePix("PRO")}
                disabled={actionLoading !== ""}
                className="rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-extrabold py-4 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {(actionLoading === "pro_pix" || actionLoading === "pro_pix_force") && (
                  <Loader2 className="animate-spin" size={18} />
                )}
                PIX
              </button>

              <button
                onClick={() => openCardModal({ kind: "SUB", plan: "PRO" })}
                disabled={actionLoading !== ""}
                className="rounded-2xl bg-white text-slate-900 hover:bg-slate-100 font-extrabold py-4 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Cartão
              </button>
            </div>
          </div>

          {/* PREMIUM */}
          <div className="rounded-3xl p-7 border border-white/10 bg-white/5 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold">Plano Premium</h2>
              <span className="text-xs font-bold bg-white/10 border border-white/10 px-3 py-1 rounded-full">
                Mais completo
              </span>
            </div>

            <div className="text-4xl font-extrabold">
              R$ 69,90 <span className="text-base font-bold text-white/60">/ mês</span>
            </div>

            <ul className="mt-6 space-y-3 text-sm text-white/75">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-green-400" />
                30 créditos / mês
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-green-400" />
                Recorrente (cancela quando quiser)
              </li>
            </ul>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                onClick={() => subscribePix("PREMIUM")}
                disabled={actionLoading !== ""}
                className="rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-extrabold py-4 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {(actionLoading === "premium_pix" || actionLoading === "premium_pix_force") && (
                  <Loader2 className="animate-spin" size={18} />
                )}
                PIX
              </button>

              <button
                onClick={() => openCardModal({ kind: "SUB", plan: "PREMIUM" })}
                disabled={actionLoading !== ""}
                className="rounded-2xl bg-white text-slate-900 hover:bg-slate-100 font-extrabold py-4 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Cartão
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL CARTÃO */}
      {cardModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 overflow-y-auto">
          <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-slate-900 p-6 my-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-xl font-extrabold">Pagamento no cartão</h3>
                  <p className="text-white/60 text-sm">
                    {cardMode?.kind === "ONEOFF" ? `Avulso • ${cardMode?.credits} crédito(s)` : `Assinatura • ${cardMode?.plan}`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeCardModal}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-white/70">Nome do titular</label>
                  <input
                    value={cardForm.holderName}
                    onChange={(e) => setCardForm((p) => ({ ...p, holderName: e.target.value }))}
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="Nome completo"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-white/70">CPF/CNPJ</label>
                  <input
                    value={cardForm.holderCpfCnpj}
                    onChange={(e) => setCardForm((p) => ({ ...p, holderCpfCnpj: onlyDigits(e.target.value) }))}
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="Somente números"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-white/70">Telefone</label>
                  <input
                    value={cardForm.holderPhone}
                    onChange={(e) => setCardForm((p) => ({ ...p, holderPhone: maskPhone(e.target.value) }))}
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="(11) 99999-9999"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-white/70">E-mail</label>
                  <input
                    value={cardForm.holderEmail}
                    onChange={(e) => setCardForm((p) => ({ ...p, holderEmail: e.target.value }))}
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="email@dominio.com"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-white/70">CEP</label>
                  <input
                    value={cardForm.holderCep}
                    onChange={(e) => setCardForm((p) => ({ ...p, holderCep: maskCep(e.target.value) }))}
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="00000-000"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-white/70">UF</label>
                  <input
                    value={cardForm.holderState}
                    onChange={(e) => setCardForm((p) => ({ ...p, holderState: maskUF(e.target.value) }))}
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="SP"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-white/70">Endereço (Rua/Av.)</label>
                  <input
                    value={cardForm.holderAddress}
                    onChange={(e) => setCardForm((p) => ({ ...p, holderAddress: e.target.value }))}
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="Ex: Av. Paulista"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-white/70">Número</label>
                  <input
                    value={cardForm.holderAddressNumber}
                    onChange={(e) =>
                      setCardForm((p) => ({ ...p, holderAddressNumber: onlyDigits(e.target.value).slice(0, 10) }))
                    }
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="123"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-white/70">Bairro</label>
                  <input
                    value={cardForm.holderProvince}
                    onChange={(e) => setCardForm((p) => ({ ...p, holderProvince: e.target.value }))}
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="Centro"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-white/70">Cidade</label>
                  <input
                    value={cardForm.holderCity}
                    onChange={(e) => setCardForm((p) => ({ ...p, holderCity: e.target.value }))}
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="São Paulo"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-white/70">Complemento (opcional)</label>
                  <input
                    value={cardForm.holderComplement}
                    onChange={(e) => setCardForm((p) => ({ ...p, holderComplement: e.target.value }))}
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="Apto 101"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-white/70">Número do cartão</label>
                  <input
                    value={cardForm.number}
                    onChange={(e) => setCardForm((p) => ({ ...p, number: maskCardNumber(e.target.value) }))}
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="0000 0000 0000 0000"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-white/70">Validade (MM/AA)</label>
                  <input
                    value={cardForm.expiry}
                    onChange={(e) => setCardForm((p) => ({ ...p, expiry: maskExpiry(e.target.value) }))}
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="12/29"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-white/70">CVV</label>
                  <input
                    value={cardForm.ccv}
                    onChange={(e) => setCardForm((p) => ({ ...p, ccv: onlyDigits(e.target.value).slice(0, 4) }))}
                    className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
                    placeholder="123"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={payByCard}
                disabled={actionLoading !== ""}
                className="mt-5 w-full rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-extrabold py-4 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {actionLoading !== "" && <Loader2 className="animate-spin" size={18} />}
                Pagar no cartão
              </button>

              <p className="text-[11px] text-white/50 mt-3">
                *O Asaas pode exigir endereço completo do titular para cobranças no cartão.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TOAST UI */}
      {toast?.open && (
        <div className="fixed bottom-6 right-6 z-[60]">
          <div
            className={[
              "rounded-2xl border px-4 py-3 text-sm font-bold shadow-lg",
              toast.type === "success"
                ? "bg-green-500/15 border-green-500/30 text-green-200"
                : "bg-red-500/15 border-red-500/30 text-red-200",
            ].join(" ")}
          >
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}
