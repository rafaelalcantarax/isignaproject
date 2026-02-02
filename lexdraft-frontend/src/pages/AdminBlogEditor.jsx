import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Save, Globe, Eye, Plus } from "lucide-react";
import { api } from "../services/api";
import toast from "react-hot-toast";

function slugify(input = "") {
  return String(input)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80);
}

export default function AdminBlogEditor() {
  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [slug, setSlug] = useState("");
  const [keywords, setKeywords] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [contentMd, setContentMd] = useState(
    "## Comece aqui\n\nEscreva seu post em **Markdown**.\n"
  );

  const liveSlug = useMemo(() => slug || slugify(title), [slug, title]);

  function resetForm() {
    setTitle("");
    setDescription("");
    setSlug("");
    setKeywords("");
    setCoverImageUrl("");
    setContentMd("## Comece aqui\n\nEscreva seu post em **Markdown**.\n");
  }

  async function create(status) {
    // validações antes de setSaving
    if (!title.trim()) {
      toast.error("Título é obrigatório");
      return;
    }
    if (!contentMd.trim()) {
      toast.error("Conteúdo é obrigatório");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description?.trim() || null,
        slug: liveSlug,
        keywords: keywords?.trim() || null,
        cover_image_url: coverImageUrl?.trim() || null,
        content_md: contentMd,
        status, // "DRAFT" ou "PUBLISHED"
      };

      const res = await api.post("/api/admin/blog", payload);

      toast.success(status === "PUBLISHED" ? "Publicado!" : "Rascunho criado!");

      // ✅ NÃO navega pra /edit/:id (pra não sobrescrever o mesmo depois)
      // ✅ limpa e deixa pronto pra criar outro
      resetForm();

      // opcional: força “reset visual” da página e remove qualquer estado preso
      navigate("/app/blog/new?created=1", { replace: true });

      // se quiser: mostrar o link do post recém-criado
      const newSlug = res?.data?.slug || payload.slug;
      if (newSlug) {
        toast(
          <span>
            Link: <span className="font-semibold">/blog/{newSlug}</span>
          </span>,
          { duration: 3500 }
        );
      }
    } catch (e) {
      console.error(e);
      const msg = e?.response?.data?.message || "Erro ao criar post";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="relative py-10 px-4">
      {/* background premium dark */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[620px] w-[620px] -translate-x-1/2 rounded-full bg-amber-500/14 blur-3xl" />
        <div className="absolute -bottom-60 right-0 h-[620px] w-[620px] rounded-full bg-slate-800/60 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <Link
              to="/app/blog"
              className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-amber-400"
            >
              <ArrowLeft size={16} />
              Voltar
            </Link>

            <h1 className="mt-3 text-2xl md:text-3xl font-semibold text-white">
              Novo post
            </h1>

            <p className="mt-1 text-sm text-slate-300">
              Preview em tempo real + publicar sem redeploy.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={resetForm}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10 transition disabled:opacity-60"
              type="button"
              title="Limpar campos"
            >
              <Plus size={16} />
              Novo
            </button>

            <button
              onClick={() => create("DRAFT")}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10 transition disabled:opacity-60"
              type="button"
            >
              <Save size={16} />
              Salvar rascunho
            </button>

            <button
              onClick={() => create("PUBLISHED")}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-amber-300 transition disabled:opacity-60"
              type="button"
            >
              <Globe size={16} />
              Publicar
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* FORM */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 backdrop-blur">
            <div className="grid gap-4">
              <div>
                <label className="text-xs text-slate-400">Título</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-amber-400/25"
                  placeholder="Ex: O que é contrato social?"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400">Descrição</label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-amber-400/25"
                  placeholder="Resumo do post para SEO e cards"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-xs text-slate-400">Slug</label>
                  <input
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-amber-400/25"
                    placeholder="contrato-social"
                  />
                  <div className="mt-2 text-xs text-slate-500">
                    URL:{" "}
                    <span className="text-amber-300">/blog/{liveSlug || "..."}</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400">
                    Imagem de capa (URL)
                  </label>
                  <input
                    value={coverImageUrl}
                    onChange={(e) => setCoverImageUrl(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-amber-400/25"
                    placeholder="https://.../capa.jpg"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400">
                  Keywords (separadas por vírgula)
                </label>
                <input
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-amber-400/25"
                  placeholder="contrato social, assinatura digital, ..."
                />
              </div>

              <div>
                <label className="text-xs text-slate-400">Conteúdo (Markdown)</label>
                <textarea
                  value={contentMd}
                  onChange={(e) => setContentMd(e.target.value)}
                  rows={16}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-amber-400/25"
                />
              </div>
            </div>
          </div>

          {/* PREVIEW */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 backdrop-blur">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-white">Preview</div>
              <span className="inline-flex items-center gap-2 text-xs text-slate-400">
                <Eye size={14} />
                Atualiza ao digitar
              </span>
            </div>

            {coverImageUrl ? (
              <div className="mt-4 overflow-hidden rounded-2xl border border-white/10">
                <img
                  src={coverImageUrl}
                  alt="Capa"
                  className="h-44 w-full object-cover"
                />
              </div>
            ) : (
              <div className="mt-4 h-44 rounded-2xl border border-white/10 bg-slate-950/40" />
            )}

            <h2 className="mt-5 text-2xl font-semibold text-white">
              {title || "Título do post"}
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              {description || "Descrição do post (aparece nos cards e no SEO)."}
            </p>

            <article className="prose prose-invert max-w-none mt-8">
              <ReactMarkdown>{contentMd}</ReactMarkdown>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
