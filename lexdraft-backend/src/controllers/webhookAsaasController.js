const prisma = require("../lib/prisma"); // ajuste

function parseExternalReference(ext) {
  // formatos:
  // LEXDRAFT|CREDITS|30|USER|<userId>
  // LEXDRAFT|SUB|PRO|30|USER|<userId>
  if (!ext || typeof ext !== "string") return null;

  const parts = ext.split("|");
  if (parts.length < 5) return null;
  if (parts[0] !== "LEXDRAFT") return null;

  const kind = parts[1]; // CREDITS ou SUB

  if (kind === "CREDITS") {
    // LEXDRAFT|CREDITS|30|USER|<id>
    const qty = Number(parts[2]);
    const userId = parts[4];
    if (!userId) return null;
    return { kind: "CREDITS", qty, userId };
  }

  if (kind === "SUB") {
    // LEXDRAFT|SUB|PRO|30|USER|<id>
    const plan = String(parts[2] || "").toUpperCase();
    const monthlyCredits = Number(parts[3]);
    const userId = parts[5];
    if (!userId) return null;
    if (!plan) return null;
    return { kind: "SUB", plan, monthlyCredits, userId };
  }

  return null;
}

function isPaidEvent(eventName) {
  return eventName === "PAYMENT_CONFIRMED" || eventName === "PAYMENT_RECEIVED";
}

exports.asaasWebhook = async (req, res) => {
  try {
    const token = req.headers["asaas-access-token"];
    if (process.env.ASAAS_WEBHOOK_TOKEN) {
      if (!token || token !== process.env.ASAAS_WEBHOOK_TOKEN) {
        return res.status(401).json({ error: "Webhook token inválido" });
      }
    }

    const payload = req.body;
    const event = payload?.event;
    const payment = payload?.payment;
    const paymentId = payment?.id;

    if (!event || !paymentId) {
      return res.status(200).json({ ok: true, ignored: true });
    }

    if (!isPaidEvent(event)) {
      return res.status(200).json({ ok: true, ignored: true, event });
    }

    const externalReference = payment?.externalReference || payload?.externalReference;
    const parsed = parseExternalReference(externalReference);

    if (!parsed?.userId) {
      return res
        .status(200)
        .json({ ok: true, ignored: true, reason: "no externalReference/userId" });
    }

    // ✅ garante user
    const user = await prisma.user.findUnique({ where: { id: parsed.userId } });
    if (!user) {
      return res.status(200).json({ ok: true, ignored: true, reason: "user not found" });
    }

    // ✅ IDEMPOTÊNCIA REAL: paymentId único no BillingCreditLog
    try {
      await prisma.billingCreditLog.create({
        data: {
          paymentId,
          userId: user.id,
          type: parsed.kind, // CREDITS ou SUB
          credits: parsed.kind === "CREDITS" ? Number(parsed.qty || 0) : Number(parsed.monthlyCredits || 0),
        },
      });
    } catch (e) {
      // Unique violation => já processado
      return res.status(200).json({ ok: true, duplicated: true });
    }

    const now = new Date();

    const planCredits = Number(user.planCredits ?? 0);
    const oneOffCredits = Number(user.oneOffCredits ?? 0);

    if (parsed.kind === "CREDITS") {
      const add = Number(parsed.qty || 0);
      if (!Number.isFinite(add) || add <= 0) {
        return res.status(200).json({ ok: true, ignored: true, reason: "invalid credits qty" });
      }

      const newOneOff = oneOffCredits + add;
      const newTotal = planCredits + newOneOff;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          oneOffCredits: { increment: add },
          lastCreditedPaymentId: paymentId,

          // ✅ compat: manter credits total
          credits: newTotal,
        },
      });

      return res.status(200).json({ ok: true, credited: add, kind: "CREDITS" });
    }

    if (parsed.kind === "SUB") {
      const monthly = Number(parsed.monthlyCredits || 0);
      if (!Number.isFinite(monthly) || monthly <= 0) {
        return res.status(200).json({ ok: true, ignored: true, reason: "invalid monthlyCredits" });
      }

      const plan = String(parsed.plan || "").toUpperCase();

      const newTotal = monthly + oneOffCredits;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          plan,
          planCredits: monthly, // ✅ SET (não acumula)
          planCreditsResetAt: now,
          lastCreditedPaymentId: paymentId,

          // ✅ compat: manter credits total
          credits: newTotal,
        },
      });

      return res.status(200).json({ ok: true, credited: monthly, kind: "SUB", plan });
    }

    return res.status(200).json({ ok: true, ignored: true, reason: "unknown kind" });
  } catch (err) {
    console.error("asaasWebhook:", err?.response?.data || err);
    return res.status(500).json({ error: "Webhook error" });
  }
};
