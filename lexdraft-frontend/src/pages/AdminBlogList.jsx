import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Pencil, Globe, EyeOff, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { api } from "../services/api";
import toast from "react-hot-toast";
import "../index.css";


const moneyDate = (d) => {
  try {
    return new Date(d).toLocaleString("pt-BR");
  } catch {
    return "";
  }
};

export default function AdminBlogList() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((p) => {
      const t = `${p.title || ""} ${p.slug || ""} ${p.status || ""}`.toLowerCase();
      return t.includes(q);
    });
  }, [posts, search]);

  async function fetchPosts() {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/blog")
      setPosts(res.data || []);
    } catch (e) {
      console.error(e);
      toast.error("Erro ao carregar posts");
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPosts();
  }, []);

  async function setStatus(id, status) {
    try {
      await api.put(`/api/admin/blog/${id}`, { status })
      toast.success(status === "PUBLISHED" ? "Publicado!" : "Voltou para rascunho");
      fetchPosts();
    } catch (e) {
      console.error(e);
      toast.error("Erro ao atualizar status");
    }
  }

  return (
    <section className="relative py-10 px-4">
      {/* bg */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[620px] w-[620px] -translate-x-1/2 rounded-full bg-amber-500/14 blur-3xl" />
        <div className="absolute -bottom-60 right-0 h-[620px] w-[620px] rounded-full bg-slate-800/60 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl">
        {/* header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-white">
              Blog (Admin)
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Crie e publique posts sem redeploy.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por título, slug ou status..."
              className="w-full sm:w-[320px] rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-amber-400/25"
            />

            <button
              onClick={fetchPosts}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
              type="button"
            >
              <RefreshCw size={16} />
              Atualizar
            </button>

            <Link
              to="/app/blog/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-amber-300 transition"
            >
              <Plus size={16} />
              Novo post
            </Link>
          </div>
        </div>

        {/* table/cards */}
        <div className="mt-8 grid gap-4">
          {loading && (
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 text-slate-300">
              Carregando…
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 text-slate-300">
              Nenhum post encontrado.
            </div>
          )}

          {!loading &&
            filtered.map((p, idx) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.03 }}
                className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 backdrop-blur"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="text-white font-semibold truncate max-w-[680px]">
                        {p.title || "(sem título)"}
                      </div>

                      <span
                        className={[
                          "text-xs rounded-full px-2 py-1 border",
                          p.status === "PUBLISHED"
                            ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-200"
                            : "border-amber-400/25 bg-amber-400/10 text-amber-200",
                        ].join(" ")}
                      >
                        {p.status}
                      </span>
                    </div>

                    <div className="mt-1 text-xs text-slate-400">
                      /blog/{p.slug} • atualizado {moneyDate(p.updatedAt)}
                      {p.publishedAt ? ` • publicado ${moneyDate(p.publishedAt)}` : ""}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => navigate(`/app/blog/edit/${p.id}`)}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 transition"
                      type="button"
                    >
                      <Pencil size={16} />
                      Editar
                    </button>

                    {p.status === "PUBLISHED" ? (
                      <button
                        onClick={() => setStatus(p.id, "DRAFT")}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 transition"
                        type="button"
                      >
                        <EyeOff size={16} />
                        Despublicar
                      </button>
                    ) : (
                      <button
                        onClick={() => setStatus(p.id, "PUBLISHED")}
                        className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-300 transition"
                        type="button"
                      >
                        <Globe size={16} />
                        Publicar
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
        </div>
      </div>
    </section>
  );
}
