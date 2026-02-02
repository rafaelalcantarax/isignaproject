const prisma = require("../lib/prisma"); // ajuste se seu prisma está em outro caminho
const asaas = require("../services/asaas.service"); // ajuste o caminho

// =========================
// Helpers
// =========================
function buildExternalReferenceCredits({ userId, qty }) {
  // Ex: LEXDRAFT|CREDITS|30|USER|<uuid>
  return `LEXDRAFT|CREDITS|${qty}|USER|${userId}`;
}

function buildExternalReferenceSub({ userId, plan, monthlyCredits }) {
  // Ex: LEXDRAFT|SUB|PRO|30|USER|<uuid>
  return `LEXDRAFT|SUB|${plan}|${monthlyCredits}|USER|${userId}`;
}

async function ensureAsaasCustomer(user) {
  if (user.asaasCustomerId) return user.asaasCustomerId;

  // Asaas exige dados básicos de customer.
  // Para MVP: name + email + mobilePhone (se tiver)
  const payload = {
    name: user.name || "Cliente LexDraft",
    email: user.email,
  };

  if (user.phone) {
    // Asaas costuma aceitar mobilePhone sem máscara.
    payload.mobilePhone = user.phone;
  }

  const customer = await asaas.createCustomer(payload);

  await prisma.user.update({
    where: { id: user.id },
    data: { asaasCustomerId: customer.id },
  });

  return customer.id;
}

// =========================
// BUY CREDITS (PIX avulso)
// =========================
exports.buyCreditsPix = async (req, res) => {
  try {
    const userId = req.userId;
    const { creditsQty } = req.body;

    const qty = Number(creditsQty);

    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ error: "creditsQty inválido." });
    }

    // ⚠️ defina suas regras
    // Ex: mínimo 10, máximo 500
    if (qty < 1 || qty > 1000) {
      return res.status(400).json({ error: "Quantidade de créditos fora do permitido." });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "Usuário não encontrado." });

    const customerId = await ensureAsaasCustomer(user);

    // ✅ preço: você decide.
    // Exemplo: R$ 1,99 por crédito
    const pricePerCredit = Number(process.env.CREDIT_PRICE || 1.99);
    const value = Number((qty * pricePerCredit).toFixed(2));

    // vencimento: hoje
    const dueDate = new Date();
    const yyyy = dueDate.getFullYear();
    const mm = String(dueDate.getMonth() + 1).padStart(2, "0");
    const dd = String(dueDate.getDate()).padStart(2, "0");
    const dueDateStr = `${yyyy}-${mm}-${dd}`;

    const externalReference = buildExternalReferenceCredits({ userId, qty });

    // Cria cobrança PIX
    const payment = await asaas.createPayment({
      customer: customerId,
      billingType: "PIX",
      value,
      dueDate: dueDateStr,
      description: `LexDraft - Compra de ${qty} crédito(s)`,
      externalReference,
    });

    // (Opcional) Buscar QRCode PIX
    // No Asaas normalmente você consulta um endpoint de pix details pelo payment.id.
    // Se seu asaas.service já tem getPixQrCode(paymentId), use.
    let pix = null;
    if (asaas.getPixQrCode) {
      try {
        pix = await asaas.getPixQrCode(payment.id);
      } catch (e) {
        // não bloqueia o fluxo
        pix = null;
      }
    }

    return res.json({
      ok: true,
      paymentId: payment.id,
      value: payment.value,
      status: payment.status,
      invoiceUrl: payment.invoiceUrl, // link pra pagar
      externalReference,
      pix, // pode vir null
    });
  } catch (err) {
    console.error("buyCreditsPix:", err?.response?.data || err);
    return res.status(500).json({ error: "Erro ao criar cobrança PIX." });
  }
};

// =========================
// SUBSCRIBE (assinatura mensal)
// =========================
exports.subscribe = async (req, res) => {
  try {
    const userId = req.userId;
    const { plan } = req.body; // "PRO" | "PREMIUM" etc

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "Usuário não encontrado." });

    // 🔧 Defina seus planos aqui
    // Exemplo: PRO = 30 créditos/mês
    const PLANS = {
      PRO: { monthlyCredits: 30, value: 59.9 },
      PREMIUM: { monthlyCredits: 100, value: 149.9 },
    };

    const selected = PLANS[String(plan || "").toUpperCase()];
    if (!selected) return res.status(400).json({ error: "Plano inválido." });

    const customerId = await ensureAsaasCustomer(user);

    // Se já tem subscription e você quer impedir duplicar:
    if (user.subscriptionId) {
      return res.status(400).json({ error: "Você já possui uma assinatura ativa no sistema." });
    }

    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const nextDueDate = `${yyyy}-${mm}-${dd}`;

    const externalReference = buildExternalReferenceSub({
      userId,
      plan: String(plan).toUpperCase(),
      monthlyCredits: selected.monthlyCredits,
    });

    const subscription = await asaas.createSubscription({
      customer: customerId,
      billingType: "PIX", // dá pra usar BOLETO/CREDIT_CARD também
      value: selected.value,
      nextDueDate,
      cycle: "MONTHLY",
      description: `LexDraft - Assinatura ${String(plan).toUpperCase()} (${selected.monthlyCredits} créditos/mês)`,
      externalReference,
    });

    await prisma.user.update({
      where: { id: userId },
      data: {
        plan: String(plan).toUpperCase(),
        subscriptionId: subscription.id,
      },
    });

    return res.json({
      ok: true,
      subscriptionId: subscription.id,
      status: subscription.status,
      externalReference,
    });
  } catch (err) {
    console.error("subscribe:", err?.response?.data || err);
    return res.status(500).json({ error: "Erro ao criar assinatura." });
  }
};
