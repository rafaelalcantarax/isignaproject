import React, { useState, useEffect } from 'react';
import BlankLayout from "./components/BlankLayout";

import { 
  Shield, FileText, Layout, Plus, ChevronRight, PenTool, 
  Lock, CheckCircle, LogOut, ArrowLeft, Loader2, Mail, Smartphone,
  User, Bell, Clock, Search, Filter
} from 'lucide-react';

// --- ESTILOS JURÍDICOS (DESIGN SYSTEM) ---
const STYLE = {
  container: "font-family: 'Times New Roman', serif; padding: 40px; line-height: 1.6; color: #000; max-width: 100%;",
  titleBox: "border: 4px double #000; padding: 15px; text-align: center; font-weight: bold; text-transform: uppercase; margin-bottom: 30px; font-size: 14pt; background-color: #fafafa;",
  clauseTitle: "font-weight: bold; text-decoration: underline; margin-top: 25px; margin-bottom: 10px; text-transform: uppercase; font-size: 12pt;",
  paragraph: "text-align: justify; margin-bottom: 15px; text-indent: 40px; font-size: 12pt;",
  subParagraph: "text-align: justify; margin-bottom: 10px; text-indent: 0px; padding-left: 40px; font-size: 12pt;",
  signatureArea: "margin-top: 60px; display: flex; justify-content: space-between; gap: 20px; flex-wrap: wrap;",
  line: "border-top: 1px solid #000; width: 45%; text-align: center; padding-top: 5px; margin-top: 40px; font-size: 10pt;",
  witnessArea: "margin-top: 40px;",
  headerInfo: "text-align: right; font-size: 10pt; margin-bottom: 40px; font-style: italic;"
};

// --- BIBLIOTECA DE MODELOS ---
const TEMPLATES = [
  // --- IMOBILIÁRIO ---
  {
    id: 'locacao-residencial',
    category: 'Imobiliário',
    title: 'Contrato de Locação Residencial',
    description: 'Instrumento padrão para aluguel de imóveis para fins de moradia (Lei do Inquilinato).',
    content: `
      <div style="${STYLE.container}">
        <div style="${STYLE.titleBox}">CONTRATO DE LOCAÇÃO RESIDENCIAL</div>

        <p style="${STYLE.paragraph}">
          <strong>LOCADOR:</strong> <strong>{{nome_locador}}</strong>, nacionalidade <strong>{{nacionalidade_locador}}</strong>, estado civil <strong>{{estado_civil_locador}}</strong>, profissão <strong>{{profissao_locador}}</strong>, inscrito no CPF sob o nº <strong>{{cpf_locador}}</strong>, residente e domiciliado em <strong>{{endereco_locador}}</strong>.
        </p>

        <p style="${STYLE.paragraph}">
          <strong>LOCATÁRIO:</strong> <strong>{{nome_locatario}}</strong>, nacionalidade <strong>{{nacionalidade_locatario}}</strong>, estado civil <strong>{{estado_civil_locatario}}</strong>, profissão <strong>{{profissao_locatario}}</strong>, inscrito no CPF sob o nº <strong>{{cpf_locatario}}</strong>.
        </p>

        <div style="${STYLE.clauseTitle}">CLÁUSULA PRIMEIRA - DO OBJETO</div>
        <p style="${STYLE.paragraph}">
          O objeto deste contrato é a locação do imóvel residencial situado na <strong>{{endereco_imovel}}</strong>.
        </p>

        <p style="margin-top: 40px; text-align: right;">{{cidade_assinatura}}, {{data_atual}}.</p>

        <div style="${STYLE.signatureArea}">
           <div style="${STYLE.line}">{{nome_locador}}<br>LOCADOR</div>
           <div style="${STYLE.line}">{{nome_locatario}}<br>LOCATÁRIO</div>
        </div>
      </div>
    `
  },

  {
    id: 'administracao-imovel',
    category: 'Imobiliário',
    title: 'Contrato de Administração de Imóvel',
    description: 'Para proprietários que deixam imóveis sob gestão.',
    content: `
      <div style="${STYLE.container}">
        <div style="${STYLE.titleBox}">CONTRATO DE ADMINISTRAÇÃO DE IMÓVEL</div>

        <p style="${STYLE.paragraph}">
          <strong>PROPRIETÁRIO:</strong> {{nome_proprietario}}<br>
          <strong>ADMINISTRADORA:</strong> {{nome_administradora}}, CRECI {{creci_adm}}
        </p>

        <div style="${STYLE.clauseTitle}">TAXAS</div>
        <p style="${STYLE.paragraph}">
          A administradora receberá {{percentual_adm}}% sobre o aluguel.
        </p>

        <div style="${STYLE.signatureArea}">
           <div style="${STYLE.line}">{{nome_proprietario}}</div>
           <div style="${STYLE.line}">{{nome_administradora}}</div>
        </div>
      </div>
    `
  },

  {
    id: 'termo-vistoria',
    category: 'Imobiliário',
    title: 'Termo de Vistoria',
    description: 'Relatório detalhado do estado do imóvel.',
    content: `
      <div style="${STYLE.container}">
        <div style="${STYLE.titleBox}">TERMO DE VISTORIA</div>

        <p style="${STYLE.paragraph}">
          Endereço: <strong>{{endereco_imovel}}</strong> — Data: <strong>{{data_vistoria}}</strong>
        </p>

        <p style="${STYLE.paragraph}">
          Pintura: {{estado_pintura}}<br>
          Pisos: {{estado_pisos}}<br>
          Elétrica: {{estado_eletrica}}<br>
          Hidráulica: {{estado_hidraulica}}<br>
          Observações: {{observacoes_gerais}}
        </p>

        <div style="${STYLE.signatureArea}">
           <div style="${STYLE.line}">Vistoriador</div>
           <div style="${STYLE.line}">Locatário/Comprador</div>
        </div>
      </div>
    `
  },

  {
    id: 'autorizacao-venda',
    category: 'Imobiliário',
    title: 'Autorização de Venda',
    description: 'Permite que o corretor anuncie e venda um imóvel.',
    content: `
      <div style="${STYLE.container}">
        <div style="${STYLE.titleBox}">AUTORIZAÇÃO DE VENDA</div>

        <p style="${STYLE.paragraph}">
          Eu, {{nome_proprietario}}, autorizo {{nome_corretor}}, CRECI {{numero_creci}}, a vender o imóvel {{endereco_imovel}}.
        </p>

        <p style="${STYLE.paragraph}">
          Valor desejado: {{valor_venda}} — Comissão: {{percentual_comissao}}%
        </p>

        <div style="${STYLE.signatureArea}">
           <div style="${STYLE.line}">{{nome_proprietario}}</div>
           <div style="${STYLE.line}">{{nome_corretor}}</div>
        </div>
      </div>
    `
  },

  {
    id: 'autorizacao-locacao',
    category: 'Imobiliário',
    title: 'Autorização de Locação',
    description: 'Autoriza uma imobiliária a alugar o imóvel.',
    content: `
      <div style="${STYLE.container}">
        <div style="${STYLE.titleBox}">AUTORIZAÇÃO DE LOCAÇÃO</div>

        <p style="${STYLE.paragraph}">
          Autorizo {{nome_imobiliaria}} a alugar meu imóvel {{endereco_imovel}}.
        </p>

        <p style="${STYLE.paragraph}">
          Aluguel: {{valor_aluguel}} • Condomínio: {{valor_condominio}} • IPTU: {{valor_iptu}}
        </p>

        <div style="${STYLE.signatureArea}">
           <div style="${STYLE.line}">{{nome_proprietario}}</div>
        </div>
      </div>
    `
  },

  {
    id: 'prestacao-servicos',
    category: 'Serviços',
    title: 'Contrato de Prestação de Serviços',
    description: 'Contrato genérico adaptável.',
    content: `
      <div style="${STYLE.container}">
        <div style="${STYLE.titleBox}">CONTRATO DE PRESTAÇÃO DE SERVIÇOS</div>

        <p style="${STYLE.paragraph}">
          <strong>CONTRATANTE:</strong> {{nome_contratante}}, CPF/CNPJ {{cpf_cnpj_contratante}}<br>
          <strong>CONTRATADA:</strong> {{nome_contratada}}, CPF/CNPJ {{cpf_cnpj_contratada}}
        </p>

        <div style="${STYLE.clauseTitle}">OBJETO</div>
        <p style="${STYLE.paragraph}">
          Serviços de {{descricao_detalhada_servico}}.
        </p>

        <div style="${STYLE.clauseTitle}">VALOR</div>
        <p style="${STYLE.paragraph}">
          R$ {{valor_servico}} — Pagamento: {{forma_pagamento}}
        </p>

        <div style="${STYLE.signatureArea}">
           <div style="${STYLE.line}">{{nome_contratante}}</div>
           <div style="${STYLE.line}">{{nome_contratada}}</div>
        </div>
      </div>
    `
  },
];

// URL base do backend (porta 3001)
const API_URL = 'http://localhost:3001';

export default function LexDraft() {
  const [view, setView] = useState('landing');
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [formData, setFormData] = useState({});
  const [htmlPreview, setHtmlPreview] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('Todas');

  // Assinatura antiga – SERÁ IGNORADA DEPOIS, MAS NÃO APAGA AINDA
  const [showSignModal, setShowSignModal] = useState(false);
  const [signStep, setSignStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [signedDoc, setSignedDoc] = useState(null);
  const [currentContractId, setCurrentContractId] = useState(null);
  const [emailCode, setEmailCode] = useState('');
  const [whatsCode, setWhatsCode] = useState('');
  const [globalError, setGlobalError] = useState('');
  const [currentSignerId, setCurrentSignerId] = useState(null);
 // -------------------------------
  // AUTH + PAYWALL (NOVO)
  // -------------------------------
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);

  // créditos (vem do /auth/me)
  const creditsTotal = Number(user?.creditsTotal ?? user?.credits ?? 0);
  const isLoggedIn = Boolean(token);


  // ✅ auth/gate
  const [me, setMe] = useState(null);
  const [authBootLoading, setAuthBootLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const logout = () => {
    localStorage.removeItem('token');
    setMe(null);
    setActiveTemplate(null);
    setFormData({});
    setHtmlPreview('');
    setSignedDoc(null);
    setSignStep(1);
    setCurrentContractId(null);
    setEmailCode('');
    setWhatsCode('');
    setGlobalError('');
    setCurrentSignerId(null);
    setView('landing');
  };

  // Fonte da assinatura
  useEffect(() => {
    const link = document.createElement('link');
    link.href =
      'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);

  // ✅ Boot: se tiver token, carrega /me e decide view
  useEffect(() => {
    let mounted = true;

    async function boot() {
      const token = localStorage.getItem('token');
      if (!token) {
        if (mounted) setAuthBootLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          localStorage.removeItem('token');
          if (mounted) setAuthBootLoading(false);
          return;
        }

        const data = await res.json().catch(() => ({}));
        const user = data.user || data;

        if (!mounted) return;

        setMe(user);

        // ✅ gate de confirmação
        if (!user.confirmed) setView('choosePlan');
        else setView('dashboard');
      } catch {
        localStorage.removeItem('token');
      } finally {
        if (mounted) setAuthBootLoading(false);
      }
    }

    boot();
    return () => {
      mounted = false;
    };
  }, []);

    // -------------------------------
  // GUARD GLOBAL (NOVO)
  // -------------------------------
  useEffect(() => {
    // Se já tem token salvo, tenta carregar /me automaticamente
    if (token && !user) {
      fetchMe(token);
      return;
    }

    // Se não tem token, sempre volta pro landing
    if (!token) {
      if (view !== "landing") setView("landing");
      return;
    }

    // Se tem token e user carregado: decide paywall vs dashboard
    if (token && user) {
      const total = Number(user?.creditsTotal ?? user?.credits ?? 0);
      if (total <= 0 && view !== "paywall") setView("paywall");
      if (total > 0 && (view === "landing" || view === "paywall")) setView("dashboard");
    }
  }, [token, user]); // proposital


  // ✅ Proteção extra: se não estiver logado e tentar telas internas
  useEffect(() => {
    const token = localStorage.getItem('token');

    // se tentou entrar em algo interno sem token
    if (!token && view !== 'landing') {
      setView('landing');
      return;
    }

    // se está logado mas não confirmado, força choosePlan
    if (token && me && me.confirmed === false && view !== 'landing' && view !== 'choosePlan') {
      setView('choosePlan');
    }
  }, [view, me]);

  // Renderização do HTML com placeholders destacados
  useEffect(() => {
    if (!activeTemplate) return;

    let html = activeTemplate.content;

    const matches = activeTemplate.content.match(/{{(.*?)}}/g) || [];
    const uniqueVars = [...new Set(matches)];

    uniqueVars.forEach((placeholder) => {
      const key = placeholder.replace(/{{|}}/g, '').trim();
      const value = formData[key] || '';
      const display = value
        ? value
        : `<span style="background-color: #fef9c3; border-bottom: 1px dashed #ca8a04; color: #854d0e; padding: 0 4px; border-radius: 2px;">${key.replace(/_/g, ' ')}</span>`;
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      html = html.replace(regex, display);
    });

    setHtmlPreview(html);
  }, [activeTemplate, formData]);

    // -------------------------------
  // LOGIN REAL (NOVO)
  // -------------------------------
  const handleLogin = async (e) => {
    e.preventDefault();
    setGlobalError("");

    try {
      setAuthLoading(true);

      // pega os inputs do form (do jeito mais simples sem refatorar)
      const form = e.target;
      const email = form.querySelector('input[type="email"]')?.value?.trim();
      const password = form.querySelector('input[type="password"]')?.value;

      if (!email || !password) {
        setGlobalError("Informe e-mail e senha.");
        return;
      }

      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setGlobalError(data?.error || "Falha no login.");
        return;
      }

      const newToken = data?.token;
      const u = data?.user;

      if (!newToken) {
        setGlobalError("Token não retornado pelo backend.");
        return;
      }

      localStorage.setItem("token", newToken);
      setToken(newToken);

      // se o backend já devolveu user completo, usa.
      // senão, busca no /me
      if (u) {
        setUser(u);
        const total = Number(u?.creditsTotal ?? u?.credits ?? 0);
        setView(total > 0 ? "dashboard" : "paywall");
      } else {
        await fetchMe(newToken);
      }
    } catch (err) {
      console.error(err);
      setGlobalError(err?.message || "Erro ao fazer login.");
    } finally {
      setAuthLoading(false);
    }
  };

  // -------------------------------
  // CARREGAR USUÁRIO (NOVO)
  // -------------------------------
  const fetchMe = async (forcedToken) => {
    const t = forcedToken || token || localStorage.getItem("token") || "";
    if (!t) return;

    try {
      setAuthLoading(true);

      const res = await fetch(`${API_URL}/auth/me`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${t}`,
        },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        // token inválido/expirou
        localStorage.removeItem("token");
        setToken("");
        setUser(null);
        setView("landing");
        return;
      }

      const u = data?.user || data; // dependendo do formato do seu /me
      setUser(u);

      const total = Number(u?.creditsTotal ?? u?.credits ?? 0);
      setView(total > 0 ? "dashboard" : "paywall");
    } catch (err) {
      console.error("fetchMe:", err);
      setGlobalError("Erro ao carregar usuário.");
    } finally {
      setAuthLoading(false);
    }
  };

  // -------------------------------
  // LOGOUT (NOVO)
  // -------------------------------
  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
    setView("landing");
  };


  const startCheckout = (type) => {
    // ✅ Aqui entra o Asaas/checkout depois (próximo passo)
    // Por enquanto só UX pra você testar o gate.
    alert(`Checkout: ${type}\n\n(Próximo passo: integrar Asaas e ao pagar marcar confirmed=true e adicionar créditos.)`);
  };

  // ------------------------------------------
  //   🔥 INICIAR CRIAÇÃO DE CONTRATO
  //   — AGORA COM MÚLTIPLOS ASSINANTES —
  // ------------------------------------------
  const startSigning = async () => {
    setGlobalError('');

    if (!activeTemplate) {
      alert('Selecione um modelo primeiro.');
      return;
    }

    if (!formData.email_assinante || !formData.telefone_assinante) {
      alert('Preencha o E-mail e o WhatsApp do signatário na barra lateral.');
      return;
    }

    try {
      setLoading(true);

      // 🔥 Payload CORRETO para o backend
      const payload = {
        titulo: activeTemplate.title,
        html: htmlPreview,
        assinantes: [
          {
            nome: formData.nome_assinante,
            cpf: formData.cpf_assinante,
            email: formData.email_assinante,
            telefone: formData.telefone_assinante,
            tipo: "principal"
          }
        ]
      };

      // 🔥 ROTA CORRETA
      const res = await fetch(`${API_URL}/contracts/create-with-signers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Erro ao criar contrato");
      }

      const data = await res.json();

      if (!data.signUrl) {
        throw new Error("signUrl não retornado pelo backend.");
      }

      // 🔥 REDIRECIONA PARA A PÁGINA DE ASSINATURA
      window.location.href = data.signUrl;

    } catch (err) {
      console.error(err);
      alert("Erro: " + err.message);
      setGlobalError(err.message || "Falha ao iniciar assinatura.");
    } finally {
      setLoading(false);
    }
  };

  // Enviar código por email
  const sendEmailCode = async () => {
    if (!currentContractId) return;

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/contracts/send-email-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signerId: currentSignerId }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Erro ao enviar código por e-mail');
      }

      setSignStep(1.5);
    } catch (err) {
      console.error(err);
      alert('Erro ao enviar código por e-mail: ' + (err.message || 'ver console'));
    } finally {
      setLoading(false);
    }
  };

  // Validar código de email
  const validateEmailCode = async () => {
    if (!currentContractId) return;
    if (!emailCode || emailCode.length < 4) {
      alert('Digite o código de e-mail.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/contracts/verify-email-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractId: currentContractId, token: emailCode }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Código inválido');
      }

      setSignStep(2);
    } catch (err) {
      console.error(err);
      alert('Erro ao validar código de e-mail: ' + (err.message || 'ver console'));
    } finally {
      setLoading(false);
    }
  };

  // Enviar código por WhatsApp
  const sendWhatsCode = async () => {
    if (!currentContractId) return;

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/contracts/send-whatsapp-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signerId: currentSignerId }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Erro ao enviar código por WhatsApp');
      }

      setSignStep(2.5);
    } catch (err) {
      console.error(err);
      alert('Erro ao enviar código por WhatsApp: ' + (err.message || 'ver console'));
    } finally {
      setLoading(false);
    }
  };

  // Validar código WhatsApp e concluir assinatura
  const validateWhatsCode = async () => {
    if (!currentSignerId) {
      alert("Assinante não identificado!");
      return;
    }

    if (!whatsCode || whatsCode.length < 4) {
      alert('Digite o código recebido no WhatsApp.');
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API_URL}/contracts/verify-whatsapp-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          signerId: currentSignerId,
          token: whatsCode 
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Código inválido');
      }

      const data = await res.json();

      setSignedDoc({
        hash: data.documentHash || data.hash || 'hash_indisponivel',
        date: data.signedAt || new Date().toLocaleString(),
        ip: data.ipAddress || 'IP não informado',
      });

      setSignStep(3);

    } catch (err) {
      console.error(err);
      alert('Erro ao finalizar assinatura: ' + (err.message || 'ver console'));
    } finally {
      setLoading(false);
    }
  };

  // Lógica de Filtro
  const categories = ['Todas', ...new Set(TEMPLATES.map(t => t.category))];
  const filteredTemplates = TEMPLATES.filter(t => 
    (filterCategory === 'Todas' || t.category === filterCategory) &&
    t.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --------- TELAS ---------

  if (authBootLoading && view !== 'landing') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="flex items-center gap-3">
          <Loader2 className="animate-spin" />
          Carregando...
        </div>
      </div>
    );
  }

  // ✅ Paywall / Escolha de Plano (só aparece se confirmed=false)
  if (view === 'choosePlan') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 font-sans relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
          <div className="absolute top-40 right-20 w-72 h-72 bg-amber-500 rounded-full blur-3xl"></div>
        </div>

        <div className="w-full max-w-5xl relative z-10">
          <div className="mb-8 text-white">
            <h1 className="text-4xl font-bold">Escolha seu acesso</h1>
            <p className="text-slate-300 mt-2">
              Para usar o Isign, você precisa assinar um plano ou comprar 1 crédito avulso.
            </p>

            <div className="mt-4 bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20">
                  <Shield className="text-slate-900" />
                </div>
                <div>
                  <p className="text-sm text-slate-300">Conta</p>
                  <p className="font-bold">{me?.email || '—'}</p>
                </div>
              </div>

              <button 
  onClick={handleLogout}
  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold"
>
  Sair
</button>

            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Plano Mensal */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 text-white relative overflow-hidden">
              <div className="absolute -top-20 -right-20 w-56 h-56 bg-white/5 rounded-full blur-2xl"></div>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-blue-500/20 text-blue-200 rounded-2xl flex items-center justify-center">
                  <Clock />
                </div>
                <div>
                  <p className="text-sm text-slate-300">Plano</p>
                  <h3 className="text-xl font-bold">Mensal</h3>
                </div>
              </div>

              <p className="text-slate-300 text-sm mb-6">
                Ideal para começar. Créditos mensais + acesso contínuo.
              </p>

              <button
                onClick={() => startCheckout('PLANO_MENSAL')}
                className="w-full bg-white text-slate-900 font-bold p-4 rounded-2xl hover:bg-slate-100 transition-all"
              >
                Assinar Mensal
              </button>
            </div>

            {/* Plano Anual */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 text-white relative overflow-hidden">
              <div className="absolute -top-20 -right-20 w-56 h-56 bg-white/5 rounded-full blur-2xl"></div>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-green-500/20 text-green-200 rounded-2xl flex items-center justify-center">
                  <CheckCircle />
                </div>
                <div>
                  <p className="text-sm text-slate-300">Plano</p>
                  <h3 className="text-xl font-bold">Anual</h3>
                </div>
              </div>

              <p className="text-slate-300 text-sm mb-6">
                Melhor custo-benefício. Prioridade e bônus (depois colocamos).
              </p>

              <button
                onClick={() => startCheckout('PLANO_ANUAL')}
                className="w-full bg-white text-slate-900 font-bold p-4 rounded-2xl hover:bg-slate-100 transition-all"
              >
                Assinar Anual
              </button>
            </div>

            {/* Crédito Avulso (destaque) */}
            <div className="bg-gradient-to-br from-amber-400 to-amber-600 rounded-3xl p-6 text-slate-900 relative overflow-hidden shadow-2xl">
              <div className="absolute -top-20 -right-20 w-56 h-56 bg-black/10 rounded-full blur-2xl"></div>

              <div className="inline-flex items-center gap-2 bg-black/10 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-4">
                <span className="w-2 h-2 bg-slate-900 rounded-full"></span>
                Destaque
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-black/10 text-slate-900 rounded-2xl flex items-center justify-center">
                  <FileText />
                </div>
                <div>
                  <p className="text-sm text-slate-800/80">Crédito</p>
                  <h3 className="text-xl font-black">Avulso</h3>
                </div>
              </div>

              <div className="mb-4">
                <div className="text-4xl font-black leading-none">R$ 8</div>
                <div className="text-sm font-bold text-slate-900/80">1 crédito • uso imediato</div>
              </div>

              <p className="text-sm text-slate-900/80 mb-6">
                Perfeito pra testar: pagou, liberou e você segue usando até gastar o crédito.
              </p>

              <button
                onClick={() => startCheckout('CREDITO_AVULSO_1')}
                className="w-full bg-slate-900 text-white font-black p-4 rounded-2xl hover:bg-slate-800 transition-all"
              >
                Comprar 1 crédito
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 mt-8">
            Depois que pagar, sua conta fica <b>confirmada</b> e não volta mais pra essa tela.
          </p>
        </div>
      </div>
    );
  }

  // --- TELA DE LOGIN ---
  if (view === 'landing') return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute -top-20 -left-20 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-amber-500 rounded-full blur-3xl"></div>
      </div>

      <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-8 rounded-2xl shadow-2xl w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-amber-500/20">
            <Shield size={32} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">
            Isign <span className="text-amber-400">Pro</span>
          </h1>
          <p className="text-slate-400 mt-2">Gestão Jurídica Inteligente</p>
        </div>

        {loginError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-200 text-sm p-3 rounded-xl mb-4">
            {loginError}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase ml-1">E-mail Corporativo</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 text-slate-500" size={18}/>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700 text-white p-3 pl-10 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none transition-all"
                placeholder="seuemail@dominio.com"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Senha</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 text-slate-500" size={18}/>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700 text-white p-3 pl-10 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>
          <button
            disabled={authBootLoading}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 p-4 rounded-xl font-bold hover:from-amber-400 hover:to-amber-500 transition-all shadow-lg shadow-amber-500/20 mt-4 flex justify-center items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {authBootLoading ? <Loader2 className="animate-spin" size={18} /> : <ChevronRight size={18}/>}
            {authBootLoading ? 'Entrando...' : 'Acessar Sistema'}
          </button>
        </form>
        <p className="text-center text-xs text-slate-600 mt-6">Ambiente Seguro • SSL 256-bit</p>
      </div>
    </div>
  );
  // ===============================
// ✅ EDITOR FULLSCREEN (SEM SIDEBAR/TOPBAR DO SISTEMA)
// ===============================
if (view === "editor" && activeTemplate) {
  const vars = [...new Set(activeTemplate.content.match(/{{(.*?)}}/g) || [])]
    .map((v) => v.replace(/{{|}}/g, "").trim())
    .filter((k) => k && k !== "email_assinante" && k !== "telefone_assinante");

  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-100">
      <div className="h-full flex flex-col">
        {/* TOPBAR DO EDITOR (igual print) */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setView("templates")}
              className="p-2 hover:bg-slate-100 rounded-lg"
              title="Voltar"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="min-w-0">
              <div className="text-sm font-extrabold text-slate-800 truncate">
                {activeTemplate.title}
              </div>
              <div className="text-xs text-slate-500 truncate">
                {activeTemplate.category} • Pré-visualização automática
              </div>
            </div>
          </div>

          <button
            onClick={startSigning}
            disabled={loading}
            className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed text-white px-5 py-2 rounded-xl font-bold flex items-center gap-2 shadow-sm"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <PenTool size={18} />
            )}
            {loading ? "Processando..." : "Salvar e Gerar"}
          </button>
        </header>

        {/* CONTEÚDO (2 colunas igual print) */}
        <main className="flex-1 overflow-hidden">
          <div className="h-full max-w-[1600px] mx-auto px-6 py-6">
            <div className="grid grid-cols-[520px_1fr] gap-6 h-full">
              {/* ESQUERDA: CAMPOS */}
              <aside className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
                <div className="p-5 border-b">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                    Campos do contrato
                  </h3>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
                  {vars.map((key) => (
                    <div key={key}>
                      <label className="text-xs font-bold text-slate-600 uppercase block mb-2">
                        {key.replace(/_/g, " ")}
                      </label>
                      <input
                        className="w-full border border-slate-200 bg-slate-50 p-3 rounded-xl text-sm focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                        value={formData[key] || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, [key]: e.target.value })
                        }
                      />
                    </div>
                  ))}
                </div>
              </aside>

              {/* DIREITA: PREVIEW */}
              <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="h-full bg-slate-50 overflow-y-auto p-6 custom-scrollbar">
                  <div className="flex justify-center">
                    <div className="bg-white w-[210mm] min-h-[297mm] shadow-2xl p-[20mm] text-slate-900">
                      <div dangerouslySetInnerHTML={{ __html: htmlPreview }} />
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}



  // --- LAYOUT INTERNO ---
return (
  <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
    {/* SIDEBAR (some no editor) */}
    {view !== "editor" && (
      <aside className="w-72 bg-slate-900 text-white flex flex-col fixed h-full z-20 shadow-2xl transition-all">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/20">
              <span className="font-bold text-2xl text-slate-900">L</span>
            </div>
            <div>
              <h2 className="font-bold text-lg leading-none">Isign</h2>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                Enterprise
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
          <div className="text-xs font-bold text-slate-500 uppercase px-4 py-2 mt-2">
            Menu Principal
          </div>

          <button
            onClick={() => setView("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              view === "dashboard"
                ? "bg-amber-500 text-slate-900 font-bold shadow-lg shadow-amber-500/20"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Layout size={20} /> Dashboard
          </button>

          <button
            onClick={() => setView("templates")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              view === "templates"
                ? "bg-amber-500 text-slate-900 font-bold shadow-lg shadow-amber-500/20"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <FileText size={20} /> Meus Modelos
          </button>

          <div className="text-xs font-bold text-slate-500 uppercase px-4 py-2 mt-6">
            Gestão
          </div>

          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all">
            <User size={20} /> Clientes
          </button>

          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all">
            <Shield size={20} /> Auditoria
          </button>
        </div>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 text-red-400 hover:bg-slate-800 p-3 rounded-xl transition-all text-sm font-medium"
          >
            <LogOut size={18} /> Sair do Sistema
          </button>
        </div>
      </aside>
    )}

    {/* ÁREA PRINCIPAL */}
   <main className={`flex-1 ${view !== "editor" ? "md:ml-72" : "ml-0"}`}>

      {/* TOPBAR (some no editor) */}
      {view !== "editor" && (
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4 text-slate-400 text-sm">
            <span>
              {new Date().toLocaleDateString("pt-BR", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-full relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
            </button>

            <div className="flex items-center gap-3 pl-4 border-l">
              <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold">
                {me?.name?.[0]?.toUpperCase?.() || "A"}
              </div>

              <div className="text-sm">
                <p className="font-bold text-slate-800 leading-none">
                  {me?.name || "Admin User"}
                </p>
                <p className="text-xs text-slate-500">
                  {me?.confirmed ? "Conta confirmada" : "Pendente"}
                  {" • "}
                  Créditos: {Number(me?.creditsTotal ?? me?.credits ?? 0)}
                </p>
              </div>
            </div>
          </div>
        </header> )}

                {/* PAYWALL VIEW (NOVO) */}
        {view === 'paywall' && (
          <div className="p-10 max-w-6xl mx-auto animate-fade-in">
            <div className="mb-10">
              <h1 className="text-3xl font-bold text-slate-900">Ative sua conta para continuar</h1>
              <p className="text-slate-500 mt-2">
                Você está logado, mas precisa ter <strong>créditos</strong> para acessar o sistema.
              </p>

              {globalError && (
                <p className="mt-3 text-sm text-red-600">{globalError}</p>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* AVULSO (DESTAQUE) */}
              <div className="bg-white border-2 border-amber-400 rounded-3xl p-8 shadow-xl relative overflow-hidden">
                <div className="absolute top-4 right-4 bg-amber-500 text-slate-900 text-xs font-bold px-3 py-1 rounded-full">
                  MAIS RÁPIDO
                </div>

                <h2 className="text-xl font-bold text-slate-900">Crédito Avulso</h2>
                <p className="text-slate-500 mt-2">Ideal para testar agora.</p>

                <div className="mt-6">
                  <span className="text-4xl font-bold text-slate-900">R$ 8</span>
                  <span className="text-slate-500"> / 1 crédito</span>
                </div>

                <ul className="mt-6 space-y-3 text-sm text-slate-600">
                  <li>✅ Libera acesso imediato</li>
                  <li>✅ 1 geração de contrato</li>
                  <li>✅ Acumula (não expira)</li>
                </ul>

                <button
                  onClick={() => alert("TODO: integrar compra do crédito avulso (Asaas)")}
                  className="mt-8 w-full bg-amber-500 text-slate-900 py-4 rounded-xl font-bold hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20"
                >
                  Comprar 1 crédito
                </button>
              </div>

              {/* PLANO BASIC */}
              <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
                <h2 className="text-xl font-bold text-slate-900">Plano Mensal</h2>
                <p className="text-slate-500 mt-2">Para uso recorrente.</p>

                <div className="mt-6">
                  <span className="text-4xl font-bold text-slate-900">R$ 29</span>
                  <span className="text-slate-500"> / mês</span>
                </div>

                <ul className="mt-6 space-y-3 text-sm text-slate-600">
                  <li>✅ Créditos mensais</li>
                  <li>✅ Acesso completo</li>
                  <li>✅ Melhor custo/contrato</li>
                </ul>

                <button
                  onClick={() => alert("TODO: integrar assinatura (Asaas)")}
                  className="mt-8 w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-all"
                >
                  Assinar plano
                </button>
              </div>

              {/* PLANO PRO */}
              <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
                <h2 className="text-xl font-bold text-slate-900">Plano Pro</h2>
                <p className="text-slate-500 mt-2">Para volume maior.</p>

                <div className="mt-6">
                  <span className="text-4xl font-bold text-slate-900">R$ 59</span>
                  <span className="text-slate-500"> / mês</span>
                </div>

                <ul className="mt-6 space-y-3 text-sm text-slate-600">
                  <li>✅ Mais créditos/mês</li>
                  <li>✅ Prioridade</li>
                  <li>✅ Ideal para escritórios</li>
                </ul>

                <button
                  onClick={() => alert("TODO: integrar assinatura PRO (Asaas)")}
                  className="mt-8 w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-all"
                >
                  Assinar Pro
                </button>
              </div>
            </div>

            <div className="mt-10 bg-slate-50 border border-slate-200 rounded-2xl p-6 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-900">Precisa sair e entrar com outra conta?</p>
                <p className="text-slate-500 text-sm">Você pode deslogar a qualquer momento.</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-6 py-3 rounded-xl bg-white border border-slate-200 font-bold hover:bg-slate-100"
              >
                Sair
              </button>
            </div>
          </div>
        )}



        {/* DASHBOARD VIEW */}
        {view === 'dashboard' && (
          <div className="p-10 max-w-7xl mx-auto animate-fade-in">
            <div className="mb-10">
              <h1 className="text-3xl font-bold text-slate-900">Bom dia, {me?.name || 'Admin'}!</h1>
              <p className="text-slate-500">Aqui está o resumo dos seus contratos hoje.</p>
              {globalError && (
                <p className="mt-2 text-xs text-red-500">Erro recente: {globalError}</p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-6 mb-10">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                  <FileText/>
                </div>
                <div>
                  <p className="text-2xl font-bold">12</p>
                  <p className="text-sm text-slate-500">Contratos Ativos</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                  <Clock/>
                </div>
                <div>
                  <p className="text-2xl font-bold">3</p>
                  <p className="text-sm text-slate-500">Aguardando Assinatura</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center">
                  <CheckCircle/>
                </div>
                <div>
                  <p className="text-2xl font-bold">89</p>
                  <p className="text-sm text-slate-500">Finalizados</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-10 text-white flex justify-between items-center shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 opacity-10">
                <FileText size={200}/>
              </div>
              <div className="relative z-10">
                <h2 className="text-2xl font-bold mb-2">Criar Novo Contrato</h2>
                <p className="text-slate-400 max-w-md mb-6">
                  Utilize nossos modelos inteligentes com validação jurídica automática.
                </p>
                <button
                  onClick={() => setView('templates')}
                  className="bg-amber-500 text-slate-900 px-8 py-4 rounded-xl font-bold hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2"
                >
                  <Plus size={20}/> Explorar Modelos
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TEMPLATES VIEW */}
        {view === 'templates' && (
          <div className="p-10 max-w-7xl mx-auto animate-fade-in">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setView('dashboard')}
                  className="p-2 hover:bg-slate-200 rounded-lg"
                >
                  <ArrowLeft/>
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Biblioteca de Modelos</h1>
                  <p className="text-slate-500">
                    {TEMPLATES.length} modelos jurídicos disponíveis
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                {/* Busca */}
                <div className="relative">
                  <Search className="absolute left-3 top-3 text-slate-400" size={18}/>
                  <input
                    type="text"
                    placeholder="Buscar modelo..."
                    className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none w-64"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                {/* Filtro */}
                <div className="relative">
                  <Filter className="absolute left-3 top-3 text-slate-400" size={18}/>
                  <select
                    className="pl-10 pr-8 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none appearance-none bg-white cursor-pointer"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((t) => (
                <div
                  key={t.id}
                  onClick={() => {
                    setActiveTemplate(t);
                    setView('editor');
                    setSignedDoc(null);
                    setSignStep(1);
                    setFormData({});
                    setCurrentContractId(null);
                    setEmailCode('');
                    setWhatsCode('');
                  }}
                  className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-amber-400 hover:shadow-xl transition-all cursor-pointer group relative overflow-hidden flex flex-col h-full"
                >
                  <div className="absolute top-0 right-0 bg-slate-100 px-3 py-1 rounded-bl-xl text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                    {t.category}
                  </div>
                  <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-amber-100 transition-colors">
                    <FileText className="text-slate-400 group-hover:text-amber-600 transition-colors" size={24}/>
                  </div>
                  <h3 className="font-bold text-lg text-slate-800 mb-2 leading-tight">
                    {t.title}
                  </h3>
                  <p className="text-sm text-slate-500 mb-6 line-clamp-3 flex-1">
                    {t.description}
                  </p>
                  <div className="flex items-center text-blue-600 text-sm font-bold group-hover:translate-x-1 transition-transform mt-auto">
                    Usar Modelo <ChevronRight size={16}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

     
      </main>

      {/* MODAL DE ASSINATURA */}
      {showSignModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-up">
            <div className="bg-slate-50 p-6 border-b flex justify-between items-center">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Lock className="text-amber-500" size={20}/> Assinatura Segura
              </h3>
              <button
                onClick={() => setShowSignModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="p-8">
              {/* STEPS INDICATOR */}
              <div className="flex justify-center gap-2 mb-8">
                <div
                  className={`h-2 w-12 rounded-full transition-all ${
                    signStep >= 1 ? 'bg-blue-500' : 'bg-slate-200'
                  }`}
                ></div>
                <div
                  className={`h-2 w-12 rounded-full transition-all ${
                    signStep >= 1.5 ? 'bg-blue-500' : 'bg-slate-200'
                  }`}
                ></div>
                <div
                  className={`h-2 w-12 rounded-full transition-all ${
                    signStep >= 3 ? 'bg-slate-900' : 'bg-slate-200'
                  }`}
                ></div>
              </div>

              {/* ETAPAS */}
              {signStep === 1 && (
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Mail size={32}/>
                  </div>
                  <h4 className="font-bold text-xl mb-2">Validação por E-mail</h4>
                  <p className="text-slate-500 text-sm mb-6">
                    Enviaremos um código de segurança para{' '}
                    <strong>{formData.email_assinante || 'o e-mail informado'}</strong>.
                  </p>
                  <button
                    onClick={sendEmailCode}
                    disabled={loading}
                    className="w-full bg-slate-900 text-white p-4 rounded-xl font-bold mb-3 hover:bg-slate-800 disabled:opacity-60 flex justify-center items-center gap-2"
                  >
                    {loading && <Loader2 className="animate-spin" size={18}/>}
                    {loading ? 'Enviando...' : 'Enviar Código'}
                  </button>
                </div>
              )}

              {signStep === 1.5 && (
                <div className="space-y-4">
                  <p className="text-center text-sm font-bold text-slate-600">
                    Digite o código recebido no E-mail:
                  </p>
                  <input
                    className="w-full text-center text-3xl tracking-[0.5em] font-bold p-4 border-2 border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                    placeholder="000000"
                    value={emailCode}
                    onChange={(e) => setEmailCode(e.target.value)}
                    maxLength={6}
                  />
                  <button
                    onClick={validateEmailCode}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white p-4 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {loading && <Loader2 className="animate-spin" size={18}/>}
                    {loading ? 'Validando...' : 'Validar Código'}
                  </button>
                </div>
              )}

              {signStep === 2 && (
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Smartphone size={32}/>
                  </div>
                  <h4 className="font-bold text-xl mb-2">Validação por WhatsApp</h4>
                  <p className="text-slate-500 text-sm mb-6">
                    Agora, enviaremos um código para{' '}
                    <strong>{formData.telefone_assinante || 'seu celular'}</strong>.
                  </p>
                  <button
                    onClick={sendWhatsCode}
                    disabled={loading}
                    className="w-full bg-slate-900 text-white p-4 rounded-xl font-bold hover:bg-slate-800 disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {loading && <Loader2 className="animate-spin" size={18}/>}
                    {loading ? 'Enviando...' : 'Enviar SMS/Whats'}
                  </button>
                </div>
              )}

              {signStep === 2.5 && (
                <div className="space-y-4">
                  <p className="text-center text-sm font-bold text-slate-600">
                    Digite o código recebido no WhatsApp:
                  </p>
                  <input
                    className="w-full text-center text-3xl tracking-[0.5em] font-bold p-4 border-2 border-slate-200 rounded-xl focus:border-green-500 outline-none"
                    placeholder="000000"
                    value={whatsCode}
                    onChange={(e) => setWhatsCode(e.target.value)}
                    maxLength={6}
                  />
                  <button
                    onClick={validateWhatsCode}
                    disabled={loading}
                    className="w-full bg-green-600 text-white p-4 rounded-xl font-bold hover:bg-green-700 disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {loading && <Loader2 className="animate-spin" size={18}/>}
                    {loading ? 'Finalizando...' : 'Finalizar Assinatura'}
                  </button>
                </div>
              )}

              {signStep === 3 && (
                <div className="text-center py-6">
                  <div className="w-20 h-20 bg-slate-900 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl">
                    <CheckCircle size={40}/>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Sucesso!</h3>
                  <p className="text-slate-500 mb-8">
                    O documento foi assinado e criptografado com sucesso.
                  </p>
                  <button
                    onClick={() => setShowSignModal(false)}
                    className="w-full bg-slate-100 text-slate-900 p-4 rounded-xl font-bold hover:bg-slate-200"
                  >
                    Ver Documento Final
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
