const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");
const asaasService = require("../services/asaas.service");

function parseCreditsFromExternalReference(externalReference) {
  // LEXDRAFT|CREDITS|30|USER|<userId>
  if (!externalReference) return null;
  const parts = String(externalReference).split("|");
  if (parts.length < 5) return null;

  const [app, kind, creditsStr, userLabel, userId] = parts;

  if (app !== "LEXDRAFT") return null;
  if (kind !== "CREDITS") return null;
  if (userLabel !== "USER") return null;

  const credits = Number(creditsStr);
  if (!Number.isFinite(credits) || credits <= 0) return null;

  return { type: "CREDITS", credits, userId };
}

function parseSubFromExternalReference(externalReference) {
  // LEXDRAFT|SUB|PRO|30|USER|<userId>
  if (!externalReference) return null;
  const parts = String(externalReference).split("|");
  if (parts.length < 6) return null;

  const [app, kind, plan, creditsStr, userLabel, userId] = parts;

  if (app !== "LEXDRAFT") return null;
  if (kind !== "SUB") return null;
  if (userLabel !== "USER") return null;

  const credits = Number(creditsStr);
  if (!Number.isFinite(credits) || credits <= 0) return null;

  const planKey = String(plan || "").toUpperCase();
  if (!planKey) return null;

  return { type: "SUB", credits, userId, plan: planKey };
}

async function resolveParsedFromPayment(payment) {
  // 1) tenta pelo externalReference do payment
  const parsedCredits = parseCreditsFromExternalReference(payment.externalReference);
  const parsedSub = parseSubFromExternalReference(payment.externalReference);
  if (parsedCredits || parsedSub) return parsedCredits || parsedSub;

  // 2) fallback: pagamento veio de subscription e o externalReference não veio no payment
  if (payment.subscription) {
    try {
      const subscription = await asaasService.getSubscription(payment.subscription);
      return parseSubFromExternalReference(subscription?.externalReference);
    } catch (e) {
      return null;
    }
  }

  return null;
}

router.post("/asaas", async (req, res) => {
  try {
    const token = req.headers["asaas-access-token"];
    const expected = process.env.ASAAS_WEBHOOK_TOKEN;

    if (expected && token !== expected) {
      return res.status(401).json({ error: "Webhook token inválido" });
    }

    const { event, payment } = req.body || {};
    if (!event || !payment?.id) {
      return res.status(400).json({ error: "Payload inválido" });
    }

    // só processa quando confirmado/recebido
    const paid = event === "PAYMENT_CONFIRMED" || event === "PAYMENT_RECEIVED";
    if (!paid) return res.json({ ok: true });

    const parsed = await resolveParsedFromPayment(payment);
    if (!parsed) return res.json({ ok: true });

    const { credits, userId } = parsed;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.json({ ok: true });

    // ✅ IDEMPOTÊNCIA: registra payment.id com UNIQUE
    try {
      await prisma.billingCreditLog.create({
        data: {
          paymentId: payment.id,
          userId,
          type: parsed.type,
          credits,
        },
      });
    } catch (e) {
      // já processado
      return res.json({ ok: true, duplicate: true });
    }

    // ✅ Atualização do usuário
    let dataUpdate = {};

    if (parsed.type === "CREDITS") {
      dataUpdate = {
        oneOffCredits: { increment: credits },
        lastCreditedPaymentId: payment.id,
      };
    } else if (parsed.type === "SUB") {
      dataUpdate = {
        plan: parsed.plan,
        planCredits: credits, // SET
        planCreditsResetAt: new Date(),
        lastCreditedPaymentId: payment.id,
      };

      if (payment.subscription) {
        dataUpdate.subscriptionId = payment.subscription;
      }
    } else {
      return res.json({ ok: true });
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        ...dataUpdate,
        confirmed: true,
        confirmedAt: user.confirmedAt || new Date(),
      },
    });

    return res.json({
      ok: true,
      credited: credits,
      type: parsed.type,
      plan: parsed.type === "SUB" ? parsed.plan : undefined,
    });
  } catch (err) {
    return res.status(500).json({ error: "Erro no webhook" });
  }
});

module.exports = router;
