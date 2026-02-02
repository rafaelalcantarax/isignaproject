// src/services/asaas.service.js
const axios = require("axios");

const asaas = axios.create({
  baseURL: process.env.ASAAS_BASE_URL || "https://api.asaas.com/v3",
  headers: {
    "Content-Type": "application/json",
    access_token: process.env.ASAAS_API_KEY, // token do Asaas
  },
});

// ======================================================
// CUSTOMER
// ======================================================
async function createCustomer({ name, email, cpfCnpj, mobilePhone }) {
  const { data } = await asaas.post("/customers", {
    name,
    email,
    cpfCnpj, // obrigatório pro PIX
    mobilePhone, // opcional
  });
  return data;
}

async function getCustomer(customerId) {
  const { data } = await asaas.get(`/customers/${customerId}`);
  return data;
}

async function updateCustomer(customerId, payload) {
  // Asaas costuma aceitar POST para update do customer (não PUT).
  const { data } = await asaas.post(`/customers/${customerId}`, payload);
  return data;
}

// ======================================================
// CRÉDITOS AVULSOS - PIX
// ======================================================
async function createPixPayment({ customerId, value, description, externalReference }) {
  const dueDate = new Date().toISOString().slice(0, 10);

  const { data } = await asaas.post("/payments", {
    customer: customerId,
    billingType: "PIX",
    value,
    dueDate,
    description,
    externalReference,
  });

  return data;
}

async function getPixQrCode(paymentId) {
  const { data } = await asaas.get(`/payments/${paymentId}/pixQrCode`);
  return data; // { encodedImage, payload, expirationDate }
}

// ======================================================
// CRÉDITOS AVULSOS - CARTÃO
// ======================================================
async function createCardPayment({
  customerId,
  value,
  description,
  externalReference,
  creditCard,
  creditCardHolderInfo,
  installmentCount = 1,
  installmentValue,
}) {
  const dueDate = new Date().toISOString().slice(0, 10);

  const finalInstallmentValue =
    installmentValue || Number((Number(value) / Number(installmentCount || 1)).toFixed(2));

  const { data } = await asaas.post("/payments", {
    customer: customerId,
    billingType: "CREDIT_CARD",
    value,
    dueDate,
    description,
    externalReference,
    installmentCount,
    installmentValue: finalInstallmentValue,
    creditCard,
    creditCardHolderInfo,
  });

  return data;
}

// ======================================================
// ASSINATURA - PIX / CARTÃO
// ======================================================
async function createSubscription({
  customerId,
  billingType = "PIX",
  value,
  nextDueDate,
  cycle = "MONTHLY",
  description,
  externalReference,
}) {
  const { data } = await asaas.post("/subscriptions", {
    customer: customerId,
    billingType,
    value,
    nextDueDate,
    cycle,
    description,
    externalReference,
  });

  return data; // { id, status, ... }
}

async function createCardSubscription({
  customerId,
  value,
  nextDueDate,
  cycle = "MONTHLY",
  description,
  externalReference,
  creditCard,
  creditCardHolderInfo,
}) {
  const { data } = await asaas.post("/subscriptions", {
    customer: customerId,
    billingType: "CREDIT_CARD",
    value,
    nextDueDate,
    cycle,
    description,
    externalReference,
    creditCard,
    creditCardHolderInfo,
  });

  return data;
}

// ======================================================
// ✅ LISTAR COBRANÇAS DA ASSINATURA
// ======================================================
async function listSubscriptionPayments(subscriptionId, params = {}) {
  // Endpoint oficial: GET /subscriptions/{id}/payments
  // params comuns: { limit, offset }
  const { data } = await asaas.get(`/subscriptions/${subscriptionId}/payments`, {
    params: {
      limit: params.limit ?? 10,
      offset: params.offset ?? 0,
      ...params,
    },
  });
  return data; // { data: [payments...] }
}

// ======================================================
// ✅ LISTAR PAYMENTS (filtro por subscription etc.)
// GET /payments?subscription=SUB_ID
// ======================================================
async function listPayments(params = {}) {
  const { data } = await asaas.get(`/payments`, { params });
  return data; // { data: [...] }
}

// ======================================================
// 🔹 HELPERS PARA CONSULTAS
// ======================================================
async function getPayment(paymentId) {
  const { data } = await asaas.get(`/payments/${paymentId}`);
  return data;
}

async function getSubscription(subscriptionId) {
  const { data } = await asaas.get(`/subscriptions/${subscriptionId}`);
  return data;
}

// ======================================================
// CANCELAR ASSINATURA
// ======================================================
async function cancelSubscription(subscriptionId) {
  const { data } = await asaas.delete(`/subscriptions/${subscriptionId}`);
  return data;
}

module.exports = {
  // Customer
  createCustomer,
  getCustomer,
  updateCustomer,

  // Avulso
  createPixPayment,
  getPixQrCode,
  createCardPayment,

  // Assinatura
  createSubscription,
  createCardSubscription,
  listSubscriptionPayments,
  listPayments, // ✅ ADD

  // Helpers
  getPayment,
  getSubscription,

  // Cancelamento
  cancelSubscription,
};
