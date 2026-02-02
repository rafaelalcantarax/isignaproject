// src/services/auth.services.js
import { api } from "./api";

/**
 * Normaliza mensagem de erro do backend
 */
function getErrorMessage(err, fallback = "Erro inesperado. Tente novamente.") {
  return (
    err?.response?.data?.error ||
    err?.response?.data?.message ||
    err?.message ||
    fallback
  );
}

/**
 * Salva token JWT
 */
function persistToken(token) {
  if (!token) return;
  localStorage.setItem("token", token);
  api.defaults.headers.common.Authorization = `Bearer ${token}`;
}

/**
 * Limpa autenticação
 */
export function clearAuth() {
  localStorage.removeItem("token");
  delete api.defaults.headers.common.Authorization;
}

/**
 * Inicializa header com token salvo
 */
export function initAuthHeaderFromStorage() {
  const token = localStorage.getItem("token");
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  }
}

/* ============================================================================
   1) REGISTER — cria usuário + envia EMAIL TOKEN
============================================================================ */
export async function registerUser({
  name,
  email,
  phone,
  cpfCnpj,
  howFound,
}) {
  try {
    const { data } = await api.post("/auth/register", {
      name,
      email,
      phone,
      cpfCnpj,
      howFound,
    });
    return data;
  } catch (err) {
    throw new Error(
      getErrorMessage(err, "Não foi possível realizar o cadastro.")
    );
  }
}

/* ============================================================================
   2) VERIFY EMAIL
============================================================================ */
export async function verifyEmail({ email, code }) {
  try {
    const { data } = await api.post("/auth/verify-email", { email, code });
    return data;
  } catch (err) {
    throw new Error(
      getErrorMessage(err, "Código inválido ou expirado.")
    );
  }
}

/* ============================================================================
   3) RESEND EMAIL CODE  ✅ (SEM CADASTRAR USUÁRIO)
============================================================================ */
export async function resendEmailCode({ email }) {
  try {
    const { data } = await api.post("/auth/resend-email", { email });
    return data;
  } catch (err) {
    throw new Error(
      getErrorMessage(err, "Não foi possível reenviar o código por e-mail.")
    );
  }
}

/* ============================================================================
   4) SEND WHATSAPP CODE (usa EMAIL como chave)
============================================================================ */
export async function sendWhatsappCode({ email }) {
  try {
    const { data } = await api.post("/auth/send-whatsapp", { email });
    return data;
  } catch (err) {
    throw new Error(
      getErrorMessage(err, "Não foi possível enviar o código por WhatsApp.")
    );
  }
}

/* ============================================================================
   5) VERIFY WHATSAPP (usa EMAIL + CODE)
============================================================================ */
export async function verifyWhatsapp({ email, code }) {
  try {
    const { data } = await api.post("/auth/verify-whatsapp", {
      email,
      code,
    });
    return data;
  } catch (err) {
    throw new Error(
      getErrorMessage(err, "Código inválido ou expirado.")
    );
  }
}

/* ============================================================================
   6) RESEND WHATSAPP CODE (usa EMAIL)
============================================================================ */
export async function resendWhatsappCode({ email }) {
  try {
    const { data } = await api.post("/auth/resend-whatsapp", { email });
    return data;
  } catch (err) {
    throw new Error(
      getErrorMessage(err, "Não foi possível reenviar o código do WhatsApp.")
    );
  }
}

/* ============================================================================
   7) SET PASSWORD (após email + whatsapp verificados)
============================================================================ */
export async function setPassword({ email, password }) {
  try {
    const { data } = await api.post("/auth/set-password", {
      email,
      password,
    });
    return data;
  } catch (err) {
    throw new Error(
      getErrorMessage(err, "Não foi possível criar a senha.")
    );
  }
}

/* ============================================================================
   8) LOGIN
============================================================================ */
export async function login({ email, password }) {
  try {
    const { data } = await api.post("/auth/login", { email, password });

    if (data?.token) {
      persistToken(data.token);
    }

    return data;
  } catch (err) {
    throw new Error(
      getErrorMessage(err, "E-mail ou senha inválidos.")
    );
  }
}
