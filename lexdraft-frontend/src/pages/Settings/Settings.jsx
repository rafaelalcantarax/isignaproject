import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../services/api";

export default function Settings() {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingPass, setSavingPass] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  // ✅ Modal
  const [planModalOpen, setPlanModalOpen] = useState(false);

  // ✅ Billing UI (modal)
  const [billingTab, setBillingTab] = useState("sub"); // "sub" | "credits"
  const [selectedPlan, setSelectedPlan] = useState(null); // "PRO" | "PREMIUM"
  const [paymentMethod, setPaymentMethod] = useState(null); // "PIX" | "CARD"  (assinatura)
  const [billingLoading, setBillingLoading] = useState(false);
  const [billingError, setBillingError] = useState("");

  // ✅ método de pagamento para CRÉDITOS (separado pra não conflitar com assinatura)
  const [creditsPayMethod, setCreditsPayMethod] = useState("PIX"); // "PIX" | "CREDIT_CARD"

  // ===============================
  // AVULSO (CARTÃO) - STATES
  // ===============================
  const [oneOffCredits, setOneOffCredits] = useState(10);
  const [installmentCount, setInstallmentCount] = useState(1);

  const [cardData, setCardData] = useState({
    holderName: "",
    number: "",
    expiryMonth: "",
    expiryYear: "",
    ccv: "",
  });

  const [holderInfo, setHolderInfo] = useState({
    name: "",
    email: "",
    cpfCnpj: "",
    postalCode: "",
    addressNumber: "",
    phone: "",
  });

  const [cardLoading, setCardLoading] = useState(false);
  const [cardError, setCardError] = useState("");
  const [cardResult, setCardResult] = useState(null); // { paymentId, invoiceUrl, status, credits, value }

  // ✅ Compra de créditos (PIX)
  const [buyCredits, setBuyCredits] = useState(10);
  const [creditsPixData, setCreditsPixData] = useState(null);

  // ✅ Assinatura PIX
  const [subPixData, setSubPixData] = useState(null);

  // Cartão (assinatura)
  const [card, setCard] = useState({
    holderName: "",
    number: "",
    expiryMonth: "",
    expiryYear: "",
    ccv: "",
  });

  const [holder, setHolder] = useState({
    name: "",
    email: "",
    cpfCnpj: "",
    postalCode: "",
    addressNumber: "",
    phone: "",
  });

  const [passForm, setPassForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [account, setAccount] = useState({
    plan: "FREE",
    credits: 0,
  });

  // =========================================
  // ✅ TOAST (canto direito, 5s)
  // =========================================
  const [toast, setToast] = useState(null); // { type: "success" | "error", text: string }
  const toastTimerRef = useRef(null);

  function showToast(type, text) {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ type, text });

    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5000);
  }

  const toastSuccess = (text) => showToast("success", text);
  const toastError = (text) => showToast("error", text);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // preços/descrições do modal (front)
  const SUB_PLANS = useMemo(
    () => ({
      PRO: { label: "PRO", credits: 10, price: "R$ 29,90/mês" },
      PREMIUM: { label: "PREMIUM", credits: 30, price: "R$ 69,90/mês" },
    }),
    []
  );

  const CREDIT_PACKS = useMemo(
    () => [
      { credits: 1, price: 8.0, label: "1 crédito", hint: "Ideal pra testar" },
      { credits: 5, price: 29.9, label: "5 créditos", hint: "Mais vendido" },
      { credits: 10, price: 39.9, label: "10 créditos", hint: "Melhor custo-benefício" },
    ],
    []
  );

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setErr("");
        setMsg("");

        const res = await api.get("/auth/me");
        const data = res.data?.user ?? res.data;

        setMe(data);

        setAccount({
          plan: data?.plan ?? "FREE",
          credits: Number(data?.credits ?? 0),
        });

        // assinatura (holder)
        setHolder((h) => ({
          ...h,
          name: data?.name ?? "",
          email: data?.email ?? "",
          phone: data?.phone ?? "",
        }));

        // avulso (holderInfo)
        setHolderInfo((h) => ({
          ...h,
          name: data?.name ?? "",
          email: data?.email ?? "",
          phone: data?.phone ?? "",
        }));

        // avulso (nome no cartão)
        setCardData((c) => ({
          ...c,
          holderName: data?.name ?? c.holderName,
        }));

        // assinatura (nome no cartão)
        setCard((c) => ({
          ...c,
          holderName: data?.name ?? c.holderName,
        }));
      } catch (e) {
        console.error(e);
        setErr("Não foi possível carregar suas informações.");
        toastError("Não foi possível carregar suas informações.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");

    if (passForm.newPassword.length < 6) {
      setErr("A nova senha deve ter pelo menos 6 caracteres.");
      toastError("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (passForm.newPassword !== passForm.confirmNewPassword) {
      setErr("A confirmação da nova senha não confere.");
      toastError("A confirmação da nova senha não confere.");
      return;
    }

    try {
      setSavingPass(true);

      await api.post("/auth/change-password", {
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword,
      });

      setMsg("Senha alterada com sucesso!");
      toastSuccess("Senha alterada com sucesso!");
      setPassForm({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
    } catch (e) {
      const message =
        e?.response?.data?.error ||
        e?.response?.data?.message ||
        "Não foi possível alterar a senha.";
      setErr(message);
      toastError(message);
    } finally {
      setSavingPass(false);
    }
  };

  const reloadMe = async () => {
    const res = await api.get("/auth/me");
    const data = res.data?.user ?? res.data;

    setMe(data);
    setAccount({
      plan: data?.plan ?? "FREE",
      credits: Number(data?.credits ?? 0),
    });
  };

  // ===================== BILLING HANDLERS =====================

  // ✅ reset só do form de cartão avulso (sem mexer nas rotas/UI)
  const resetOneOffCardForm = () => {
    setInstallmentCount(1);
    setCardData((c) => ({
      ...c,
      number: "",
      expiryMonth: "",
      expiryYear: "",
      ccv: "",
    }));
    setHolderInfo((h) => ({
      ...h,
      cpfCnpj: "",
      postalCode: "",
      addressNumber: "",
    }));
    setCardError("");
    setCardResult(null);
  };

  const resetBillingUI = () => {
    setBillingError("");
    setBillingLoading(false);

    // assinatura
    setSelectedPlan(null);
    setPaymentMethod(null);
    setSubPixData(null);

    // créditos
    setCreditsPixData(null);
    setCardResult(null);
    setCardError("");
    setCreditsPayMethod("PIX");
  };

  const closeModal = () => {
    setPlanModalOpen(false);
    resetBillingUI();
    setBillingTab("sub");
  };

  // ✅ PIX - créditos avulsos
  const handleCreatePixCredits = async () => {
    try {
      setBillingError("");
      setBillingLoading(true);
      setCreditsPixData(null);

      const res = await api.post("/billing/credits/pix", { credits: buyCredits });
      setCreditsPixData(res.data);
      setMsg("Cobrança PIX gerada. Escaneie o QR Code para pagar.");
      toastSuccess("PIX gerado! Pague para liberar os créditos.");
    } catch (e) {
      console.error(e);
      const message =
        e?.response?.data?.error ||
        e?.response?.data?.message ||
        "Não foi possível gerar a cobrança PIX.";
      setBillingError(message);
      toastError(message);
    } finally {
      setBillingLoading(false);
    }
  };

  // ✅ PIX - assinatura
  const handleCreateSubPix = async () => {
    try {
      setBillingError("");
      setBillingLoading(true);
      setSubPixData(null);

      const res = await api.post("/billing/subscription/pix", { plan: selectedPlan });
      setSubPixData(res.data);
      setMsg("Cobrança PIX gerada para assinatura.");
      toastSuccess("PIX da assinatura gerado!");
    } catch (e) {
      console.error(e);
      const message = e?.response?.data?.error || "Erro ao gerar assinatura PIX.";
      setBillingError(message);
      toastError(message);
    } finally {
      setBillingLoading(false);
    }
  };

  // ✅ CARTÃO - créditos avulsos
  async function handleBuyCreditsCard() {
    try {
      setCardLoading(true);
      setCardError("");
      setCardResult(null);

      // validação mínima
      if (!oneOffCredits) throw new Error("Selecione um pacote.");
      if (!cardData.number || !cardData.ccv) throw new Error("Preencha os dados do cartão.");
      if (!holderInfo.cpfCnpj) throw new Error("CPF/CNPJ é obrigatório.");

      const payload = {
        credits: Number(oneOffCredits),
        installmentCount: Number(installmentCount || 1),
        creditCard: {
          holderName: cardData.holderName,
          number: String(cardData.number || "").replace(/\s/g, ""),
          expiryMonth: String(cardData.expiryMonth || "").padStart(2, "0"),
          expiryYear: String(cardData.expiryYear || ""),
          ccv: String(cardData.ccv || ""),
        },
        creditCardHolderInfo: {
          name: holderInfo.name,
          email: holderInfo.email,
          cpfCnpj: String(holderInfo.cpfCnpj || "").replace(/\D/g, ""),
          postalCode: String(holderInfo.postalCode || "").replace(/\D/g, ""),
          addressNumber: holderInfo.addressNumber,
          phone: String(holderInfo.phone || "").replace(/\D/g, ""),
        },
      };

      const res = await api.post("/billing/credits/card", payload);
      setCardResult(res.data);

      // ✅ você quer: quando compra for OK/aprovada, credita e fecha.
      // No seu fluxo atual, pelo que você disse, já está creditando imediatamente.
      await reloadMe();

      toastSuccess("Compra aprovada! Créditos adicionados com sucesso.");

      // ✅ reseta inputs e fecha o modal automaticamente
      resetOneOffCardForm();
      closeModal();
    } catch (err) {
      const m = err?.response?.data?.error || err?.message || "Erro ao gerar cobrança no cartão.";
      setCardError(m);
      toastError(m); // ✅ toast vermelho e mantém modal aberto
    } finally {
      setCardLoading(false);
    }
  }

  // ✅ Cartão - assinatura
  const handleCreateSubCard = async () => {
    try {
      setBillingError("");
      setBillingLoading(true);

      const payload = {
        plan: selectedPlan,
        creditCard: {
          holderName: card.holderName,
          number: card.number,
          expiryMonth: card.expiryMonth,
          expiryYear: card.expiryYear,
          ccv: card.ccv,
        },
        creditCardHolderInfo: {
          name: holder.name,
          email: holder.email,
          cpfCnpj: holder.cpfCnpj,
          postalCode: holder.postalCode,
          addressNumber: holder.addressNumber,
          phone: holder.phone,
        },
      };

      await api.post("/billing/subscription/card", payload);

      setMsg("Assinatura criada com sucesso!");
      toastSuccess("Assinatura criada com sucesso!");
    } catch (e) {
      console.error(e);
      const message = e?.response?.data?.error || "Erro ao criar assinatura no cartão.";
      setBillingError(message);
      toastError(message);
    } finally {
      setBillingLoading(false);
    }
  };

  // ✅ cancelar assinatura
  const handleCancelSubscription = async () => {
    try {
      setBillingError("");
      setBillingLoading(true);
      await api.post("/billing/subscription/cancel");
      setMsg("Assinatura cancelada com sucesso!");
      toastSuccess("Assinatura cancelada com sucesso!");
      await reloadMe();
      // limpa UI do modal
      setSelectedPlan(null);
      setPaymentMethod(null);
      setSubPixData(null);
    } catch (e) {
      console.error(e);
      const message = e?.response?.data?.error || "Erro ao cancelar assinatura.";
      setBillingError(message);
      toastError(message);
    } finally {
      setBillingLoading(false);
    }
  };

  // ===============================
  // HELPERS (formatação + cálculos)
  // ===============================
  const moneyBR = (n) =>
    Number(n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const selectedPack = useMemo(() => {
    return CREDIT_PACKS.find((p) => p.credits === oneOffCredits) || CREDIT_PACKS[0];
  }, [CREDIT_PACKS, oneOffCredits]);

  const totalValue = Number(selectedPack?.price || 0);
  const installmentValue = installmentCount > 0 ? totalValue / installmentCount : totalValue;

  // ===================== UI =====================

  if (loading) {
    return <div className="max-w-5xl mx-auto p-6">Carregando...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      {/* ✅ TOAST */}
      {toast && (
        <div className="fixed right-6 top-6 z-[9999]">
          <div
            className={`min-w-[280px] max-w-[420px] rounded-2xl shadow-xl border p-4 ${
              toast.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-red-900"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold">
                  {toast.type === "success" ? "Sucesso" : "Erro"}
                </p>
                <p className="text-sm mt-1">{toast.text}</p>
              </div>
              <button
                onClick={() => setToast(null)}
                className="text-xs font-bold opacity-70 hover:opacity-100"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900">Configurações</h1>
        <p className="text-slate-500">Gerencie sua conta, plano e segurança.</p>
      </div>

      {(err || msg) && (
        <div
          className={`mb-6 rounded-xl p-4 border ${
            err ? "bg-red-50 border-red-100 text-red-700" : "bg-emerald-50 border-emerald-100 text-emerald-700"
          }`}
        >
          {err || msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conta */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Conta</h2>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">Nome</p>
              <p className="text-slate-900 font-medium">{me?.name || "—"}</p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">E-mail</p>
              <p className="text-slate-900 font-medium">{me?.email || "—"}</p>
            </div>
          </div>
        </div>

        {/* Plano e Créditos */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Plano e Créditos</h2>

          <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4 mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">Plano atual</p>
              <p className="text-slate-900 font-bold">{account.plan}</p>
            </div>

            <button
              onClick={() => setPlanModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition"
            >
              Gerenciar plano
            </button>
          </div>

          <div className="rounded-xl border border-slate-100 p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase">Créditos disponíveis</p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">{account.credits}</p>
            <p className="text-sm text-slate-500 mt-1">1 crédito = 1 documento gerado.</p>

            <div className="mt-4 flex gap-2"></div>
          </div>
        </div>

        {/* Segurança / Senha */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Segurança</h2>

          <form onSubmit={handleChangePassword} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="password"
              placeholder="Senha atual"
              className="border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
              value={passForm.currentPassword}
              onChange={(e) => setPassForm((p) => ({ ...p, currentPassword: e.target.value }))}
            />
            <input
              type="password"
              placeholder="Nova senha"
              className="border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
              value={passForm.newPassword}
              onChange={(e) => setPassForm((p) => ({ ...p, newPassword: e.target.value }))}
            />
            <input
              type="password"
              placeholder="Confirmar nova senha"
              className="border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
              value={passForm.confirmNewPassword}
              onChange={(e) => setPassForm((p) => ({ ...p, confirmNewPassword: e.target.value }))}
            />

            <div className="md:col-span-3 flex justify-end">
              <button
                type="submit"
                disabled={savingPass}
                className="px-6 py-3 rounded-xl bg-amber-500 text-slate-900 font-bold hover:bg-amber-400 transition disabled:opacity-60"
              >
                {savingPass ? "Salvando..." : "Alterar senha"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ===================== MODAL GERENCIAR PLANO ===================== */}
      {planModalOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-slate-900/60" onClick={closeModal} />

          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl shadow-2xl flex flex-col">
              {/* HEADER */}
              <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold">Gerenciar plano</h3>
                  <p className="text-sm text-slate-500">
                    Assinatura mensal e compra de créditos avulsos
                  </p>
                </div>

                <button
                  onClick={closeModal}
                  className="text-sm font-semibold text-slate-500 hover:text-slate-900"
                >
                  Fechar
                </button>
              </div>

              {/* TABS */}
              <div className="px-6 pt-5">
                <div className="inline-flex rounded-xl border border-slate-200 overflow-hidden">
                  <button
                    onClick={() => {
                      setBillingTab("sub");
                      setBillingError("");
                      setCreditsPixData(null);
                      setCardResult(null);
                      setCardError("");
                    }}
                    className={`px-4 py-2 text-sm font-semibold transition ${
                      billingTab === "sub"
                        ? "bg-slate-900 text-white"
                        : "bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    Assinatura
                  </button>
                  <button
                    onClick={() => {
                      setBillingTab("credits");
                      setBillingError("");
                      setSelectedPlan(null);
                      setPaymentMethod(null);
                      setSubPixData(null);
                    }}
                    className={`px-4 py-2 text-sm font-semibold transition ${
                      billingTab === "credits"
                        ? "bg-slate-900 text-white"
                        : "bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    Créditos avulsos
                  </button>
                </div>

                {billingError && (
                  <div className="mt-4 rounded-xl p-3 border border-red-100 bg-red-50 text-red-700 text-sm">
                    {billingError}
                  </div>
                )}
              </div>

              {/* BODY */}
              <div className="p-6 space-y-6 overflow-y-auto">
                {/* ===================== TAB: ASSINATURA (OPÇÃO B) ===================== */}
                {billingTab === "sub" && (
                  <>
                    {/* STATUS / CANCELAR (se tiver assinatura ativa no user) */}
                    {(me?.subscriptionId || account.plan !== "FREE") && (
                      <div className="rounded-2xl border border-slate-200 p-5">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-bold text-slate-900">Assinatura atual</p>
                            <p className="text-sm text-slate-600 mt-1">
                              Plano: <span className="font-semibold">{account.plan}</span>
                            </p>
                            {me?.subscriptionId && (
                              <p className="text-xs text-slate-500 mt-1">
                                Subscription ID: {me.subscriptionId}
                              </p>
                            )}
                          </div>

                          {me?.subscriptionId && (
                            <button
                              disabled={billingLoading}
                              onClick={handleCancelSubscription}
                              className="px-4 py-2 rounded-xl border border-red-200 text-red-700 font-bold hover:bg-red-50 transition disabled:opacity-60"
                            >
                              {billingLoading ? "Cancelando..." : "Cancelar assinatura"}
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ETAPA 1 — PLANO */}
                    {!selectedPlan && (
                      <>
                        <div className="flex items-end justify-between">
                          <div>
                            <h4 className="font-bold text-slate-900">Escolha o plano</h4>
                            <p className="text-sm text-slate-500">
                              Você recebe créditos todo mês automaticamente.
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {Object.values(SUB_PLANS).map((p) => (
                            <button
                              key={p.label}
                              onClick={() => setSelectedPlan(p.label)}
                              className="border border-slate-200 rounded-2xl p-5 text-left hover:border-amber-400 hover:shadow-sm transition"
                            >
                              <div className="flex items-center justify-between">
                                <p className="font-extrabold text-slate-900 text-lg">{p.label}</p>
                                <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800">
                                  {p.price}
                                </span>
                              </div>

                              <p className="text-sm text-slate-600 mt-1">{p.credits} créditos / mês</p>

                              <p className="text-xs text-slate-500 mt-3">
                                1 crédito = 1 documento gerado.
                              </p>
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {/* ETAPA 2 — MÉTODO */}
                    {selectedPlan && !paymentMethod && (
                      <>
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-bold text-slate-900">
                              Plano escolhido:{" "}
                              <span className="text-amber-600">{selectedPlan}</span>
                            </h4>
                            <p className="text-sm text-slate-500">Como você quer pagar?</p>
                          </div>

                          <button
                            onClick={() => setSelectedPlan(null)}
                            className="text-sm font-semibold text-slate-500 hover:text-slate-900 underline"
                          >
                            Voltar
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <button
                            onClick={() => setPaymentMethod("PIX")}
                            className="border border-slate-200 rounded-2xl p-5 text-left hover:border-amber-400 hover:shadow-sm transition"
                          >
                            <p className="font-bold text-slate-900">PIX</p>
                            <p className="text-sm text-slate-500 mt-1">
                              Gera QR Code e você paga na hora.
                            </p>
                          </button>

                          <button
                            onClick={() => setPaymentMethod("CARD")}
                            className="border border-slate-200 rounded-2xl p-5 text-left hover:border-amber-400 hover:shadow-sm transition"
                          >
                            <p className="font-bold text-slate-900">Cartão de crédito</p>
                            <p className="text-sm text-slate-500 mt-1">
                              Assinatura automática todo mês.
                            </p>
                          </button>
                        </div>
                      </>
                    )}

                    {/* ETAPA 3 — PIX */}
                    {selectedPlan && paymentMethod === "PIX" && (
                      <>
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-bold text-slate-900">Assinatura via PIX</h4>
                            <p className="text-sm text-slate-500">
                              Gere o QR Code e efetue o pagamento.
                            </p>
                          </div>

                          <button
                            onClick={() => {
                              setPaymentMethod(null);
                              setSubPixData(null);
                              setBillingError("");
                            }}
                            className="text-sm font-semibold text-slate-500 hover:text-slate-900 underline"
                          >
                            Voltar
                          </button>
                        </div>

                        <button
                          disabled={billingLoading}
                          onClick={handleCreateSubPix}
                          className="px-6 py-3 rounded-xl bg-amber-500 font-bold text-slate-900 hover:bg-amber-400 transition disabled:opacity-60"
                        >
                          {billingLoading ? "Gerando..." : "Gerar PIX"}
                        </button>

                        {subPixData?.pix?.encodedImage && (
                          <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="border border-slate-200 rounded-2xl p-5 flex items-center justify-center">
                              <img
                                src={`data:image/png;base64,${subPixData.pix.encodedImage}`}
                                alt="PIX"
                                className="w-56"
                              />
                            </div>

                            <div className="border border-slate-200 rounded-2xl p-5">
                              <p className="text-sm font-semibold text-slate-700">Copia e cola</p>
                              <input
                                readOnly
                                value={subPixData.pix.payload}
                                className="mt-2 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                              />

                              <div className="mt-3 flex gap-2">
                                <a
                                  href={subPixData.invoiceUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition"
                                >
                                  Abrir cobrança
                                </a>

                                <button
                                  onClick={reloadMe}
                                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition"
                                >
                                  Já paguei (atualizar)
                                </button>
                              </div>

                              {subPixData?.pix?.expirationDate && (
                                <p className="text-xs text-slate-500 mt-3">
                                  Expira em: {String(subPixData.pix.expirationDate)}
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {/* ETAPA 3 — CARTÃO */}
                    {selectedPlan && paymentMethod === "CARD" && (
                      <>
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-bold text-slate-900">Assinatura no cartão</h4>
                            <p className="text-sm text-slate-500">
                              Preencha os dados para ativar a cobrança recorrente.
                            </p>
                          </div>

                          <button
                            onClick={() => {
                              setPaymentMethod(null);
                              setBillingError("");
                            }}
                            className="text-sm font-semibold text-slate-500 hover:text-slate-900 underline"
                          >
                            Voltar
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="border border-slate-200 rounded-2xl p-5">
                            <p className="text-sm font-bold text-slate-900 mb-3">Cartão</p>

                            <div className="space-y-3">
                              <input
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
                                placeholder="Nome no cartão"
                                value={card.holderName}
                                onChange={(e) => setCard((c) => ({ ...c, holderName: e.target.value }))}
                              />
                              <input
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
                                placeholder="Número"
                                value={card.number}
                                onChange={(e) => setCard((c) => ({ ...c, number: e.target.value }))}
                              />
                              <div className="grid grid-cols-3 gap-3">
                                <input
                                  className="border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
                                  placeholder="MM"
                                  value={card.expiryMonth}
                                  onChange={(e) => setCard((c) => ({ ...c, expiryMonth: e.target.value }))}
                                />
                                <input
                                  className="border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
                                  placeholder="AAAA"
                                  value={card.expiryYear}
                                  onChange={(e) => setCard((c) => ({ ...c, expiryYear: e.target.value }))}
                                />
                                <input
                                  className="border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
                                  placeholder="CVV"
                                  value={card.ccv}
                                  onChange={(e) => setCard((c) => ({ ...c, ccv: e.target.value }))}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="border border-slate-200 rounded-2xl p-5">
                            <p className="text-sm font-bold text-slate-900 mb-3">Titular</p>

                            <div className="space-y-3">
                              <input
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
                                placeholder="Nome"
                                value={holder.name}
                                onChange={(e) => setHolder((h) => ({ ...h, name: e.target.value }))}
                              />
                              <input
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
                                placeholder="E-mail"
                                value={holder.email}
                                onChange={(e) => setHolder((h) => ({ ...h, email: e.target.value }))}
                              />
                              <input
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
                                placeholder="CPF/CNPJ"
                                value={holder.cpfCnpj}
                                onChange={(e) => setHolder((h) => ({ ...h, cpfCnpj: e.target.value }))}
                              />
                              <div className="grid grid-cols-2 gap-3">
                                <input
                                  className="border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
                                  placeholder="CEP"
                                  value={holder.postalCode}
                                  onChange={(e) => setHolder((h) => ({ ...h, postalCode: e.target.value }))}
                                />
                                <input
                                  className="border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
                                  placeholder="Nº"
                                  value={holder.addressNumber}
                                  onChange={(e) => setHolder((h) => ({ ...h, addressNumber: e.target.value }))}
                                />
                              </div>
                              <input
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-300"
                                placeholder="Telefone"
                                value={holder.phone}
                                onChange={(e) => setHolder((h) => ({ ...h, phone: e.target.value }))}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <button
                            onClick={() => {
                              setSelectedPlan(null);
                              setPaymentMethod(null);
                              setBillingError("");
                              setSubPixData(null);
                            }}
                            className="text-sm font-semibold text-slate-500 hover:text-slate-900 underline"
                          >
                            Trocar plano
                          </button>

                          <button
                            disabled={billingLoading}
                            onClick={handleCreateSubCard}
                            className="px-6 py-3 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition disabled:opacity-60"
                          >
                            {billingLoading ? "Processando..." : "Assinar com cartão"}
                          </button>
                        </div>
                      </>
                    )}
                  </>
                )}

                {/* ===================== TAB: CRÉDITOS AVULSOS (OPÇÃO A) ===================== */}
                {billingTab === "credits" && (
                  <>
                    <div className="flex items-end justify-between">
                      <div>
                        <h4 className="font-bold text-slate-900">Comprar créditos</h4>
                        <p className="text-sm text-slate-500">Créditos avulsos. 1 crédito = 1 documento.</p>
                      </div>
                    </div>

                    {/* escolha do pacote */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {CREDIT_PACKS.map((p) => (
                        <button
                          key={p.credits}
                          onClick={() => {
                            setBuyCredits(p.credits);
                            setOneOffCredits(p.credits);
                          }}
                          className={`border rounded-2xl p-5 text-left transition ${
                            buyCredits === p.credits
                              ? "border-amber-400 ring-2 ring-amber-200"
                              : "border-slate-200 hover:border-amber-300"
                          }`}
                        >
                          <p className="font-extrabold text-slate-900">{p.label}</p>
                          <p className="text-sm text-slate-500 mt-1">{p.hint}</p>

                          {/* ✅ PREÇO */}
                          <div className="mt-2 text-sm font-extrabold text-slate-900">
                            {moneyBR(p.price)}
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* método de pagamento (PIX / CARTÃO) */}
                    <div className="mt-2">
                      <p className="text-sm font-semibold text-slate-700 mb-2">Forma de pagamento</p>

                      <div className="inline-flex rounded-xl border border-slate-200 overflow-hidden">
                        <button
                          onClick={() => {
                            setCreditsPayMethod("PIX");
                            setBillingError("");
                            setCardError("");
                            setCardResult(null);
                          }}
                          className={`px-4 py-2 text-sm font-semibold transition ${
                            creditsPayMethod === "PIX"
                              ? "bg-slate-900 text-white"
                              : "bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          PIX
                        </button>

                        <button
                          onClick={() => {
                            setCreditsPayMethod("CREDIT_CARD");
                            setBillingError("");
                            setCreditsPixData(null);
                          }}
                          className={`px-4 py-2 text-sm font-semibold transition ${
                            creditsPayMethod === "CREDIT_CARD"
                              ? "bg-slate-900 text-white"
                              : "bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          Cartão
                        </button>
                      </div>
                    </div>

                    {/* AÇÕES */}
                    <div className="flex items-center gap-3">
                      {creditsPayMethod === "PIX" ? (
                        <button
                          disabled={billingLoading}
                          onClick={handleCreatePixCredits}
                          className="px-6 py-3 rounded-xl bg-amber-500 font-bold text-slate-900 hover:bg-amber-400 transition disabled:opacity-60"
                        >
                          {billingLoading ? "Gerando..." : "Gerar PIX"}
                        </button>
                      ) : (
                        <button
                          disabled={cardLoading}
                          onClick={handleBuyCreditsCard}
                          className="px-6 py-3 rounded-xl bg-amber-500 font-bold text-slate-900 hover:bg-amber-400 transition disabled:opacity-60"
                        >
                          {cardLoading ? "Processando..." : "Pagar no cartão"}
                        </button>
                      )}
                    </div>

                    {/* ===================== PIX RESULT ===================== */}
                    {creditsPayMethod === "PIX" && creditsPixData?.pix?.encodedImage && (
                      <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="border border-slate-200 rounded-2xl p-5 flex items-center justify-center">
                          <img
                            src={`data:image/png;base64,${creditsPixData.pix.encodedImage}`}
                            alt="PIX"
                            className="w-56"
                          />
                        </div>

                        <div className="border border-slate-200 rounded-2xl p-5">
                          <p className="text-sm font-semibold text-slate-700">Copia e cola</p>

                          <input
                            readOnly
                            value={creditsPixData.pix.payload}
                            className="mt-2 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                          />

                          <div className="mt-3 flex gap-2">
                            <a
                              href={creditsPixData.invoiceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition"
                            >
                              Abrir cobrança
                            </a>

                            <button
                              onClick={reloadMe}
                              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition"
                            >
                              Já paguei (atualizar)
                            </button>
                          </div>

                          {creditsPixData?.pix?.expirationDate && (
                            <p className="text-xs text-slate-500 mt-3">
                              Expira em: {new Date(creditsPixData.pix.expirationDate).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ===================== CARTÃO FORM (AVULSO) ===================== */}
                    {creditsPayMethod === "CREDIT_CARD" && (
                      <div className="mt-4 border border-slate-200 rounded-2xl p-5">
                        <p className="font-bold text-slate-900">Dados do cartão</p>
                        <p className="text-sm text-slate-500 mb-4">
                          Preencha para comprar {buyCredits} créditos no cartão.
                        </p>

                        {cardError && (
                          <div className="mb-4 rounded-xl p-3 border border-red-100 bg-red-50 text-red-700 text-sm">
                            {cardError}
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-bold text-slate-600">Nome no cartão</label>
                            <input
                              value={cardData.holderName}
                              onChange={(e) => setCardData((s) => ({ ...s, holderName: e.target.value }))}
                              className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                              placeholder="Rafael Alves"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-bold text-slate-600">Número</label>
                            <input
                              value={cardData.number}
                              onChange={(e) => setCardData((s) => ({ ...s, number: e.target.value }))}
                              className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                              placeholder="0000 0000 0000 0000"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-bold text-slate-600">Mês</label>
                            <input
                              value={cardData.expiryMonth}
                              onChange={(e) => setCardData((s) => ({ ...s, expiryMonth: e.target.value }))}
                              className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                              placeholder="MM"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-bold text-slate-600">Ano</label>
                            <input
                              value={cardData.expiryYear}
                              onChange={(e) => setCardData((s) => ({ ...s, expiryYear: e.target.value }))}
                              className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                              placeholder="AAAA"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-bold text-slate-600">CVV</label>
                            <input
                              value={cardData.ccv}
                              onChange={(e) => setCardData((s) => ({ ...s, ccv: e.target.value }))}
                              className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                              placeholder="123"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-bold text-slate-600">Parcelas</label>
                            <select
                              value={installmentCount}
                              onChange={(e) => setInstallmentCount(Number(e.target.value))}
                              className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                            >
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                                <option key={n} value={n}>
                                  {n}x
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* ✅ RESUMO DO PAGAMENTO */}
                        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-600">Total</span>
                            <span className="font-extrabold text-slate-900">{moneyBR(totalValue)}</span>
                          </div>

                          {installmentCount > 1 && (
                            <div className="flex items-center justify-between text-sm mt-1">
                              <span className="text-slate-600">{installmentCount}x de</span>
                              <span className="font-bold text-slate-900">{moneyBR(installmentValue)}</span>
                            </div>
                          )}
                        </div>

                        <div className="mt-5">
                          <p className="font-bold text-slate-900">Dados do titular</p>
                          <p className="text-sm text-slate-500 mb-4">
                            O Asaas exige essas infos para cobrança no cartão.
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="text-xs font-bold text-slate-600">Nome</label>
                              <input
                                value={holderInfo.name}
                                onChange={(e) => setHolderInfo((s) => ({ ...s, name: e.target.value }))}
                                className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                                placeholder="Rafael Alves"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-bold text-slate-600">E-mail</label>
                              <input
                                value={holderInfo.email}
                                onChange={(e) => setHolderInfo((s) => ({ ...s, email: e.target.value }))}
                                className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                                placeholder="email@dominio.com"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-bold text-slate-600">CPF/CNPJ</label>
                              <input
                                value={holderInfo.cpfCnpj}
                                onChange={(e) => setHolderInfo((s) => ({ ...s, cpfCnpj: e.target.value }))}
                                className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                                placeholder="000.000.000-00"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-bold text-slate-600">Telefone</label>
                              <input
                                value={holderInfo.phone}
                                onChange={(e) => setHolderInfo((s) => ({ ...s, phone: e.target.value }))}
                                className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                                placeholder="5581999999999"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-bold text-slate-600">CEP</label>
                              <input
                                value={holderInfo.postalCode}
                                onChange={(e) => setHolderInfo((s) => ({ ...s, postalCode: e.target.value }))}
                                className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                                placeholder="50000-000"
                              />
                            </div>

                            <div>
                              <label className="text-xs font-bold text-slate-600">Número</label>
                              <input
                                value={holderInfo.addressNumber}
                                onChange={(e) =>
                                  setHolderInfo((s) => ({ ...s, addressNumber: e.target.value }))
                                }
                                className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                                placeholder="123"
                              />
                            </div>
                          </div>
                        </div>

                        {/* ✅ BOTÃO FINALIZAR (FALTAVA) */}
                        <div className="mt-5 flex items-center gap-3">
                          <button
                            disabled={cardLoading}
                            onClick={handleBuyCreditsCard}
                            className="px-6 py-3 rounded-xl bg-amber-500 font-bold text-slate-900 hover:bg-amber-400 transition disabled:opacity-60"
                          >
                            {cardLoading
                              ? "Processando..."
                              : `Finalizar compra • ${
                                  installmentCount > 1
                                    ? `${installmentCount}x ${moneyBR(installmentValue)}`
                                    : moneyBR(totalValue)
                                }`}
                          </button>
                        </div>

                        {/* resultado cartão */}
                        {cardResult?.invoiceUrl && (
                          <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                            <p className="text-emerald-800 font-bold">Cobrança criada!</p>
                            <p className="text-emerald-800 text-sm mt-1">
                              Se o cartão for aprovado, os créditos entram automaticamente.
                            </p>

                            <div className="mt-3 flex gap-2">
                              <a
                                href={cardResult.invoiceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition"
                              >
                                Abrir cobrança
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
