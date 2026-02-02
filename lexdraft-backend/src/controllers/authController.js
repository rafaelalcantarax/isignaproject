const prisma = require("../lib/prisma");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

function genCode(length = 6) {
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  return String(Math.floor(min + Math.random() * (max - min + 1)));
}

const EmailService = require("../services/emailService");
const WhatsAppService = require("../services/whatsappService");

const JWT_SECRET = process.env.JWT_SECRET || "dev_jwt_secret_change_me";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

// ======================================================
// REGISTER
// ======================================================
exports.register = async (req, res) => {
  try {
    const { name, email, phone, howFound, cpfCnpj } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: "name e email são obrigatórios" });
    }

    if (!cpfCnpj) {
      return res.status(400).json({ error: "cpfCnpj é obrigatório" });
    }

    const emailNorm = String(email).trim().toLowerCase();
    const phoneNorm = phone ? String(phone).replace(/\D/g, "") : null;
    const cpfCnpjNorm = String(cpfCnpj).replace(/\D/g, "");

    const allSameDigits = (str) => /^(\d)\1+$/.test(str);

    const isValidCPF = (cpf) => {
      if (!cpf || cpf.length !== 11) return false;
      if (allSameDigits(cpf)) return false;

      let sum = 0;
      for (let i = 0; i < 9; i++) sum += Number(cpf[i]) * (10 - i);
      let d1 = (sum * 10) % 11;
      if (d1 === 10) d1 = 0;
      if (d1 !== Number(cpf[9])) return false;

      sum = 0;
      for (let i = 0; i < 10; i++) sum += Number(cpf[i]) * (11 - i);
      let d2 = (sum * 10) % 11;
      if (d2 === 10) d2 = 0;
      return d2 === Number(cpf[10]);
    };

    const isValidCNPJ = (cnpj) => {
      if (!cnpj || cnpj.length !== 14) return false;
      if (allSameDigits(cnpj)) return false;

      const calc = (base, weights) => {
        let sum = 0;
        for (let i = 0; i < weights.length; i++) {
          sum += Number(base[i]) * weights[i];
        }
        const mod = sum % 11;
        return mod < 2 ? 0 : 11 - mod;
      };

      const d1 = calc(cnpj, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
      if (d1 !== Number(cnpj[12])) return false;

      const d2 = calc(cnpj, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
      return d2 === Number(cnpj[13]);
    };

    const isValidCpfCnpj = (value) => {
      if (!value) return false;
      if (value.length === 11) return isValidCPF(value);
      if (value.length === 14) return isValidCNPJ(value);
      return false;
    };

    if (!isValidCpfCnpj(cpfCnpjNorm)) {
      return res.status(400).json({ error: "CPF/CNPJ inválido." });
    }

    const existingByEmail = await prisma.user.findUnique({
      where: { email: emailNorm },
      select: { id: true },
    });
    if (existingByEmail) {
      return res.status(409).json({ error: "Este e-mail já está cadastrado." });
    }

    if (phoneNorm) {
      const existingByPhone = await prisma.user.findFirst({
        where: { phone: phoneNorm },
        select: { id: true },
      });
      if (existingByPhone) {
        return res.status(409).json({ error: "Este telefone já está cadastrado." });
      }
    }

    const existingByCpf = await prisma.user.findFirst({
      where: { cpfCnpj: cpfCnpjNorm },
      select: { id: true },
    });
    if (existingByCpf) {
      return res.status(409).json({ error: "Este CPF/CNPJ já está cadastrado." });
    }

    // ✅ confirmed começa false por padrão (default do Prisma)
    const user = await prisma.user.create({
      data: {
        name: String(name).trim(),
        email: emailNorm,
        phone: phoneNorm,
        cpfCnpj: cpfCnpjNorm,
        howFound: howFound ? String(howFound) : null,
        emailVerified: false,
        phoneVerified: false,
        // confirmed: false, // nem precisa (default)
      },
    });

    const code = genCode(6);
    const expires = addMinutes(new Date(), 15);

    await prisma.verificationCode.deleteMany({
      where: { userId: user.id, tipo: "EMAIL" },
    });

    await prisma.verificationCode.create({
      data: {
        userId: user.id,
        tipo: "EMAIL",
        code: String(code),
        expiresAt: expires,
      },
    });

    if (EmailService?.sendCode) await EmailService.sendCode(emailNorm, code);
    else if (EmailService?.sendEmailCode) await EmailService.sendEmailCode(emailNorm, code);
    else console.warn("⚠️ EmailService não encontrado/sem método sendCode.");

    return res.json({
      success: true,
      message: "Código enviado no e-mail",
      userId: user.id,
    });
  } catch (error) {
    if (error?.code === "P2002") {
      const target = Array.isArray(error?.meta?.target)
        ? error.meta.target.join(",")
        : String(error?.meta?.target || "");
      return res.status(409).json({
        error: "Dados já cadastrados (email/telefone/CPF/CNPJ).",
        target,
      });
    }

    console.error("register:", error);
    return res.status(500).json({
      success: false,
      error: error?.response?.data || error?.message || "Erro ao registrar",
    });
  }
};

// ======================================================
// VERIFY EMAIL
// ======================================================
exports.verifyEmail = async (req, res) => {
  const { email, userId, code } = req.body;

  if (!code || (!email && !userId)) {
    return res.status(400).json({ error: "Informe code e email (ou userId)" });
  }

  try {
    const user = userId
      ? await prisma.user.findUnique({ where: { id: userId } })
      : await prisma.user.findUnique({ where: { email: String(email).trim().toLowerCase() } });

    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });

    const row = await prisma.verificationCode.findFirst({
      where: {
        userId: user.id,
        tipo: "EMAIL",
        code: String(code),
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!row) return res.status(400).json({ error: "Código inválido ou expirado" });

    await prisma.$transaction([
      prisma.verificationCode.delete({ where: { id: row.id } }),
      prisma.user.update({ where: { id: user.id }, data: { emailVerified: true } }),
    ]);

    return res.json({ success: true, message: "E-mail verificado" });
  } catch (e) {
    console.error("verifyEmail:", e);
    return res.status(500).json({ error: e.message });
  }
};

// ======================================================
// SEND WHATS
// ======================================================
exports.sendWhats = async (req, res) => {
  const { email, userId, phone } = req.body;

  try {
    let user = null;

    if (userId) user = await prisma.user.findUnique({ where: { id: userId } });
    else if (email) user = await prisma.user.findUnique({ where: { email: String(email).trim().toLowerCase() } });
    else if (phone) user = await prisma.user.findFirst({ where: { phone: String(phone).replace(/\D/g, "") } });

    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });

    if (!user.emailVerified) {
      return res.status(400).json({ error: "Confirme o e-mail antes do WhatsApp" });
    }

    if (!user.phone) return res.status(400).json({ error: "Usuário sem telefone cadastrado" });

    const code = genCode(6);
    const expires = addMinutes(new Date(), 10);

    await prisma.verificationCode.deleteMany({
      where: { userId: user.id, tipo: "WHATSAPP" },
    });

    await prisma.verificationCode.create({
      data: {
        userId: user.id,
        tipo: "WHATSAPP",
        code: String(code),
        expiresAt: expires,
      },
    });

    const msg = `🔐 Seu código de verificação LexDraft é: *${code}* (válido por 10 min)`;
    const result = await WhatsAppService.sendCode(user.phone, msg);

    return res.json({ success: true, message: "Código enviado no WhatsApp", result });
  } catch (error) {
    console.error("sendWhats:", error);
    return res.status(500).json({
      success: false,
      error: error.response?.data || error.message,
    });
  }
};

// ======================================================
// VERIFY WHATS
// ======================================================
exports.verifyWhats = async (req, res) => {
  const { email, userId, code } = req.body;

  if (!code || (!email && !userId)) {
    return res.status(400).json({ error: "Informe code e email (ou userId)" });
  }

  try {
    const user = userId
      ? await prisma.user.findUnique({ where: { id: userId } })
      : await prisma.user.findUnique({ where: { email: String(email).trim().toLowerCase() } });

    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });

    const row = await prisma.verificationCode.findFirst({
      where: {
        userId: user.id,
        tipo: "WHATSAPP",
        code: String(code),
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!row) return res.status(400).json({ error: "Código inválido ou expirado" });

    await prisma.$transaction([
      prisma.verificationCode.delete({ where: { id: row.id } }),
      prisma.user.update({ where: { id: user.id }, data: { phoneVerified: true } }),
    ]);

    return res.json({ success: true, message: "WhatsApp verificado" });
  } catch (e) {
    console.error("verifyWhats:", e);
    return res.status(500).json({ error: e.message });
  }
};
// ======================================================
// RESEND EMAIL CODE (não cria usuário)
// ======================================================
exports.resendEmail = async (req, res) => {
  try {
    const { email, userId } = req.body;

    if (!email && !userId) {
      return res.status(400).json({ error: "Informe email (ou userId)" });
    }

    const user = userId
      ? await prisma.user.findUnique({ where: { id: userId } })
      : await prisma.user.findUnique({
          where: { email: String(email).trim().toLowerCase() },
        });

    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });

    const code = genCode(6);
    const expires = addMinutes(new Date(), 15);

    await prisma.verificationCode.deleteMany({
      where: { userId: user.id, tipo: "EMAIL" },
    });

    await prisma.verificationCode.create({
      data: {
        userId: user.id,
        tipo: "EMAIL",
        code: String(code),
        expiresAt: expires,
      },
    });

    if (EmailService?.sendCode) await EmailService.sendCode(user.email, code);
    else if (EmailService?.sendEmailCode) await EmailService.sendEmailCode(user.email, code);
    else console.warn("⚠️ EmailService não encontrado/sem método sendCode.");

    return res.json({ success: true, message: "Código reenviado no e-mail" });
  } catch (e) {
    console.error("resendEmail:", e);
    return res.status(500).json({ error: e.message || "Erro ao reenviar e-mail" });
  }
};

// ======================================================
// RESEND WHATSAPP CODE (não cria usuário)
// ======================================================
exports.resendWhats = async (req, res) => {
  try {
    const { email, userId } = req.body;

    if (!email && !userId) {
      return res.status(400).json({ error: "Informe email (ou userId)" });
    }

    const user = userId
      ? await prisma.user.findUnique({ where: { id: userId } })
      : await prisma.user.findUnique({
          where: { email: String(email).trim().toLowerCase() },
        });

    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });

    // mantém tua regra: WhatsApp só depois do e-mail
    if (!user.emailVerified) {
      return res.status(400).json({ error: "Confirme o e-mail antes do WhatsApp" });
    }

    if (!user.phone) {
      return res.status(400).json({ error: "Usuário sem telefone cadastrado" });
    }

    const code = genCode(6);
    const expires = addMinutes(new Date(), 10);

    await prisma.verificationCode.deleteMany({
      where: { userId: user.id, tipo: "WHATSAPP" },
    });

    await prisma.verificationCode.create({
      data: {
        userId: user.id,
        tipo: "WHATSAPP",
        code: String(code),
        expiresAt: expires,
      },
    });

    const msg = `🔐 Seu código de verificação LexDraft é: *${code}* (válido por 10 min)`;
    const result = await WhatsAppService.sendCode(user.phone, msg);

    return res.json({ success: true, message: "Código reenviado no WhatsApp", result });
  } catch (e) {
    console.error("resendWhats:", e);
    return res.status(500).json({ error: e.message || "Erro ao reenviar WhatsApp" });
  }
};


// ======================================================
// SET PASSWORD
// ======================================================
exports.setPassword = async (req, res) => {
  try {
    const { email, userId, password } = req.body;

    if (!password || (!email && !userId)) {
      return res.status(400).json({ error: "Informe password e email (ou userId)" });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ error: "A senha deve ter pelo menos 6 caracteres." });
    }

    const user = userId
      ? await prisma.user.findUnique({ where: { id: userId } })
      : await prisma.user.findUnique({ where: { email: String(email).trim().toLowerCase() } });

    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });

    if (!user.emailVerified || !user.phoneVerified) {
      return res.status(400).json({
        error: "Finalize as verificações (e-mail e WhatsApp) antes de definir senha.",
      });
    }

    const hash = await bcrypt.hash(String(password), 10);

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hash },
    });

    return res.json({ success: true, message: "Senha definida com sucesso" });
  } catch (e) {
    console.error("setPassword:", e);
    return res.status(500).json({ error: e.message });
  }
};

// ======================================================
// LOGIN (agora devolve confirmed)
// ======================================================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "email e password são obrigatórios" });
    }

    const emailNorm = String(email).trim().toLowerCase();

    const user = await prisma.user.findUnique({ where: { email: emailNorm } });
    if (!user) return res.status(401).json({ error: "E-mail ou senha inválidos." });

    if (!user.password) {
      return res.status(400).json({ error: "Conta ainda não possui senha. Finalize o cadastro." });
    }

    const ok = await bcrypt.compare(String(password), user.password);
    if (!ok) return res.status(401).json({ error: "E-mail ou senha inválidos." });

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    const planCredits = Number(user.planCredits ?? 0);
    const oneOffCredits = Number(user.oneOffCredits ?? 0);
    const creditsTotal = planCredits + oneOffCredits;

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        plan: user.plan,

        // ✅ créditos
        planCredits,
        oneOffCredits,
        creditsTotal,
        credits: creditsTotal, // compat

        // ✅ confirmações
        confirmed: Boolean(user.confirmed),
        confirmedAt: user.confirmedAt,

        emailVerified: user.emailVerified,
        phoneVerified: user.phoneVerified,
      },
    });
  } catch (e) {
    console.error("login:", e);
    return res.status(500).json({ error: e.message });
  }
};

// ======================================================
// CHANGE PASSWORD (protegida)
// ======================================================
exports.changePassword = async (req, res) => {
  try {
    const userId = req.userId;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Informe a senha atual e a nova senha." });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({ error: "A nova senha deve ter pelo menos 6 caracteres." });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "Usuário não encontrado." });

    if (!user.password) {
      return res.status(400).json({ error: "Conta sem senha. Finalize o cadastro." });
    }

    const ok = await bcrypt.compare(String(currentPassword), user.password);
    if (!ok) return res.status(401).json({ error: "Senha atual incorreta." });

    const newHash = await bcrypt.hash(String(newPassword), 10);

    await prisma.user.update({
      where: { id: userId },
      data: { password: newHash },
    });

    return res.json({ ok: true });
  } catch (err) {
    console.error("changePassword:", err);
    return res.status(500).json({ error: "Erro ao alterar senha." });
  }
};

// ======================================================
// ME (agora devolve confirmed)
// ======================================================
exports.me = async (req, res) => {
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

        planCredits: true,
        oneOffCredits: true,

        emailVerified: true,
        phoneVerified: true,

        confirmed: true,
        confirmedAt: true,

        createdAt: true,
        subscriptionId: true,
      },
    });

    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });

    const planCredits = Number(user.planCredits ?? 0);
    const oneOffCredits = Number(user.oneOffCredits ?? 0);
    const creditsTotal = planCredits + oneOffCredits;

    return res.json({
      user: {
        ...user,
        planCredits,
        oneOffCredits,
        creditsTotal,
        credits: creditsTotal, // compat
        confirmed: Boolean(user.confirmed),
      },
    });
  } catch (err) {
    console.error("me:", err);
    return res.status(500).json({ error: "Erro ao carregar usuário" });
  }
};
