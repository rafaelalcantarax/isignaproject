import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import { getPostBySlug } from "../utils/blog";
import { Helmet } from "react-helmet-async";

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);

useEffect(() => {
  getPostBySlug(slug).then(setPost).catch(console.error);
}, [slug]);



  if (!post) return null;

  // SEO
  const seoTitle = `${post.data.title} | ISigna`;
  const seoDescription =
    post.data.description ||
    "Guia prático sobre contratos e assinatura digital.";

  return (
    <section
      className="
        relative py-28 overflow-hidden
        bg-slate-950 text-slate-100
      "
    >
      {/* ================= SEO ================= */}
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        {post.data.keywords && (
          <meta name="keywords" content={post.data.keywords} />
        )}
      </Helmet>

      {/* ================= GLOW BACKGROUND (DARK FIXO) ================= */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-48 left-1/2 h-[620px] w-[620px] -translate-x-1/2 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="absolute -top-24 left-20 h-[420px] w-[420px] rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-48 right-0 h-[620px] w-[620px] rounded-full bg-slate-800/70 blur-3xl" />
      </div>

      <div className="mx-auto max-w-3xl px-4">
        {/* ================= CARD ================= */}
        <div
          className="
            relative rounded-3xl
            border border-white/10
            bg-slate-900/70 backdrop-blur
            shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)]
          "
        >
          <div className="p-8 md:p-10">
            {/* back */}
            <Link
              to="/blog"
              className="
                inline-flex items-center gap-2 text-sm
                text-slate-400 hover:text-amber-400 mb-6
              "
            >
              <ArrowLeft size={16} />
              Voltar para o blog
            </Link>

            {/* title */}
            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="
                text-4xl md:text-5xl font-semibold tracking-tight
                text-white
              "
            >
              {post.data.title}
            </motion.h1>

            <p className="mt-4 text-sm text-slate-400">
              {new Date(post.data.date).toLocaleDateString("pt-BR")}
            </p>

            {/* content */}
        <article
  className="
    prose prose-invert max-w-none mt-10
    prose-p:text-slate-300
    prose-headings:text-white
    prose-strong:text-white
    prose-a:text-amber-400
    prose-a:no-underline hover:prose-a:underline
    blog-article
  "
>
  <ReactMarkdown>{post.content}</ReactMarkdown>
</article>


            {/* CTA */}
            <div className="mt-16 rounded-3xl border border-amber-400/25 bg-amber-400/10 p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/20">
                  <Sparkles className="text-amber-400" />
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Crie esse tipo de contrato em minutos
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    Use modelos prontos, edite campos e assine digitalmente com
                    validade jurídica.
                  </p>

                  <Link
                    to="/app"
                    className="
                      inline-flex mt-4 rounded-xl
                      bg-amber-400 px-5 py-3
                      text-sm font-semibold text-slate-900
                      hover:bg-amber-300 transition
                    "
                  >
                    Criar contrato agora
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* ================= /CARD ================= */}
      </div>
    </section>
  );
}
