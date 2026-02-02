// src/routes/billing.routes.js
const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");
const prisma = require("../lib/prisma");

const asaasService = require("../services/asaas.service");

// ===============================
// PACOTES DE CRÉDITOS AVULSOS
// ===============================
const PACKAGES = {
  1: 8.0, // ✅ ideal para testar
  5: 29.9,
  10: 39.9,
};

// ===============================
// PLANOS (ASSINATURA)
// ===============================
const PLANS = {
  PRO: { value: 29.9, creditsPerMonth: 30 },
  PREMIUM: { value: 69.9, creditsPerMonth: 100 },
};

// ======================================================
// ✅ Helpers
// ======================================================
function isPaymentPaid(status = "") {
  const s = String(status || "").toUpperCase();
  // status comuns Asaas em payments: RECEIVED, CONFIRMED, PENDING...
  return s === "RECEIVED" || s === "CONFIRMED";
}

const PENDING_TTL_MINUTES = Number(process.env.BILLING_PENDING_TTL_MINUTES || 60);

function minutesBetween(a, b) {
  try {
    const da = new Date(a);
    const db = new Date(b);
    const diffMs = Math.abs(db.getTime() - da.getTime());
    return Math.floor(diffMs / (60 * 1000));
  } catch {
    return 999999;
  }
}

async function getFirstSubscriptionPayment(subscriptionId) {
  const payments = await asaasService.listSubscriptionPayments(subscriptionId, {
    limit: 1,
    offset: 0,
  });

  return payments?.data?.[0] || null;
}

function isSubscriptionPendingStale(existing) {
  const subCreatedAt = existing?.sub?.dateCreated || existing?.sub?.createdAt || null;
  const paymentDueDate = existing?.firstPayment?.dueDate || null;

  const base = subCreatedAt || paymentDueDate;
  if (!base) return true;

  const ageMin = minutesBetween(base, new Date());
  return ageMin >= PENDING_TTL_MINUTES;
}

async function cancelAndClearUserSubscription(userId, subscriptionId) {
  if (subscriptionId) {
    try {
      await asaasService.cancelSubscription(subscriptionId);
    } catch (e) {
      console.warn("⚠️ Falha ao cancelar subscription no Asaas:", e?.response?.data || e?.message || e);
    }
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      subscriptionId: null,
      plan: "FREE",
      planCredits: 0,
      planCreditsResetAt: null,
    },
  });

  const u = await prisma.user.findUnique({
    where: { id: userId },
    select: { oneOffCredits: true },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { credits: Number(u?.oneOffCredits ?? 0) },
  });
}

// ======================================================
// FUNÇÃO: garante customer Asaas (CPF/CNPJ obrigatório)
// ======================================================
async function ensureCustomer(user) {
  if (!user?.cpfCnpj) {
    throw new Error("Usuário sem CPF/CNPJ cadastrado");
  }

  let customerId = user.asaasCustomerId;

  // 1) SE NÃO TEM CUSTOMER, CRIA
  if (!customerId) {
    const customer = await asaasService.createCustomer({
      name: user.name,
      email: user.email,
      cpfCnpj: user.cpfCnpj,
      mobilePhone: user.phone || undefined,
    });

    customerId = customer.id;

    await prisma.user.update({
      where: { id: user.id },
      data: { asaasCustomerId: customerId },
    });

    return customerId;
  }

  // 2) SE JÁ TEM CUSTOMER, GARANTE CPF/CNPJ NO ASAAS
  try {
    const existing = await asaasService.getCustomer(customerId);

    if (!existing?.cpfCnpj) {
      await asaasService.updateCustomer(customerId, {
        cpfCnpj: user.cpfCnpj,
        name: user.name,
        email: user.email,
        mobilePhone: user.phone || undefined,
      });
    }
  } catch (err) {
    console.error("⚠️ Erro ao validar customer Asaas:", err?.response?.data || err);
    throw err;
  }

  return customerId;
}

// ======================================================
// ✅ resolve subscription existente (ativa só se payment do ciclo estiver pago)
// ======================================================
async function resolveExistingSubscription(user) {
  if (!user?.subscriptionId) return { has: false };

  try {
    const sub = await asaasService.getSubscription(user.subscriptionId);
    const status = String(sub?.status || "").toUpperCase();

    let firstPayment = null;
    try {
      firstPayment = await getFirstSubscriptionPayment(user.subscriptionId);
    } catch (e) {
      console.warn("⚠️ Não consegui buscar payments da subscription:", e?.response?.data || e?.message || e);
    }

    const firstPaymentStatus = String(firstPayment?.status || "").toUpperCase();
    const paid = isPaymentPaid(firstPaymentStatus);

    const isActivePaid = status === "ACTIVE" && paid;
    const isPendingUnpaid = !paid;

    const isDead = ["CANCELED", "DELETED", "EXPIRED", "INACTIVE"].includes(status);

    return {
      has: true,
      sub,
      status,
      isActivePaid,
      isPendingUnpaid,
      isDead,
      firstPayment,
      firstPaymentStatus,
      paid,
    };
  } catch (err) {
    const httpStatus = err?.response?.status;

    if (httpStatus === 404) {
      return {
        has: true,
        sub: null,
        status: "NOT_FOUND",
        isActivePaid: false,
        isPendingUnpaid: false,
        isDead: true,
        firstPayment: null,
        firstPaymentStatus: "",
        paid: false,
      };
    }

    throw err;
  }
}

// ======================================================
// ✅ webhook helpers (resolve externalReference mesmo quando vier vazio)
// ======================================================
async function resolveExternalReferenceFromPayment(payment = {}) {
  // 1) direto no payment
  const ext = String(payment?.externalReference || "").trim();
  if (ext) return ext;

  // 2) se tem subscription no payment, tenta pegar do subscription
  const subscriptionId = String(payment?.subscription || payment?.subscriptionId || "").trim();
  if (subscriptionId) {
    try {
      const sub = await asaasService.getSubscription(subscriptionId);
      const subExt = String(sub?.externalReference || "").trim();
      if (subExt) return subExt;
    } catch {
      // ignora
    }
  }

  // 3) se tem payment.id, tenta buscar payment completo
  const paymentId = String(payment?.id || "").trim();
  if (paymentId) {
    try {
      const full = await asaasService.getPayment(paymentId);
      const fullExt = String(full?.externalReference || "").trim();
      if (fullExt) return fullExt;

      const subId2 = String(full?.subscription || "").trim();
      if (subId2) {
        const sub2 = await asaasService.getSubscription(subId2);
        const subExt2 = String(sub2?.externalReference || "").trim();
        if (subExt2) return subExt2;
      }
    } catch {
      // ignora
    }
  }

  return "";
}

async function applyExternalReferenceToUser(externalReference) {
  // externalReference padrão:
  // CREDITS:  LEXDRAFT|CREDITS|{creditsInt}|USER|{userId}
  // SUB:      LEXDRAFT|SUB|{planKey}|{creditsMonthly}|USER|{userId}
  const parts = String(externalReference || "").split("|");
  if (parts[0] !== "LEXDRAFT") return { ok: false, reason: "not lexdraft" };

  const kind = parts[1]; // CREDITS | SUB
  const userId = parts[parts.length - 1];

  if (!userId) return { ok: false, reason: "no userId" };

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { ok: false, reason: "user not found" };
    // 🔒 evita crédito duplicado (webhook + sync)
if (user.confirmed && kind === "CREDITS") {
  return { ok: true, ignored: true, reason: "already confirmed" };
}

  let update = {
    confirmed: true,
    confirmedAt: new Date(),
  };

  if (kind === "CREDITS") {
    const creditsInt = Number(parts[2] || 0);

    update = {
      ...update,
      oneOffCredits: { increment: creditsInt },
    };
  }

  if (kind === "SUB") {
    const planKey = String(parts[2] || "PRO").toUpperCase();
    const creditsMonthly = Number(parts[3] || 0);

    update = {
      ...update,
      plan: planKey,
      planCredits: creditsMonthly,
      planCreditsResetAt: new Date(),
    };
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: update,
  });

  const planCredits = Number(updated.planCredits || 0);
  const oneOffCredits = Number(updated.oneOffCredits || 0);
  const total = planCredits + oneOffCredits;

  await prisma.user.update({
    where: { id: userId },
    data: { credits: total },
  });

  return { ok: true, userId, kind, creditsTotal: total };
}

// ======================================================
// STATUS DO USUÁRIO
// GET /billing/status
// ======================================================
router.get("/status", auth, async (req, res) => {
  try {
    const userId = req.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        plan: true,
        credits: true,
        planCredits: true,
        oneOffCredits: true,
        asaasCustomerId: true,
        subscriptionId: true,
        emailVerified: true,
        phoneVerified: true,
        confirmed: true,
        confirmedAt: true,
        createdAt: true,
      },
    });

    if (!user) return res.status(404).json({ error: "Usuário não encontrado." });

    return res.json({ ok: true, user });
  } catch (err) {
    console.error("❌ /billing/status:", err?.response?.data || err);
    return res.status(500).json({ error: "Erro ao carregar status." });
  }
});

// ===============================
// CRÉDITOS AVULSOS VIA PIX
// ===============================
router.post("/credits/pix", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { credits } = req.body;

    const creditsInt = Number(credits);
    if (!PACKAGES[creditsInt]) {
      return res.status(400).json({ error: "Pacote inválido." });
    }

    const value = PACKAGES[creditsInt];

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "Usuário não encontrado." });

    const customerId = await ensureCustomer(user);

    const externalReference = `LEXDRAFT|CREDITS|${creditsInt}|USER|${userId}`;

    const payment = await asaasService.createPixPayment({
      customerId,
      value,
      description: `Compra de ${creditsInt} créditos (LexDraft)`,
      externalReference,
    });

    const pix = await asaasService.getPixQrCode(payment.id);

    return res.json({
      ok: true,
      paymentId: payment.id,
      invoiceUrl: payment.invoiceUrl,
      credits: creditsInt,
      value,
      externalReference,
      pix,
    });
  } catch (err) {
    console.error("❌ /billing/credits/pix:", err?.response?.data || err);
    return res.status(500).json({ error: "Erro ao gerar cobrança PIX." });
  }
});

// ===============================
// CRÉDITOS AVULSOS VIA CARTÃO
// ===============================
router.post("/credits/card", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { credits, creditCard, creditCardHolderInfo, installmentCount } = req.body;

    const creditsInt = Number(credits);
    if (!PACKAGES[creditsInt]) {
      return res.status(400).json({ error: "Pacote inválido." });
    }

    if (!creditCard || !creditCardHolderInfo) {
      return res.status(400).json({ error: "Dados do cartão obrigatórios." });
    }

    const value = PACKAGES[creditsInt];

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "Usuário não encontrado." });

    const customerId = await ensureCustomer(user);

    const externalReference = `LEXDRAFT|CREDITS|${creditsInt}|USER|${userId}`;

    const installmentCountInt = Number(installmentCount || 1);
    const installmentValue = Number((value / installmentCountInt).toFixed(2));

    const payment = await asaasService.createCardPayment({
      customerId,
      value,
      description: `Compra de ${creditsInt} créditos (LexDraft)`,
      externalReference,
      creditCard,
      creditCardHolderInfo,
      installmentCount: installmentCountInt,
      installmentValue,
    });

    return res.json({
      ok: true,
      paymentId: payment.id,
      invoiceUrl: payment.invoiceUrl,
      status: payment.status,
      credits: creditsInt,
      value,
      externalReference,
    });
  } catch (err) {
    console.error("❌ /billing/credits/card:", err?.response?.data || err);
    return res.status(500).json({ error: "Erro ao gerar cobrança no cartão." });
  }
});

// ===============================
// ✅ ASSINATURA PIX (gera QR do 1º ciclo)
// ===============================
router.post("/subscription/pix", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { plan } = req.body;

    const planKey = String(plan || "").toUpperCase();
    const selected = PLANS[planKey];

    if (!selected) {
      return res.status(400).json({ error: "Plano inválido." });
    }

    const value = Number(selected.value);
    const creditsMonthly = Number(selected.creditsPerMonth ?? 0);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "Usuário não encontrado." });

    const existing = await resolveExistingSubscription(user);

    if (existing.has) {
      if (existing.isActivePaid) {
        return res.status(400).json({ error: "Usuário já possui assinatura ativa." });
      }

      if (existing.isPendingUnpaid) {
        const force = Boolean(req.body?.force);
        const stale = isSubscriptionPendingStale(existing);

        if (force || stale) {
          await cancelAndClearUserSubscription(userId, user.subscriptionId);
          user.subscriptionId = null;
        } else {
          const firstPaymentId = existing.firstPayment?.id || null;

          let pix = null;
          if (firstPaymentId) {
            try {
              pix = await asaasService.getPixQrCode(firstPaymentId);
            } catch (e) {
              console.warn("⚠️ Falha ao pegar pixQrCode:", e?.response?.data || e?.message || e);
            }
          }

          return res.json({
            ok: true,
            reused: true,
            subscriptionId: user.subscriptionId,
            subscriptionStatus: existing.status,
            firstPaymentId,
            firstPaymentStatus: existing.firstPaymentStatus,
            paid: existing.paid,
            message:
              `Você já tem uma assinatura pendente (PIX). Finalize o pagamento.` +
              ` Para tentar novamente, aguarde ${PENDING_TTL_MINUTES} min ou reenvie com force=true.`,
            pix,
          });
        }
      }

      if (existing.isDead) {
        await prisma.user.update({
          where: { id: user.id },
          data: { subscriptionId: null, plan: "FREE" },
        });
        user.subscriptionId = null;
      }
    }

    const customerId = await ensureCustomer(user);

    const externalReference = `LEXDRAFT|SUB|${planKey}|${creditsMonthly}|USER|${userId}`;

    const nextDueDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const sub = await asaasService.createSubscription({
      customerId,
      billingType: "PIX",
      value,
      nextDueDate,
      cycle: "MONTHLY",
      description: `LexDraft ${planKey} (${creditsMonthly} créditos/mês)`,
      externalReference,
    });

    await prisma.user.update({
      where: { id: userId },
      data: {
        plan: planKey,
        subscriptionId: sub.id,
      },
    });

    let pix = null;
    let firstPaymentId = null;

    try {
      const first = await getFirstSubscriptionPayment(sub.id);
      firstPaymentId = first?.id || null;

      if (firstPaymentId) {
        pix = await asaasService.getPixQrCode(firstPaymentId);
      }
    } catch (e) {
      console.warn("⚠️ Não consegui pegar QR do 1º ciclo da assinatura:", e?.response?.data || e?.message || e);
    }

    return res.json({
      ok: true,
      plan: planKey,
      subscriptionId: sub.id,
      status: sub.status,
      paymentMethod: "PIX",
      creditsMonthly,
      value,
      firstPaymentId,
      pix,
      externalReference,
    });
  } catch (err) {
    console.error("❌ /billing/subscription/pix:", err?.response?.data || err);
    return res.status(500).json({ error: "Erro ao criar assinatura PIX." });
  }
});

// ===============================
// ✅ ASSINATURA CARTÃO
// ===============================
router.post("/subscription/card", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { plan, creditCard, creditCardHolderInfo } = req.body;

    const planKey = String(plan || "").toUpperCase();
    const selected = PLANS[planKey];

    if (!selected) {
      return res.status(400).json({ error: "Plano inválido." });
    }

    if (!creditCard || !creditCardHolderInfo) {
      return res.status(400).json({ error: "Dados do cartão obrigatórios." });
    }

    const value = Number(selected.value);
    const creditsMonthly = Number(selected.creditsPerMonth ?? 0);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "Usuário não encontrado." });

    const existing = await resolveExistingSubscription(user);

    if (existing.has) {
      if (existing.isActivePaid) {
        return res.status(400).json({ error: "Usuário já possui assinatura ativa." });
      }

      if (existing.isPendingUnpaid) {
        const force = Boolean(req.body?.force);
        const stale = isSubscriptionPendingStale(existing);

        if (force || stale) {
          await cancelAndClearUserSubscription(userId, user.subscriptionId);
          user.subscriptionId = null;
        } else {
          return res.status(400).json({
            error:
              `Você já tem uma assinatura pendente e o pagamento ainda não foi confirmado.` +
              ` Aguarde ${PENDING_TTL_MINUTES} min ou envie force=true para cancelar e refazer agora.`,
          });
        }
      }

      if (existing.isDead) {
        await prisma.user.update({
          where: { id: user.id },
          data: { subscriptionId: null, plan: "FREE" },
        });
        user.subscriptionId = null;
      }
    }

    const customerId = await ensureCustomer(user);

    const externalReference = `LEXDRAFT|SUB|${planKey}|${creditsMonthly}|USER|${userId}`;

    const nextDueDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const sub = await asaasService.createCardSubscription({
      customerId,
      value,
      nextDueDate,
      cycle: "MONTHLY",
      description: `LexDraft ${planKey} (${creditsMonthly} créditos/mês)`,
      externalReference,
      creditCard,
      creditCardHolderInfo,
    });

    await prisma.user.update({
      where: { id: userId },
      data: {
        plan: planKey,
        subscriptionId: sub.id,
      },
    });

    return res.json({
      ok: true,
      plan: planKey,
      subscriptionId: sub.id,
      status: sub.status,
      paymentMethod: "CARD",
      creditsMonthly,
      value,
      externalReference,
    });
  } catch (err) {
    console.error("❌ /billing/subscription/card:", err?.response?.data || err);
    return res.status(500).json({ error: "Erro ao criar assinatura no cartão." });
  }
});

// ===============================
// ✅ (LEGADO / COMPAT) /billing/subscribe
// ===============================
router.post("/subscribe", auth, async (req, res) => {
  try {
    const { paymentMethod } = req.body;
    const method = String(paymentMethod || "").toUpperCase();

    if (method === "PIX") {
      req.url = "/subscription/pix";
      return router.handle(req, res);
    }

    if (method === "CARD") {
      req.url = "/subscription/card";
      return router.handle(req, res);
    }

    return res.status(400).json({ error: "Método de pagamento inválido." });
  } catch (err) {
    console.error("❌ /billing/subscribe:", err?.response?.data || err);
    return res.status(500).json({ error: "Erro ao criar assinatura." });
  }
});

// ===============================
// CANCELAR ASSINATURA
// ===============================
router.post("/subscription/cancel", auth, async (req, res) => {
  try {
    const userId = req.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        subscriptionId: true,
        oneOffCredits: true,
      },
    });

    if (!user?.subscriptionId) {
      return res.status(400).json({ error: "Usuário não possui assinatura ativa." });
    }

    await asaasService.cancelSubscription(user.subscriptionId);

    await prisma.user.update({
      where: { id: userId },
      data: {
        subscriptionId: null,
        plan: "FREE",
        planCredits: 0,
        planCreditsResetAt: null,
        credits: Number(user.oneOffCredits ?? 0),
      },
    });

    return res.json({ ok: true });
  } catch (err) {
    console.error("❌ /billing/subscription/cancel:", err?.response?.data || err);
    return res.status(500).json({ error: "Erro ao cancelar assinatura." });
  }
});

// ===============================
// ✅ SYNC (fallback quando webhook não chega/atrasa)
// GET /billing/sync
// ===============================
router.get("/sync", auth, async (req, res) => {
  try {
    const userId = req.userId;

    const userMini = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        subscriptionId: true,
        asaasCustomerId: true,
      },
    });

    if (!userMini) return res.status(404).json({ error: "Usuário não encontrado." });

    // ------------------------------------------------------
    // (A) Primeiro tenta via subscriptionId
    // ------------------------------------------------------
    if (userMini.subscriptionId) {
      try {
        const first = await getFirstSubscriptionPayment(userMini.subscriptionId);
        const paid = isPaymentPaid(first?.status);

        if (paid) {
          const sub = await asaasService.getSubscription(userMini.subscriptionId);
          const ext = String(sub?.externalReference || "").trim();

          if (ext) {
            const applied = await applyExternalReferenceToUser(ext);
            return res.json({ ok: true, synced: true, via: "subscription", applied, ext });
          }
        }
      } catch (e) {
        console.warn("⚠️ /billing/sync subscription fallback falhou:", e?.response?.data || e?.message || e);
      }
    }

    // ------------------------------------------------------
    // (B) Robust: varre payments do customer e aplica o pago mais recente do LexDraft
    // ✅ aqui é a correção chave: se não tiver customerId, tenta criar AGORA
    // ------------------------------------------------------
    let customerId = userMini.asaasCustomerId;

    if (!customerId) {
      const full = await prisma.user.findUnique({ where: { id: userId } });

      if (!full?.cpfCnpj) {
        return res.json({
          ok: true,
          synced: false,
          reason: "no cpfCnpj on user (cannot create Asaas customer)",
        });
      }

      customerId = await ensureCustomer(full);
    }

    // ⚠️ precisa existir no asaas.service.js: listPayments(params)
    // GET /payments?customer=...
    const r1 = await asaasService.listPayments({
      customer: customerId,
      limit: 50,
      offset: 0,
      sort: "-dateCreated",
    });

    const all = Array.isArray(r1?.data) ? r1.data : [];

    if (!all.length) {
      return res.json({ ok: true, synced: false, reason: "no payments found for customer" });
    }

    // pagos e do LexDraft
    const candidates = all
      .filter((p) => isPaymentPaid(p?.status))
      .filter((p) => String(p?.externalReference || "").trim().startsWith("LEXDRAFT|"));

    if (!candidates.length) {
      return res.json({
        ok: true,
        synced: false,
        reason: "no paid lexdraft payments",
        scanned: all.length,
        sample: all.slice(0, 5).map((p) => ({ id: p.id, status: p.status, ext: p.externalReference })),
      });
    }

    const best = candidates[0]; // já está ordenado por sort -dateCreated (se o Asaas respeitar)
    const ext2 = await resolveExternalReferenceFromPayment(best);

    if (!ext2 || !ext2.startsWith("LEXDRAFT|")) {
      return res.json({ ok: true, synced: false, reason: "no resolvable externalReference on paid payment" });
    }

    const applied2 = await applyExternalReferenceToUser(ext2);

    return res.json({
      ok: true,
      synced: true,
      via: "payments",
      paymentId: best?.id || null,
      status: best?.status || null,
      externalReference: ext2,
      applied: applied2,
    });
  } catch (err) {
    console.error("❌ /billing/sync:", err?.response?.data || err);
    return res.status(500).json({ error: "Erro ao sincronizar pagamento." });
  }
});

// ===============================
// ✅ WEBHOOK ASAAS (LIBERAÇÃO REAL)
// POST /billing/webhooks/asaas
// ===============================
router.post("/webhooks/asaas", express.json({ limit: "2mb" }), async (req, res) => {
  try {
    // ✅ log útil
    const payload = req.body || {};
    const event = String(payload.event || "");
    const payment = payload.payment || payload.data || {};

    console.log("✅ WEBHOOK DATA", {
      event,
      paymentId: payment?.id,
      status: payment?.status,
      subscription: payment?.subscription || payment?.subscriptionId,
      externalReference: payment?.externalReference,
      headersToken: req.headers["asaas-access-token"],
    });

    // ✅ token (se você usar)
    const expected = String(process.env.ASAAS_WEBHOOK_TOKEN || "").trim();
    const received = String(req.headers["asaas-access-token"] || "").trim();

    if (expected && received !== expected) {
      return res.status(401).json({ ok: false, error: "Webhook token inválido." });
    }

    // ✅ só processa eventos que realmente podem liberar
    const isPaidLikeEvent = event === "PAYMENT_CONFIRMED" || event === "PAYMENT_RECEIVED" || event === "PAYMENT_UPDATED";

    if (!isPaidLikeEvent) {
      return res.json({ ok: true, ignored: true, event });
    }

    // ✅ se for UPDATED, só libera se o status estiver pago
    if (event === "PAYMENT_UPDATED") {
      const st = String(payment?.status || "").toUpperCase();
      if (!isPaymentPaid(st)) {
        return res.json({ ok: true, ignored: true, event, reason: "payment not paid on update", status: st });
      }
    }

    // ✅ resolve externalReference mesmo quando vier vazio
    const externalReference = await resolveExternalReferenceFromPayment(payment);

    if (!externalReference || !externalReference.startsWith("LEXDRAFT|")) {
      return res.json({
        ok: true,
        ignored: true,
        event,
        reason: "no externalReference lexdraft (even after fallback)",
        paymentId: payment?.id || null,
      });
    }

    const applied = await applyExternalReferenceToUser(externalReference);

    return res.json({
      ok: true,
      event,
      paymentId: payment?.id || null,
      status: payment?.status || null,
      externalReference,
      applied,
    });
  } catch (err) {
    console.error("❌ WEBHOOK ASAAS:", err?.response?.data || err);
    return res.status(500).json({ ok: false, error: "Erro no webhook Asaas." });
  }
});

module.exports = router;
