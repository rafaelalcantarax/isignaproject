export const landingContent = {
  brand: {
    name: "Isigna",
    tagline: "Geração, envio e assinatura de contratos em minutos.",
  },

  nav: [
    { label: "Recursos", href: "#recursos" },
    { label: "Como funciona", href: "#como-funciona" },
    { label: "Planos", href: "#planos" },
    { label: "FAQ", href: "#faq" },
  ],

  hero: {
    badge: "Assinatura eletrônica com verificação",
    title: "Crie, envie e assine contratos com validade jurídica em poucos minutos.",
    subtitle:
      "Modelos prontos para edição, envio para múltiplos assinantes e acompanhamento em tempo real, com verificação por e-mail e WhatsApp.",
    primaryCta: { label: "Criar contrato agora", to: "/app" },
    secondaryCta: { label: "Ver como funciona", href: "#como-funciona" },
    bullets: [
      "Múltiplos assinantes no mesmo contrato (locador, locatário, fiador e mais)",
      "Verificação em 2 etapas (e-mail + WhatsApp)",
      "PDF final com registro, hash criptográfico e histórico de assinaturas",
    ],
  },

  trustedBy: {
    title: "",
    items: [""],
  },

  features: {
    title: "Tudo que você precisa para assinar com segurança",
    subtitle:
      "Um fluxo completo: criação → envio → verificação → assinatura → PDF final.",
    items: [
      {
        title: "Templates inteligentes",
        description:
          "Modelos prontos com variáveis (placeholders) para preencher rápido e sem erro.",
        icon: "FileText",
      },
      {
        title: "Múltiplos assinantes",
        description:
          "Adicione quantas pessoas precisar e acompanhe quem já assinou ou está pendente.",
        icon: "Users",
      },
      {
        title: "Verificação em 2 etapas",
        description:
          "Envio de código por e-mail e WhatsApp, com expiração e controle de reenvio.",
        icon: "ShieldCheck",
      },
      {
        title: "Linha do tempo",
        description:
          "Registre ações e evidências: data/hora, IP, navegador e eventos do processo.",
        icon: "Clock",
      },
      {
        title: "PDF final automático",
        description:
          "Gere o documento final assinado, pronto para baixar e compartilhar.",
        icon: "Download",
      },
      {
        title: "Experiência premium",
        description:
          "Interface clara, etapas guiadas e sensação de segurança para o assinante.",
        icon: "Sparkles",
      },
    ],
  },

  howItWorks: {
    title: "Como funciona",
    subtitle: "Um processo simples, guiado e com foco em confiança.",
    steps: [
      {
        title: "Crie o contrato",
        description:
          "Escolha um modelo, preencha os campos e gere o documento em segundos.",
      },
      {
        title: "Adicione os assinantes",
        description:
          "Informe nome, CPF, e-mail, telefone e tipo (locador, locatário, etc.).",
      },
      {
        title: "Envie e verifique",
        description:
          "O assinante recebe o link e confirma por e-mail e WhatsApp antes de assinar.",
      },
      {
        title: "Assine e gere o PDF",
        description:
          "Assinatura aplicada com evidências + geração do PDF final para download.",
      },
    ],
  },

  pricing: {
    title: "Planos simples e diretos",
    subtitle:
      "Comece agora e evolua conforme seu volume de contratos e assinaturas.",
    note: "* Valores e limites são exemplos. Ajuste conforme sua estratégia.",
    plans: [
      {
        name: "Avulso",
        price: "R$ 8",
        period: "/1 crédito",
        highlight: false,
        features: [
          "Templates básicos",
          "1 contrato ativo por vez",
          "1 assinante por contrato",
          "Download do PDF",
        ],
        cta: { label: "Começar grátis", to: "/register" },
      },
      {
        name: "Pro",
        price: "R$ 29,99",
        period: "/mês",
        highlight: true,
        features: [
          "10 documentos mensais",
          "Múltiplos assinantes",
          "Verificação em 2 etapas",
          "Acompanhamento de status",
          "Histórico e linha do tempo",
          "PDF final com evidências",
        ],
        cta: { label: "Assinar Pro", to: "/register" },
      },
      {
        name: "Premium",
        price: "69,90",
        period: "",
        highlight: false,
        features: [
         "30 contratos mensais",
          "Times e permissões",
          "Templates customizados",
          "Integrações",
          "Suporte prioritário",
        ],
        cta: { label: "Falar com vendas", href: "#cta" },
      },
    ],
  },

  faq: {
    title: "Perguntas frequentes",
    subtitle: "Respostas rápidas para dúvidas comuns.",
    items: [
      {
        q: "A assinatura tem validade?",
        a: "A assinatura digital da ISigna garante total segurança jurídica na formalização de contratos e documentos. Ela possui validade legal e funciona de forma equivalente à assinatura manuscrita em papel. Utilizamos camadas avançadas de autenticação no processo de assinatura digital, além de registrar todo o histórico das ações realizadas, assegurando a integridade e a autenticidade dos documentos. Assim, você pode assinar contratos digitalmente com confiança e tranquilidade.",
      },
       {
        q: "O que é a ISigna e como ela pode ajudar minha empresa?",
        a: "A Isigna é uma plataforma completa para criação, assinatura digital e uso de templates de documentos, voltada para empresas e pessoas que buscam mais agilidade e controle. Com a nossa solução, é possível otimizar processos, garantir validade jurídica e tornar a gestão de documentos muito mais eficiente. Ideal para quem precisa de praticidade e segurança na criação, personalização, envio e assinatura de contratos e outros documentos de forma totalmente online.",
      },
      {
        q: "Posso ter vários assinantes no mesmo contrato?",
        a: "Sim. Você adiciona assinantes (ex: locador, locatário, fiador) e acompanha o status de cada um.",
      },
      {
        q: "Posso cancelar minha assinatura digital da ISigna a qualquer momento?",
        a: "Sim, você pode cancelar sua assinatura digital a qualquer momento. Não há contratos de longo prazo ou taxas ocultas.",
      },
      {
        q: "Consigo baixar o PDF final?",
        a: "Sim. Ao finalizar, o documento é gerado e fica disponível para download.",
      },
    ],
  },

  cta: {
    title: "Pronto para assinar contratos com uma experiência premium?",
    subtitle:
      "Crie seu primeiro contrato agora e teste o fluxo completo em poucos minutos.",
    primary: { label: "Criar minha conta", to: "/register" },
    secondary: { label: "Entrar", to: "/login" },
  },

  footer: {
    note:
      "© " +
      new Date().getFullYear() +
      " LexDraft. Todos os direitos reservados.",
    links: [
      { label: "Termos", to: "/terms" },
      { label: "Privacidade", to: "/privacy" },
      { label: "Contato", href: "#cta" },
    ],
  },
};
