// ContractDetails.jsx
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Shield,
  CheckCircle,
  Clock,
  Send,
  Plus,
  Trash2,
  Mail,
  Eye,
  PenLine,
  FileDown,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

const API_URL = "http://localhost:3001";

function onlyDigits(v = "") {
  return String(v).replace(/\D/g, "");
}

function maskCpfCnpj(value) {
  const v = onlyDigits(value).slice(0, 14);

  if (v.length <= 11) {
    return v
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }

  return v
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

const SIGNER_TYPES = [
  { value: "principal", label: "Principal" },
  { value: "contratante", label: "Contratante" },
  { value: "contratado", label: "Contratado" },
  { value: "locador", label: "Locador" },
  { value: "locatario", label: "Locatário" },
  { value: "comprador", label: "Comprador" },
  { value: "vendedor", label: "Vendedor" },
  { value: "testemunha", label: "Testemunha" },
  { value: "responsavel-legal", label: "Responsável legal" },
  { value: "representante", label: "Representante" },
  { value: "socio", label: "Sócio" },
  { value: "avalista", label: "Avalista" },
  { value: "socio-administrador", label: "Sócio-Administrador" },
  { value: "cliente", label: "Cliente" },
  { value: "outorgante", label: "Outorgante" },
  { value: "outorgado", label: "Outorgado" },
  { value: "consumidor", label: "Consumidor" },
  { value: "cedente", label: "Cedente" },
  { value: "Cessionaria ", label: "Cessionária" },

  


];

export default function ContractDetails() {
  const { id } = useParams();

  const [contract, setContract] = useState(null);
  const [assinantes, setAssinantes] = useState([]);
  const [timelineBySigner, setTimelineBySigner] = useState({});

  const [loadingSendAll, setLoadingSendAll] = useState(false);
  const [loadingRemove, setLoadingRemove] = useState(null);

  const [showAdd, setShowAdd] = useState(false);
  const [newSigner, setNewSigner] = useState({
    nome: "",
    email: "",
    telefone: "",
    cpf: "",
    tipo: "principal",
  });
  const [loadingAdd, setLoadingAdd] = useState(false);

  const [confirmSigner, setConfirmSigner] = useState(null);

  // ✅ PDF (signed url)
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [pdfSrc, setPdfSrc] = useState(null);
  const [loadingPdfUrl, setLoadingPdfUrl] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchContract();
    fetchTimeline();
    fetchPdfUrl();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const allSigned = useMemo(() => {
    if (!assinantes || assinantes.length === 0) return false;
    return assinantes.every((s) => s.status === "SIGNED" || !!s.signed_at);
  }, [assinantes]);

  const fetchContract = async () => {
    try {
      const res = await fetch(`${API_URL}/contracts/details/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(
          data?.message || data?.error || "Erro ao carregar contrato",
          { duration: 7000 }
        );
        return;
      }

      setContract(data?.contrato || null);
      setAssinantes(data?.assinantes || []);
    } catch (error) {
      toast.error("Erro ao carregar contrato", { duration: 7000 });
    }
  };

  const fetchTimeline = async () => {
    try {
      const res = await fetch(`${API_URL}/contracts/timeline/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) return;

      setTimelineBySigner(data.timeline || {});
    } catch (e) {
      console.error("Erro ao buscar timeline:", e);
    }
  };

  // ✅ pega signed url pro PDF (evita 401 no iframe)
  const fetchPdfUrl = async () => {
    if (!token) return;

    try {
      setLoadingPdfUrl(true);

      const res = await fetch(`${API_URL}/contracts/${id}/pdf-url`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        // se ainda não existe pdf, não explode
        setPdfSrc(null);
        return;
      }

      if (data?.signedUrl) {
        // ✅ cache bust pra não reaproveitar url “velha” em alguns browsers
        const v = Date.now();
        const glue = String(data.signedUrl).includes("?") ? "&" : "?";
        setPdfSrc(`${data.signedUrl}${glue}v=${encodeURIComponent(v)}`);
      } else {
        setPdfSrc(null);
      }
    } catch (e) {
      console.error("Erro ao buscar pdf-url:", e);
      setPdfSrc(null);
    } finally {
      setLoadingPdfUrl(false);
    }
  };

  const statusBadge = (status) => {
    if (status === "SIGNED") return "bg-green-200 text-green-700";
    if (status === "PENDING") return "bg-amber-200 text-amber-700";
    return "bg-slate-200 text-slate-700";
  };

  const statusPt = (s) => (s === "SIGNED" ? "Assinado" : "Pendente");

  const sendLinksToAll = async () => {
    if (allSigned) return;

    try {
      setLoadingSendAll(true);

      const res = await fetch(`${API_URL}/contracts/${id}/send-links`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(
          data?.message || data?.error || "Erro ao enviar links.",
          { duration: 8000 }
        );
        return;
      }

      toast.success(data?.message || "Links enviados!", { duration: 8000 });

      await fetchContract();
      await fetchTimeline();
    } catch (e) {
      toast.error("Erro ao enviar links.", { duration: 8000 });
    } finally {
      setLoadingSendAll(false);
    }
  };

  const doRemoveSigner = async (signerId) => {
    try {
      setLoadingRemove(signerId);

      const res = await fetch(`${API_URL}/contracts/${id}/signers/${signerId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(
          data?.message || data?.error || "Erro ao remover assinante.",
          { duration: 8000 }
        );
        return;
      }

      toast.success(data?.message || "Assinante removido com sucesso.", {
        duration: 8000,
      });

      await fetchContract();
      await fetchTimeline();
    } catch (e) {
      toast.error("Erro ao remover assinante.", { duration: 8000 });
    } finally {
      setLoadingRemove(null);
    }
  };

  const removeSigner = (signerId) => {
    const s = assinantes.find((x) => x.id === signerId);
    if (!s) return;

    if (s.status === "SIGNED" || s.signed_at) {
      toast.error("Esse assinante já assinou. Não pode remover.", {
        duration: 8000,
      });
      return;
    }

    setConfirmSigner(s);
  };

  const isAddFormValid = useMemo(() => {
    const nomeOk = !!newSigner.nome?.trim();
    const emailOk = !!newSigner.email?.trim();
    const telOk = !!newSigner.telefone?.trim();
    const cpfDigits = onlyDigits(newSigner.cpf);
    const cpfOk = cpfDigits.length === 11 || cpfDigits.length === 14;
    const tipoOk = !!newSigner.tipo?.trim();
    return nomeOk && emailOk && telOk && cpfOk && tipoOk;
  }, [newSigner]);

  const addSigner = async () => {
    if (allSigned) return;

    const cpfDigits = onlyDigits(newSigner.cpf);

    if (!newSigner.nome.trim())
      return toast.error("Informe o nome do assinante.", { duration: 8000 });
    if (!newSigner.email.trim())
      return toast.error("Informe o e-mail do assinante.", { duration: 8000 });
    if (!newSigner.telefone.trim())
      return toast.error("Informe o telefone do assinante.", { duration: 8000 });
    if (!(cpfDigits.length === 11 || cpfDigits.length === 14))
      return toast.error(
        "Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido.",
        { duration: 8000 }
      );
    if (!newSigner.tipo.trim())
      return toast.error("Selecione o tipo de assinante.", { duration: 8000 });

    try {
      setLoadingAdd(true);

      const res = await fetch(`${API_URL}/contracts/${id}/signers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newSigner),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(
          data?.message || data?.error || "Erro ao adicionar assinante.",
          { duration: 8000 }
        );
        return;
      }

      toast.success(data?.message || "Assinante adicionado com sucesso.", {
        duration: 8000,
      });

      setShowAdd(false);
      setNewSigner({
        nome: "",
        email: "",
        telefone: "",
        cpf: "",
        tipo: "principal",
      });

      await fetchContract();
      await fetchTimeline();
    } catch (e) {
      toast.error("Erro ao adicionar assinante.", { duration: 8000 });
    } finally {
      setLoadingAdd(false);
    }
  };

  const getSignerTimeline = (signerId) => timelineBySigner?.[signerId] || [];

  const buildMilestones = (signer) => {
    const events = getSignerTimeline(signer.id);

    const hasInvite = events.some((e) =>
      String(e.action || "").toUpperCase().includes("LINK_")
    );
    const invite = events.find(
      (e) => (e.action || "").toUpperCase() === "LINK_ENVIADO"
    );
    const opened = events.find(
      (e) => (e.action || "").toUpperCase() === "LINK_OPENED"
    );
    const signedLog = events.find(
      (e) => (e.action || "").toUpperCase() === "ASSINADO"
    );

    const signedAt = signer.signed_at ? new Date(signer.signed_at) : null;

    return [
      {
        key: "invite",
        label: "Convite enviado",
        icon: Mail,
        when: invite?.created_at ? new Date(invite.created_at) : null,
        done: !!invite || hasInvite,
      },
      {
        key: "opened",
        label: "Visualizou o documento",
        icon: Eye,
        when: opened?.created_at ? new Date(opened.created_at) : null,
        done: !!opened,
      },
      {
        key: "signed",
        label: "Assinado eletronicamente",
        icon: PenLine,
        when: signedLog?.created_at ? new Date(signedLog.created_at) : signedAt,
        done: signer.status === "SIGNED" || !!signer.signed_at,
      },
    ];
  };

  const formatDT = (d) => (d ? d.toLocaleString("pt-BR") : "—");

  // ✅ gerar/atualizar PDF (backend) e depois pegar signedUrl novo
  const regeneratePdf = async () => {
    try {
      setLoadingPdf(true);

      const res = await fetch(`${API_URL}/contracts/${id}/regenerate-pdf`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(
          data?.message || data?.error || "Erro ao gerar PDF.",
          { duration: 8000 }
        );
        return;
      }

      toast.success("PDF atualizado!", { duration: 6000 });

      // recarrega dados e pega url nova
      await fetchContract();
      await fetchPdfUrl();
    } catch (e) {
      toast.error("Erro ao gerar PDF (backend offline?).", { duration: 8000 });
    } finally {
      setLoadingPdf(false);
    }
  };

  // ✅ auto-tenta gerar 1x se ainda não tiver pdfPath (se o backend devolver isso em /details)
  useEffect(() => {
    if (!contract) return;
    if (!contract.pdfPath && !loadingPdf) {
      regeneratePdf();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract?.id]);

  if (!contract) {
    return <p className="text-center text-slate-500">Carregando contrato...</p>;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-fade-in pb-20">
      {/* HEADER */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{contract.title}</h1>
          <p className="text-slate-500">
            Criado em:{" "}
            {new Date(contract.createdAt).toLocaleDateString("pt-BR")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={sendLinksToAll}
            disabled={allSigned || loadingSendAll}
            className={`
              inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold transition-all
              ${
                allSigned
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                  : "bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98] shadow-sm"
              }
            `}
          >
            <Send size={16} />
            <span className="whitespace-nowrap">
              {loadingSendAll ? "Enviando..." : "Enviar para todos"}
            </span>
          </button>

          <button
            onClick={() => setShowAdd(true)}
            disabled={allSigned}
            className={`
              inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold transition-all
              ${
                allSigned
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                  : "bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.98] shadow-sm"
              }
            `}
          >
            <Plus size={16} />
            <span className="whitespace-nowrap">Adicionar assinante</span>
          </button>

          <span
            className={`
              inline-flex items-center h-10 px-4 rounded-full text-xs font-extrabold uppercase tracking-wide
              ${statusBadge(contract.status)}
            `}
          >
            {contract.status}
          </span>
        </div>
      </div>

      {/* ASSINANTES */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Shield size={22} /> Assinantes
        </h2>

        <div className="space-y-6">
          {assinantes.map((s) => {
            const signed = s.status === "SIGNED" || !!s.signed_at;
            const milestones = buildMilestones(s);

            return (
              <div key={s.id} className="border border-slate-100 rounded-2xl p-5">
                <div className="flex justify-between items-start gap-6">
                  <div>
                    <p className="font-bold text-slate-800 text-lg">{s.nome}</p>

                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-slate-500 text-sm">{s.tipo || "—"}</p>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          signed
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {statusPt(s.status)}
                      </span>
                    </div>

                    {signed ? (
                      <p className="text-green-600 text-sm mt-2 flex items-center gap-2">
                        <CheckCircle size={16} /> Assinado em{" "}
                        {new Date(s.signed_at).toLocaleString("pt-BR")}
                      </p>
                    ) : (
                      <p className="text-amber-600 text-sm mt-2 flex items-center gap-2">
                        <Clock size={16} /> Pendente
                      </p>
                    )}

                    {signed && (
                      <p className="text-xs text-slate-400 mt-1">
                        IP: {s.signIp || "—"} | Navegador: {s.signBrowser || "—"}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {!signed && !allSigned && (
                      <button
                        onClick={() => removeSigner(s.id)}
                        disabled={loadingRemove === s.id}
                        className="text-sm text-red-600 hover:text-red-700 flex items-center gap-2"
                      >
                        <Trash2 size={16} />
                        {loadingRemove === s.id ? "Removendo..." : "Remover"}
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {milestones.map((m, idx) => {
                    const Icon = m.icon;
                    const isLast = idx === milestones.length - 1;

                    return (
                      <div key={m.key} className="flex items-start gap-3">
                        <div className="relative flex flex-col items-center">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center border ${
                              m.done
                                ? "bg-amber-500 border-amber-600 text-white"
                                : "bg-white border-slate-300 text-slate-500"
                            }`}
                          >
                            <Icon size={15} />
                          </div>
                          {!isLast && (
                            <div
                              className={`w-[2px] h-7 mt-1 ${
                                m.done ? "bg-amber-300" : "bg-slate-200"
                              }`}
                            />
                          )}
                        </div>

                        <div className="flex-1">
                          <p
                            className={`text-sm font-semibold ${
                              m.done ? "text-slate-800" : "text-slate-500"
                            }`}
                          >
                            {m.label}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {formatDT(m.when)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DOCUMENTO (PDF FINAL) */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-bold text-slate-800">Documento (PDF final)</h2>

          <div className="flex items-center gap-2">
            <button
              onClick={regeneratePdf}
              disabled={loadingPdf}
              className={`inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold transition-all ${
                loadingPdf
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-slate-900 text-white hover:bg-slate-800 active:scale-[0.98]"
              }`}
            >
              <RefreshCw size={16} />
              {loadingPdf ? "Gerando..." : "Atualizar PDF"}
            </button>

            <button
              onClick={fetchPdfUrl}
              disabled={loadingPdfUrl}
              className={`inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold transition-all ${
                loadingPdfUrl
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-white border border-slate-200 hover:bg-slate-50"
              }`}
              title="Recarregar link do PDF (signed URL)"
            >
              <RefreshCw size={16} />
              {loadingPdfUrl ? "Carregando..." : "Recarregar link"}
            </button>

            {pdfSrc && (
              <a
                href={pdfSrc}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold bg-white border border-slate-200 hover:bg-slate-50"
              >
                <FileDown size={16} />
                Baixar/Abrir
              </a>
            )}
          </div>
        </div>

        {!pdfSrc ? (
          <div className="p-6 border border-dashed rounded-xl text-slate-500 bg-slate-50">
            {loadingPdf || loadingPdfUrl
              ? "Gerando/Carregando PDF..."
              : "PDF ainda não disponível. Clique em “Atualizar PDF”."}
          </div>
        ) : (
          <div className="bg-slate-200/60 border border-slate-300 rounded-xl p-4">
            <iframe
              title="PDF Preview"
              className="w-full h-[80vh] rounded-lg bg-white"
              src={pdfSrc}
            />
          </div>
        )}
      </div>

      {/* MODAL ADICIONAR */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-lg">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              Adicionar assinante
            </h3>

            <div className="space-y-3">
              <input
                className="w-full border rounded-xl p-3"
                placeholder="Nome"
                value={newSigner.nome}
                onChange={(e) =>
                  setNewSigner((p) => ({ ...p, nome: e.target.value }))
                }
              />

              <input
                className="w-full border rounded-xl p-3"
                placeholder="E-mail"
                type="email"
                value={newSigner.email}
                onChange={(e) =>
                  setNewSigner((p) => ({ ...p, email: e.target.value }))
                }
              />

              <input
                className="w-full border rounded-xl p-3"
                placeholder="Telefone"
                value={newSigner.telefone}
                onChange={(e) =>
                  setNewSigner((p) => ({ ...p, telefone: e.target.value }))
                }
              />

              <input
                className="w-full border rounded-xl p-3"
                placeholder="CPF/CNPJ"
                value={newSigner.cpf}
                onChange={(e) =>
                  setNewSigner((p) => ({ ...p, cpf: maskCpfCnpj(e.target.value) }))
                }
                maxLength={18}
              />

              <select
                className="w-full border rounded-xl p-3 bg-white"
                value={newSigner.tipo}
                onChange={(e) =>
                  setNewSigner((p) => ({ ...p, tipo: e.target.value }))
                }
              >
                {SIGNER_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>

              <p className="text-xs text-slate-400">
                CPF deve ter 11 dígitos. CNPJ deve ter 14 dígitos.
              </p>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 rounded-xl border text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                onClick={addSigner}
                disabled={loadingAdd || !isAddFormValid}
                className={`px-4 py-2 rounded-xl text-white ${
                  loadingAdd || !isAddFormValid
                    ? "bg-slate-300 cursor-not-allowed"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {loadingAdd ? "Adicionando..." : "Adicionar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMAR REMOÇÃO */}
      {confirmSigner && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl border border-slate-100">
            <h3 className="text-lg font-extrabold text-slate-800">
              Remover assinante
            </h3>

            <p className="text-sm text-slate-600 mt-2">
              Tem certeza que deseja remover{" "}
              <strong>{confirmSigner.nome}</strong>? Essa ação não pode ser
              desfeita.
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setConfirmSigner(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 font-semibold"
              >
                Cancelar
              </button>

              <button
                onClick={async () => {
                  const signerId = confirmSigner.id;
                  setConfirmSigner(null);
                  await doRemoveSigner(signerId);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold"
              >
                Remover
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
