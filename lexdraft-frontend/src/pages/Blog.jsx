import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, FileText, Sparkles } from "lucide-react";
import { getAllPosts } from "../utils/blog";
import { Helmet } from "react-helmet-async";

function safeDateBR(d) {
  try {
    if (!d) return "";
    return new Date(d).toLocaleDateString("pt-BR");
  } catch {
    return "";
  }
}

function readTimeFromMarkdown(md = "") {
  // ~200 palavras/min (padrão)
  const words = String(md || "")
    .replace(/[#_*>\-\[\]\(\)`]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

  const min = Math.max(1, Math.round(words / 200));
  return `${min} min de leitura`;
}

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setLoading(true);
      const out = await getAllPosts();
      setPosts(Array.isArray(out) ? out : []);
    } catch (e) {
      console.error(e);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const featured = useMemo(() => {
    if (!posts?.length) return null;
    // primeiro da lista (mais recente)
    return posts[0];
  }, [posts]);

  const rest = useMemo(() => {
    if (!posts?.length) return [];
    return posts.slice(1);
  }, [posts]);

  return (
    <section className="relative overflow-hidden">
      <Helmet>
        <title>Blog sobre contratos prontos e assinatura digital | ISigna</title>
        <meta
          name="description"
          content="Conteúdos práticos sobre contratos, assinatura digital, modelos jurídicos e validade legal."
        />
      </Helmet>

      {/* fundo dark premium */}
      <div className="absolute inset-0 -z-10 bg-slate-950" />
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-48 left-1/2 h-[680px] w-[680px] -translate-x-1/2 rounded-full bg-amber-500/14 blur-3xl" />
        <div className="absolute -bottom-64 right-0 h-[680px] w-[680px] rounded-full bg-slate-800/55 blur-3xl" />
        <div className="absolute -bottom-40 left-0 h-[520px] w-[520px] rounded-full bg-white/5 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
        {/* header */}
        <div className="grid gap-10 md:grid-cols-2 md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-xs text-amber-200">
              <span className="inline-flex h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.55)]" />
              Conteúdos novos toda semana
            </div>

            <h1 className="mt-4 text-4xl md:text-5xl font-semibold tracking-tight text-white">
              Conteúdos sobre contratos e assinatura digital
            </h1>

            <p className="mt-4 text-slate-300 leading-relaxed">
              Guias práticos, explicações jurídicas simples e modelos usados no dia a dia.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200">
                Contratos
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200">
                Assinatura eletrônica
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200">
                Validade jurídica
              </span>
            </div>
          </div>

          {/* mini-cta */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/15 ring-1 ring-amber-400/20">
                <Sparkles className="text-amber-300" size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Quer criar contratos em minutos?
                </p>
                <p className="mt-1 text-sm text-slate-300">
                  Use modelos prontos, edite campos e assine online.
                </p>
                <Link
                  to="/app"
                  className="inline-flex mt-4 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-300 transition"
                >
                  Criar contrato agora
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* featured */}
        <div className="mt-12">
          {loading ? (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-slate-300">
              Carregando posts…
            </div>
          ) : !featured ? (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-slate-300">
              Nenhum post publicado ainda.
            </div>
          ) : (
            <Link to={`/blog/${featured.slug}`} className="block">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="
                  group overflow-hidden rounded-3xl border border-white/10 bg-white/5
                  hover:border-amber-400/25 hover:bg-white/7 transition
                "
              >
                {/* Capa */}
                {featured.coverImageUrl ? (
                  <div className="relative h-[260px] overflow-hidden">
                    <img
                      src={featured.coverImageUrl}
                      alt={featured.title}
                      className="h-full w-full object-cover opacity-90 group-hover:opacity-100 transition"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
                  </div>
                ) : (
                  <div className="relative h-[260px] bg-slate-950/35">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/8 via-white/2 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
                  </div>
                )}

                <div className="p-7">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs text-amber-200">
                      <FileText size={14} />
                      Destaque
                    </span>
                    <span className="text-xs text-slate-400">
                      {safeDateBR(featured.date)}
                    </span>
                  </div>

                  <h2 className="mt-3 text-2xl md:text-3xl font-semibold tracking-tight text-white">
                    {featured.title}
                  </h2>

                  <p className="mt-3 text-slate-300">
                    {featured.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      {readTimeFromMarkdown(featured.content || "")}
                    </span>
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-amber-300">
                      Ler artigo <ArrowRight size={16} />
                    </span>
                  </div>
                </div>
              </motion.div>
            </Link>
          )}
        </div>

        {/* grid */}
        {!loading && rest.length > 0 && (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {rest.map((post, i) => (
              <motion.div
                key={post.slug}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: i * 0.03 }}
                viewport={{ once: true }}
                className="
                  group overflow-hidden rounded-3xl border border-white/10 bg-white/5
                  hover:border-amber-400/25 hover:bg-white/7 transition
                "
              >
                <Link to={`/blog/${post.slug}`} className="block">
                  {/* thumb */}
                  {post.coverImageUrl ? (
                    <div className="h-44 overflow-hidden">
                      <img
                        src={post.coverImageUrl}
                        alt={post.title}
                        className="h-full w-full object-cover opacity-90 group-hover:opacity-100 transition"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="h-44 bg-slate-950/35">
                      <div className="h-full w-full bg-gradient-to-br from-white/8 via-white/2 to-transparent" />
                    </div>
                  )}

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-400">
                        {safeDateBR(post.date)}
                      </span>
                      <span className="text-xs text-slate-400">
                        {readTimeFromMarkdown(post.content || "")}
                      </span>
                    </div>

                    <h3 className="mt-2 text-lg font-semibold text-white">
                      {post.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-300 line-clamp-3">
                      {post.description}
                    </p>

                    <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-amber-300">
                      Ler artigo <ArrowRight size={16} />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
