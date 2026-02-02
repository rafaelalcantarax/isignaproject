// src/routes/auth.routes.js
const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const auth = require("../middlewares/auth.middleware");

// Cadastro / início do fluxo (dispara tokens)
router.post("/register", authController.register);

// Verificações
router.post("/verify-email", authController.verifyEmail);
router.post("/verify-whatsapp", authController.verifyWhats);

// Envio de token (primeiro envio automático ou manual)
router.post("/send-whatsapp", authController.sendWhats);

// ✅ Reenvio (sem cadastrar usuário de novo)
router.post("/resend-email", authController.resendEmail);
router.post("/resend-whatsapp", authController.resendWhats);

// Senha e login
router.post("/set-password", authController.setPassword);
router.post("/login", authController.login);

// Trocar senha (logado)
router.post("/change-password", auth, authController.changePassword);

// Usuário logado
router.get("/me", auth, authController.me);

module.exports = router;
