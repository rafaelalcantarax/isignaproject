const crypto = require("crypto");
const prisma = require("../prisma"); // ajuste se seu prisma client estiver em outro caminho
const emailService = require("../services/emailService"); // ajuste pro seu serviço real

function buildPublicSignLink(token) {
  const base = process.env.FRONTEND_URL || "http://localhost:5173";
  return `${base}/public/sign/${token}`;
}

exports.sendSignatureLinks = async (req, res) => {
  try {
    const { id } = req.params;

    // Carrega contrato + assinantes
    const contract = await prisma.contract.findUnique({
      where: { id },
      include: { signers: true },
    });

    if (!contract) return res.status(404).json({ error: "Contrato não encontrado." });

    // Se todos assinados, não faz nada (opcional, mas recomendado)
    const allSigned =
      contract.signers.length > 0 &&
      contract.signers.every((s) => s.status === "SIGNED");

    if (allSigned) {
      return res.json({ message: "Contrato já está 100% assinado.", sent: 0, skippedSigned: contract.signers.length });
    }

    // Filtra pendentes
    const pending = contract.signers.filter((s) => s.status === "PENDING");

    if (pending.length === 0) {
      return res.json({ message: "Não há assinantes pendentes.", sent: 0, skippedSigned: contract.signers.length });
    }

    // Para cada assinante pendente: garantir token + sign_url e enviar email
    let sent = 0;

    for (const signer of pending) {
      // precisa ter email pra enviar (se não tiver, pula)
      if (!signer.email) continue;

      // garante token
      const token = signer.token_assinatura || crypto.randomUUID();

      // monta link público
      const link = buildPublicSignLink(token);

      // atualiza no banco se necessário
      if (!signer.token_assinatura || signer.sign_url !== link) {
        await prisma.contractSigner.update({
          where: { id: signer.id },
          data: {
            token_assinatura: token,
            sign_url: link,
          },
        });
      }

      // envia e-mail
      await emailService.sendMail({
        to: signer.email,
        subject: `Assinatura do contrato: ${contract.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.4;">
            <h2>Assinatura de contrato</h2>
            <p>Olá${signer.nome ? `, ${signer.nome}` : ""}! Você tem um contrato para assinar.</p>
            <p>Clique no botão abaixo para abrir e assinar:</p>
            <p style="margin: 20px 0;">
              <a href="${link}" style="background:#111827;color:#fff;padding:12px 16px;border-radius:8px;text-decoration:none;display:inline-block;">
                Assinar contrato
              </a>
            </p>
            <p>Se não conseguir clicar, copie e cole no navegador:</p>
            <p>${link}</p>
          </div>
        `,
      });

      sent++;
    }

    return res.json({
      message: `Links enviados para ${sent} assinante(s).`,
      sent,
      skippedSigned: contract.signers.length - pending.length,
      totalSigners: contract.signers.length,
    });
  } catch (err) {
    console.error("sendSignatureLinks error:", err);
    return res.status(500).json({ error: "Erro ao enviar links de assinatura." });
  }
};
