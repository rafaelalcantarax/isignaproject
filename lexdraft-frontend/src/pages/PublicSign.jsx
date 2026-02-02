// PublicSign.jsx
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  Loader2,
  FileText,
  Mail,
  MessageCircle,
  PenTool,
  CheckCircle2,
  ShieldCheck,
  Download,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

export default function PublicSign() {
  const { token } = useParams();

  // =========================
  // STATES (NÃO MUDAR ORDEM)
  // =========================
  const [loading, setLoading] = useState(true);
  const [assinante, setAssinante] = useState(null);
  const [assinantes, setAssinantes] = useState([]);
  const [contrato, setContrato] = useState(null);

  // 1: doc | 2: email | 3: whatsapp | 4: assinatura
  const [stage, setStage] = useState(1);

  const [assinatura, setAssinatura] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [whatsappCode, setWhatsappCode] = useState("");

  const [emailVerified, setEmailVerified] = useState(false);
  const [whatsappVerified, setWhatsappVerified] = useState(false);

  const [sendingEmailCode, setSendingEmailCode] = useState(false);
  const [sendingWhatsCode, setSendingWhatsCode] = useState(false);

  const [signed, setSigned] = useState(false);
  const [isSigning, setIsSigning] = useState(false);

  // ✅ Controle de Reenvio 20s + botão "Reenviar"
  const [emailCooldown, setEmailCooldown] = useState(0);
  const [waCooldown, setWaCooldown] = useState(0);
  const [emailSentOnce, setEmailSentOnce] = useState(false);
  const [waSentOnce, setWaSentOnce] = useState(false);

  // ✅ Lottie de “verificação concluída”
  const [showVerifyDone, setShowVerifyDone] = useState(false);

  // ✅ A) novo state
  const [validatingWa, setValidatingWa] = useState(false);

  // =========================
  // TOAST (UI)
  // =========================
  const [toast, setToast] = useState({
    open: false,
    type: "success",
    message: "",
  });
  const toastTimerRef = useRef(null);

  const showToast = (type, message) => {
    setToast({ open: true, type, message });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((t) => ({ ...t, open: false }));
    }, 2600);
  };

  // =========================
  // CONSTANTES
  // =========================
  const API = "http://localhost:3001";

  // =========================
  // HELPERS (FIX PRINCIPAL)
  // =========================
  const normalizeStatus = (v) => String(v || "").trim().toUpperCase();

  // ✅ Agora reconhece SIGNED, ASSINADO e/ou signed_at preenchido
  const isAssinado = (s) => {
    if (!s) return false;
    const st = normalizeStatus(s.status);
    if (st === "SIGNED" || st === "ASSINADO") return true;
    if (s.signed_at) return true;
    return false;
  };

  const formatDateTime = (dt) => {
    if (!dt) return "";
    const d = new Date(dt);
    if (Number.isNaN(d.getTime())) return String(dt);
    return d.toLocaleString("pt-BR");
  };

  const signerAtivo = useMemo(() => assinante || null, [assinante]);

  // ✅ tudo assinado (para UI)
  const allSignedFrontend = useMemo(() => {
    if (!assinantes?.length) return false;
    return assinantes.every(isAssinado);
  }, [assinantes]);

  // =========================
  // (NOVO) LOTTIE PLAYER (CDN)
  // =========================
  useEffect(() => {
    const id = "lottie-player-script";
    if (document.getElementById(id)) return;

    const s = document.createElement("script");
    s.id = id;
    s.src = "https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js";
    s.async = true;
    document.body.appendChild(s);
  }, []);

  // =========================
  // RELOAD helper (REFRESH status real do backend)
  // =========================
  const refreshFromServer = useCallback(async () => {
    if (!token) return;
    const res = await axios.get(`${API}/public/sign/token/${token}`);
    setAssinante(res.data.signer);
    setContrato(res.data.contrato);
    setAssinantes(res.data.allSigners || []);

    // se já está assinado no backend, trava a UI em "assinado"
    if (isAssinado(res.data.signer)) {
      setSigned(true);
      setStage(4);
      setWhatsappVerified(true);
      setEmailVerified(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // =========================
  // 1) LOAD (TOKEN)
  // =========================
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        await refreshFromServer();

        // restaura assinatura salva localmente (se existir)
        const saved = localStorage.getItem(`publicsign_signature_${token}`);
        if (saved && String(saved).trim()) setAssinatura(saved);
      } catch (err) {
        console.error("Erro ao carregar página pública:", err);
      } finally {
        setLoading(false);
      }
    }

    if (token) load();
  }, [token, refreshFromServer]);

  // =========================
  // Persistir assinatura em localStorage
  // =========================
  useEffect(() => {
    if (!token) return;
    if (assinatura !== undefined) {
      localStorage.setItem(`publicsign_signature_${token}`, String(assinatura || ""));
    }
  }, [assinatura, token]);

  // =========================
  // Se entrar na etapa 4 e estiver vazio, preenche com nome do cadastro
  // =========================
  useEffect(() => {
    if (stage !== 4) return;
    if (!String(assinatura || "").trim()) {
      const fallback = String(signerAtivo?.nome || "").trim();
      if (fallback) setAssinatura(fallback);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  useEffect(() => {
    const onBeforeUnload = () => {
      if (stage === 4 && !String(assinatura || "").trim()) {
        const fallback = String(signerAtivo?.nome || "").trim();
        if (fallback) {
          localStorage.setItem(`publicsign_signature_${token}`, fallback);
        }
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [stage, assinatura, signerAtivo, token]);

  // =========================
  // Cooldowns 20s (Email/WhatsApp)
  // =========================
  useEffect(() => {
    if (emailCooldown <= 0) return;
    const t = setInterval(() => setEmailCooldown((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(t);
  }, [emailCooldown]);

  useEffect(() => {
    if (waCooldown <= 0) return;
    const t = setInterval(() => setWaCooldown((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(t);
  }, [waCooldown]);

  // =========================
  // PDF
  // =========================
  const baixarPDF = async () => {
    try {
      const res = await axios.get(`${API}/contracts/download-pdf/${contrato.id}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `contrato-${contrato.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast("success", "PDF gerado e baixado!");
    } catch (err) {
      console.error(err);
      showToast("error", "Erro ao baixar contrato em PDF.");
    }
  };

  // =========================
  // 2) EMAIL
  // =========================
  const enviarEmail = async () => {
    try {
      if (!signerAtivo?.id) return showToast("error", "Assinante inválido.");
      if (emailCooldown > 0) return;

      setSendingEmailCode(true);
      await axios.post(`${API}/public/sign/send-email-code`, {
        signerId: signerAtivo.id,
      });

      setEmailSentOnce(true);
      setEmailCooldown(20);

      showToast("success", "Código enviado por e-mail!");
    } catch (err) {
      showToast("error", err?.response?.data?.message || "Erro ao enviar e-mail.");
    } finally {
      setSendingEmailCode(false);
    }
  };

  const validarEmail = async () => {
    try {
      if (!signerAtivo?.id) return showToast("error", "Assinante inválido.");

      const res = await axios.post(`${API}/public/sign/verify-email-code`, {
        signerId: signerAtivo.id,
        code: emailCode,
      });

      if (res.data.ok) {
        setEmailVerified(true);
        showToast("success", res.data.message || "E-mail verificado!");
        setStage(3);
      } else {
        showToast("error", res.data.message || "Código inválido.");
      }
    } catch (err) {
      showToast("error", err?.response?.data?.message || "Código inválido/expirado.");
    }
  };

  // =========================
  // 3) WHATSAPP
  // =========================
  const enviarWhatsapp = async () => {
    try {
      if (!signerAtivo?.id) return showToast("error", "Assinante inválido.");
      if (waCooldown > 0) return;

      setSendingWhatsCode(true);
      await axios.post(`${API}/public/sign/send-code`, {
        signerId: signerAtivo.id,
      });

      setWaSentOnce(true);
      setWaCooldown(20);

      showToast("success", "Código enviado via WhatsApp!");
    } catch (err) {
      console.error(err);
      showToast("error", "Erro ao enviar código via WhatsApp.");
    } finally {
      setSendingWhatsCode(false);
    }
  };

  // ✅ D) validarWhatsapp (loading + anti multi-clique + finally)
  const validarWhatsapp = async () => {
    try {
      if (!signerAtivo?.id) return showToast("error", "Assinante inválido.");
      if (validatingWa) return; // ✅ anti multi-clique

      setValidatingWa(true);

      const res = await axios.post(`${API}/public/sign/confirm`, {
        signerId: signerAtivo.id,
        code: whatsappCode,
      });

      if (res.data.ok) {
        setWhatsappVerified(true);
        showToast("success", "WhatsApp verificado com sucesso!");

        // ✅ animação de verificação concluída
        setShowVerifyDone(true);
        setTimeout(() => {
          setShowVerifyDone(false);
          setStage(4);
        }, 1800);
      } else {
        showToast("error", res.data.message || "Código inválido.");
      }
    } catch (err) {
      console.error(err);
      showToast("error", "Código WhatsApp inválido ou expirado.");
    } finally {
      setValidatingWa(false);
    }
  };

  // =========================
  // 4) ASSINAR
  // =========================
  const handleSign = async () => {
    // ✅ trava se backend já marcou como assinado
    if (isAssinado(signerAtivo)) {
      setSigned(true);
      showToast("success", "Você já assinou este documento.");
      return;
    }

    if (signed || isSigning) return;
    if (!emailVerified) return showToast("error", "Verifique o e-mail antes.");
    if (!whatsappVerified) return showToast("error", "Verifique o WhatsApp antes.");

    let assinaturaFinal = String(assinatura || "").trim();
    if (!assinaturaFinal) {
      assinaturaFinal = String(signerAtivo?.nome || "").trim();
      if (assinaturaFinal) setAssinatura(assinaturaFinal);
    }
    if (!assinaturaFinal) return showToast("error", "Digite sua assinatura.");

    try {
      if (!signerAtivo?.id) return showToast("error", "Assinante inválido.");
      setIsSigning(true);

      await axios.post(`${API}/contracts/signer/direct-sign`, {
        signerId: signerAtivo.id,
        assinatura: assinaturaFinal,
        browser: navigator.userAgent,
      });

      // ✅ atualiza UI local no padrão do backend (SIGNED)
      const nowIso = new Date().toISOString();

      setSigned(true);
      setAssinante((prev) => (prev ? { ...prev, status: "SIGNED", signed_at: nowIso } : prev));

      setAssinantes((prev) =>
        prev.map((s) => (s.id === signerAtivo.id ? { ...s, status: "SIGNED", signed_at: nowIso } : s))
      );

      // ✅ garante refletir exatamente o que tá no banco (evita “voltar pendente”)
      await refreshFromServer();

      showToast("success", "Assinatura registrada com sucesso!");
    } catch (err) {
      console.error(err);
      showToast("error", "Erro ao registrar assinatura.");
    } finally {
      setIsSigning(false);
    }
  };

  // =========================
  // UI COMPONENTS
  // =========================
  const steps = [
    { id: 1, label: "Documento", icon: FileText },
    { id: 2, label: "E-mail", icon: Mail },
    { id: 3, label: "WhatsApp", icon: MessageCircle },
    { id: 4, label: "Assinatura", icon: PenTool },
  ];

  const progressPct = useMemo(() => {
    const idx = Math.max(1, Math.min(4, stage)) - 1;
    return (idx / 3) * 100;
  }, [stage]);

  const canGoBack = stage > 1 && !signed;

  const prevStage = () => {
    if (signed) return;

    if (stage === 4 && !String(assinatura || "").trim()) {
      const fallback = String(signerAtivo?.nome || "").trim();
      if (fallback) setAssinatura(fallback);
    }

    if (stage > 1) setStage((s) => s - 1);
  };

  // OTP reusable
  const OTP_LEN = 6;
  const emailRefs = useRef([]);
  const waRefs = useRef([]);

  const setOtpAt = (currentValue, setValue, index, digit, len) => {
    const cur = String(currentValue || "").padEnd(len, "");
    const next = cur.split("");
    next[index] = digit;
    setValue(next.join("").slice(0, len));
  };

  const focusOtp = (refs, index) => {
    const el = refs.current[index];
    if (el) el.focus();
  };

  const otpChange = (refs, current, setValue, index, raw, len) => {
    const digit = String(raw || "").replace(/\D/g, "").slice(-1);
    setOtpAt(current, setValue, index, digit, len);
    if (digit && index < len - 1) focusOtp(refs, index + 1);
  };

  const otpKeyDown = (refs, current, setValue, index, e, len) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const cur = String(current || "").padEnd(len, "");
      const hasDigit = cur[index] && cur[index].trim() !== "";
      if (hasDigit) {
        setOtpAt(current, setValue, index, "", len);
        return;
      }
      if (index > 0) {
        setOtpAt(current, setValue, index - 1, "", len);
        focusOtp(refs, index - 1);
      }
      return;
    }
    if (e.key === "ArrowLeft" && index > 0) focusOtp(refs, index - 1);
    if (e.key === "ArrowRight" && index < len - 1) focusOtp(refs, index + 1);
  };

  const otpPaste = (refs, setValue, e, len) => {
    const text = (e.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, len);
    if (!text) return;
    e.preventDefault();
    const padded = text.padEnd(len, "");
    setValue(padded);
    focusOtp(refs, Math.min(text.length, len - 1));
  };

  // ✅ B) OTPBox “estável” (useMemo) + disabled
  const OTPBox = useMemo(() => {
    return ({ value, setValue, refs, accent = "blue", disabled = false }) => {
      const ring =
        accent === "green" ? "focus:ring-2 focus:ring-green-200" : "focus:ring-2 focus:ring-blue-200";
      const borderWrap =
        accent === "green" ? "border-green-200 bg-green-50/30" : "border-blue-200 bg-blue-50/30";

      return (
        <div
          onPaste={(e) => !disabled && otpPaste(refs, setValue, e, OTP_LEN)}
          className={`inline-flex items-center gap-2 sm:gap-3 rounded-2xl border ${borderWrap} px-4 sm:px-5 py-4 shadow-sm`}
        >
          {Array.from({ length: OTP_LEN }).map((_, i) => {
            const v = String(value || "").padEnd(OTP_LEN, "")[i] || "";
            return (
              <input
                key={i}
                ref={(el) => (refs.current[i] = el)}
                value={v}
                disabled={disabled}
                onChange={(e) => !disabled && otpChange(refs, value, setValue, i, e.target.value, OTP_LEN)}
                onKeyDown={(e) => !disabled && otpKeyDown(refs, value, setValue, i, e, OTP_LEN)}
                inputMode="numeric"
                maxLength={1}
                className={`w-11 h-12 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-extrabold rounded-xl border border-slate-200 bg-white outline-none ${ring} ${
                  disabled ? "opacity-60 cursor-not-allowed" : ""
                }`}
              />
            );
          })}
        </div>
      );
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const PrimaryButton = ({
    children,
    onClick,
    disabled,
    color = "blue",
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    className = "",
  }) => {
    const base =
      "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold shadow-sm transition active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-offset-2";
    const styles =
      color === "green"
        ? "bg-emerald-600 hover:bg-emerald-700 text-white focus:ring-emerald-300"
        : color === "purple"
        ? "bg-violet-600 hover:bg-violet-700 text-white focus:ring-violet-300"
        : "bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-300";
    const disabledStyle = "opacity-60 cursor-not-allowed hover:bg-inherit active:scale-100";

    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`${base} ${styles} ${disabled ? disabledStyle : ""} ${className}`}
      >
        {LeftIcon ? <LeftIcon size={18} /> : null}
        {children}
        {RightIcon ? <RightIcon size={18} /> : null}
      </button>
    );
  };

  const SecondaryButton = ({ children, onClick, disabled, className = "" }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold border border-slate-200 bg-white hover:bg-slate-50 shadow-sm transition active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-slate-200 ${
        disabled ? "opacity-60 cursor-not-allowed hover:bg-white active:scale-100" : ""
      } ${className}`}
    >
      {children}
    </button>
  );

  const fontStyle = `
@import url('https://fonts.googleapis.com/css2?family=Parisienne&display=swap');

.assinatura-digitada {
  font-family: 'Parisienne', cursive;
  font-size: 44px;
}
`;

  // =========================
  // RENDER: LOADING / INVALID
  // =========================
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-slate-600 bg-[#eef3f9]">
        <Loader2 size={34} className="animate-spin" />
      </div>
    );
  }

  if (!assinante || !contrato) {
    return (
      <div className="min-h-screen bg-[#eef3f9] px-4 py-12">
        <div className="max-w-xl mx-auto bg-white border border-red-100 rounded-2xl p-8 shadow-sm text-center">
          <div className="mx-auto w-12 h-12 rounded-xl bg-red-50 text-red-700 flex items-center justify-center font-black">
            !
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 mt-4">Link inválido ou expirado</h1>
          <p className="text-sm text-slate-500 mt-2">Solicite um novo link ao responsável pelo contrato.</p>
        </div>
      </div>
    );
  }

  // =========================
  // UI
  // =========================
  return (
    <div className="min-h-screen bg-[#eef3f9] px-4 py-6">
      <style>{`
        .fadeUp { animation: fadeUp .28s ease-out both; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px);} to { opacity: 1; transform: translateY(0);} }
        .softScroll::-webkit-scrollbar { width: 10px; }
        .softScroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 999px; }
        .softScroll::-webkit-scrollbar-track { background: transparent; }
      `}</style>

      {showVerifyDone && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/35 backdrop-blur-[2px]">
          <div className="bg-white rounded-3xl border border-emerald-100 shadow-xl px-8 py-7 w-[92%] max-w-sm text-center">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mb-4">
              <lottie-player
                autoplay
                loop
                mode="normal"
                src="https://assets10.lottiefiles.com/packages/lf20_jbrw3hcz.json"
                style={{ width: "60px", height: "60px" }}
              />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">Verificação concluída</h3>
            <p className="text-sm text-slate-500 mt-2">
              E-mail e WhatsApp confirmados. Você já pode assinar com segurança.
            </p>
          </div>
        </div>
      )}

      {/* TOAST */}
      <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[9999]">
        {toast.open && (
          <div
            className={`fadeUp px-4 py-3 rounded-2xl shadow-lg border flex items-center gap-3 min-w-[320px] bg-white ${
              toast.type === "success" ? "border-emerald-200" : "border-red-200"
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-black ${
                toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
              }`}
            >
              {toast.type === "success" ? "✓" : "!"}
            </div>
            <div className="text-sm font-semibold text-slate-800">{toast.message}</div>
          </div>
        )}
      </div>

      <div className="max-w-6xl mx-auto">
        {/* TOP BAR / BRAND */}
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center">
              <ShieldCheck className="text-slate-800" size={18} />
            </div>
            <div>
              <p className="text-xs font-extrabold tracking-wide text-slate-500 uppercase">Assinatura eletrônica</p>
              <p className="text-base font-extrabold text-slate-900 leading-tight">{contrato?.title || "Documento"}</p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs text-slate-500">Etapa</span>
            <span className="text-xs font-extrabold text-slate-900">{Math.min(stage, 4)}/4</span>
          </div>
        </div>

        {/* STEPPER */}
        <div className="bg-white/80 backdrop-blur shadow-sm rounded-2xl px-5 py-4 mb-6 border border-slate-100">
          <div className="relative">
            <div className="absolute left-0 right-0 top-[18px] h-[2px] bg-slate-200 rounded-full" />
            <div
              className="absolute left-0 top-[18px] h-[2px] bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
            <div className="relative grid grid-cols-4 gap-2">
              {steps.map((s) => {
                const Icon = s.icon;
                const done = stage > s.id || (signed && s.id === 4);
                const active = stage === s.id && !signed;

                return (
                  <div key={s.id} className="flex flex-col items-center gap-2">
                    <div
                      className={`w-9 h-9 rounded-2xl border flex items-center justify-center transition-all duration-300 ${
                        done
                          ? "bg-blue-600 border-blue-600 text-white"
                          : active
                          ? "bg-white border-blue-300 text-blue-700"
                          : "bg-white border-slate-200 text-slate-500"
                      }`}
                    >
                      <Icon size={16} />
                    </div>
                    <span className={`text-[11px] font-extrabold ${active ? "text-blue-700" : "text-slate-500"}`}>
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {!signed && (
            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={prevStage}
                disabled={!canGoBack}
                className={`inline-flex items-center gap-2 text-sm font-extrabold rounded-xl px-3 py-2 border shadow-sm transition ${
                  canGoBack
                    ? "bg-white border-slate-200 hover:bg-slate-50 text-slate-800"
                    : "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed"
                }`}
              >
                <ArrowLeft size={16} /> Voltar
              </button>

              <div className="text-xs text-slate-500 font-semibold text-center flex-1 px-3">
                {stage === 1 && "Revise o documento antes de continuar."}
                {stage === 2 && "Confirme o código enviado ao seu e-mail."}
                {stage === 3 && "Confirme o código recebido no WhatsApp."}
                {stage === 4 && "Digite seu nome para assinar."}
              </div>

              <div className="w-[86px]" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT: ASSINANTES */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow-sm rounded-2xl p-5 border border-slate-100">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900">Assinantes</h2>
                <span className="text-xs text-slate-500 font-semibold">{assinantes?.length || 0}</span>
              </div>

              {assinantes?.length > 0 && (
                <div className="mt-3 text-[11px] font-extrabold">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-xl border ${
                      allSignedFrontend
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-slate-50 text-slate-700"
                    }`}
                  >
                    {allSignedFrontend ? "Todos assinaram" : "Aguardando assinaturas"}
                  </span>
                </div>
              )}

              <div className="mt-4 flex flex-col gap-3">
                {assinantes?.length ? (
                  assinantes.map((s) => {
                    const ativo = s.id === assinante?.id;
                    const assinado = isAssinado(s);

                    return (
                      <div
                        key={s.id}
                        className={`rounded-2xl border p-4 transition ${
                          ativo ? "border-blue-200 bg-blue-50/60" : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div
                              className={`shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center font-black ${
                                ativo ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {(s.nome || "A").slice(0, 1).toUpperCase()}
                            </div>

                            <div className="min-w-0">
                              <p className="font-extrabold text-slate-900 leading-tight truncate">{s.nome || "—"}</p>
                              <p className="text-[11px] uppercase text-slate-500 font-bold mt-1 truncate">
                                {(s.tipo || "—").toUpperCase()}
                              </p>
                            </div>
                          </div>

                          <div className="shrink-0">
                            {assinado ? (
                              <div className="inline-flex items-center gap-2 text-emerald-700 text-[11px] font-extrabold whitespace-nowrap">
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-xl bg-emerald-600 text-white">
                                  ✓
                                </span>
                                Assinado
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-2 text-amber-700 text-[11px] font-extrabold whitespace-nowrap">
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-xl bg-amber-500 text-white">
                                  …
                                </span>
                                Pendente
                              </div>
                            )}
                          </div>
                        </div>

                        {assinado && (
                          <p className="text-[11px] text-slate-500 mt-2">
                            Assinado em: <span className="font-semibold">{formatDateTime(s.signed_at)}</span>
                          </p>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-500">Nenhum assinante encontrado.</p>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Verificação em 2 etapas (E-mail + WhatsApp) para garantir evidência e segurança.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: CONTEÚDO */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow-sm rounded-2xl border border-slate-100 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                <div className="min-w-0">
                  {!signed && stage === 1 && <h2 className="text-lg font-extrabold text-slate-900">Revisar documento</h2>}
                  {!signed && stage === 2 && (
                    <h2 className="text-lg font-extrabold text-slate-900">Verificação por e-mail</h2>
                  )}
                  {!signed && stage === 3 && (
                    <h2 className="text-lg font-extrabold text-slate-900">Verificação por WhatsApp</h2>
                  )}
                  {!signed && stage === 4 && (
                    <h2 className="text-lg font-extrabold text-slate-900">Assinar documento</h2>
                  )}
                  {signed && <h2 className="text-lg font-extrabold text-slate-900">Documento assinado</h2>}

                  <p className="text-xs text-slate-500 mt-1">
                    {signed ? "Sua assinatura foi registrada com sucesso." : "Siga as etapas para finalizar a assinatura com segurança."}
                  </p>
                </div>

                {!signed ? (
                  <div className="hidden sm:flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-extrabold border ${
                        stage === 4
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-slate-50 text-slate-700"
                      }`}
                    >
                      {stage < 4 ? "Em andamento" : "Pronto para assinar"}
                    </span>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-extrabold border border-emerald-200 bg-emerald-50 text-emerald-700">
                    <CheckCircle2 size={16} /> Concluído
                  </span>
                )}
              </div>

              <div className="p-6">
                {/* Etapa 1 */}
                {stage === 1 && !signed && (
                  <div className="fadeUp">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="mx-auto bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-700">
                            <FileText size={16} /> Visualização do documento
                          </div>
                          <div className="text-[11px] text-slate-500 font-semibold">Largura tipo A4</div>
                        </div>

                        <div className="softScroll overflow-y-auto max-h-[56vh] p-5">
                          <div style={{ width: "794px", maxWidth: "100%", margin: "0 auto" }}>
                            <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: contrato.content }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex justify-end">
                      <PrimaryButton onClick={() => setStage(2)} rightIcon={ArrowRight}>
                        Continuar
                      </PrimaryButton>
                    </div>
                  </div>
                )}

                {/* Etapa 2 */}
                {stage === 2 && !signed && (
                  <div className="fadeUp">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <p className="text-sm font-extrabold text-slate-900">Enviaremos um código para o seu e-mail</p>
                          <p className="text-xs text-slate-500 mt-1">Digite o código de 6 dígitos para confirmar.</p>
                        </div>

                        <PrimaryButton
                          onClick={enviarEmail}
                          disabled={sendingEmailCode || emailCooldown > 0}
                          leftIcon={Mail}
                          className="w-full sm:w-auto"
                        >
                          {sendingEmailCode
                            ? "Enviando..."
                            : emailCooldown > 0
                            ? `Reenviar em ${emailCooldown}s`
                            : emailSentOnce
                            ? "Reenviar código"
                            : "Enviar código"}
                        </PrimaryButton>
                      </div>

                      <div className="mt-5 flex justify-center">
                        <OTPBox value={emailCode} setValue={setEmailCode} refs={emailRefs} accent="blue" />
                      </div>

                      <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-end">
                        <SecondaryButton onClick={prevStage} className="w-full sm:w-auto">
                          <ArrowLeft size={16} /> Voltar
                        </SecondaryButton>

                        <PrimaryButton
                          onClick={validarEmail}
                          color="purple"
                          disabled={String(emailCode || "").replace(/\D/g, "").length !== 6}
                          className="w-full sm:w-auto"
                        >
                          Validar código
                        </PrimaryButton>
                      </div>
                    </div>
                  </div>
                )}

                {/* Etapa 3 */}
                {stage === 3 && !signed && (
                  <div className="fadeUp">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <p className="text-sm font-extrabold text-slate-900">Agora confirme via WhatsApp</p>
                          <p className="text-xs text-slate-500 mt-1">Enviaremos um código para o número cadastrado.</p>
                        </div>

                        <PrimaryButton
                          onClick={enviarWhatsapp}
                          disabled={sendingWhatsCode || waCooldown > 0 || validatingWa}
                          color="green"
                          leftIcon={MessageCircle}
                          className="w-full sm:w-auto"
                        >
                          {sendingWhatsCode
                            ? "Enviando..."
                            : waCooldown > 0
                            ? `Reenviar em ${waCooldown}s`
                            : waSentOnce
                            ? "Reenviar código"
                            : "Enviar código"}
                        </PrimaryButton>
                      </div>

                      <div className="mt-5 flex justify-center">
                        {/* ✅ C) disabled={validatingWa} */}
                        <OTPBox
                          value={whatsappCode}
                          setValue={setWhatsappCode}
                          refs={waRefs}
                          accent="green"
                          disabled={validatingWa}
                        />
                      </div>

                      <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-end">
                        <SecondaryButton onClick={prevStage} className="w-full sm:w-auto" disabled={validatingWa}>
                          <ArrowLeft size={16} /> Voltar
                        </SecondaryButton>

                        {/* ✅ E) Botão vira loader */}
                        {validatingWa ? (
                          <button
                            type="button"
                            disabled
                            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold bg-slate-200 text-slate-600 cursor-not-allowed w-full sm:w-auto"
                          >
                            <Loader2 className="animate-spin" size={18} />
                            Validando...
                          </button>
                        ) : (
                          <PrimaryButton
                            onClick={validarWhatsapp}
                            color="purple"
                            disabled={String(whatsappCode || "").replace(/\D/g, "").length !== 6}
                            className="w-full sm:w-auto"
                          >
                            Validar código
                          </PrimaryButton>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Etapa 4 */}
                {stage === 4 && !signed && (
                  <div className="fadeUp">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div>
                          <p className="text-sm font-extrabold text-slate-900">Digite seu nome como assinatura</p>
                          <p className="text-xs text-slate-500 mt-1">
                            Isso registrará sua assinatura com evidências (data, IP e navegador).
                          </p>
                        </div>

                        <div className="inline-flex items-center gap-2 text-[11px] font-extrabold px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700">
                          {emailVerified ? "E-mail ✓" : "E-mail —"} • {whatsappVerified ? "WhatsApp ✓" : "WhatsApp —"}
                        </div>
                      </div>

                      <div className="mt-4 border border-slate-200 rounded-2xl flex items-center justify-center h-36 bg-white">
                        <style>{fontStyle}</style>
                        {String(assinatura || "").trim() ? (
                          <p className="assinatura-digitada">{assinatura}</p>
                        ) : (
                          <p className="text-slate-400 font-semibold">Prévia da assinatura</p>
                        )}
                      </div>

                      <div className="mt-4">
                        <label className="text-xs font-extrabold text-slate-700">Assinatura</label>
                        <input
                          value={assinatura}
                          onChange={(e) => setAssinatura(e.target.value)}
                          className="mt-2 w-full px-4 py-3 border border-slate-200 rounded-xl text-base outline-none focus:ring-2 focus:ring-blue-200 bg-white"
                          placeholder="Digite seu nome completo"
                        />
                      </div>

                      <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-end">
                        <SecondaryButton onClick={prevStage} className="w-full sm:w-auto">
                          <ArrowLeft size={16} /> Voltar
                        </SecondaryButton>

                        <PrimaryButton
                          onClick={handleSign}
                          disabled={isSigning || !emailVerified || !whatsappVerified}
                          color="green"
                          leftIcon={PenTool}
                          className="w-full sm:w-auto"
                        >
                          {isSigning ? "Assinando..." : "Assinar documento"}
                        </PrimaryButton>
                      </div>
                    </div>
                  </div>
                )}

                {/* Assinado */}
                {signed && (
                  <div className="fadeUp">
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                      <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
                        <CheckCircle2 size={26} />
                      </div>
                      <h2 className="text-2xl font-extrabold text-emerald-800 mt-4">Documento assinado!</h2>
                      <p className="text-slate-600 mt-2">
                        Sua assinatura foi registrada com sucesso. Você pode baixar o PDF final.
                      </p>
                      <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                        <PrimaryButton onClick={baixarPDF} leftIcon={Download}>
                          Baixar PDF
                        </PrimaryButton>
                        <SecondaryButton onClick={() => setStage(1)}>Voltar ao documento</SecondaryButton>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 mt-4 text-center">
                      Assinatura eletrônica com verificação por e-mail e WhatsApp.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {!signed && (
              <p className="text-[11px] text-slate-400 mt-3 text-center">
                Ao continuar, você concorda em assinar eletronicamente este documento.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
