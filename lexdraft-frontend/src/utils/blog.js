import { api } from "../services/api";
import fm from "front-matter";

/**
 * ✅ IMPORTANTE:
 * Seu backend está respondendo em /api/...
 * então as rotas públicas reais são:
 * - GET  /api/public/blog
 * - GET  /api/public/blog/:slug
 */
const PUBLIC_BASE = "/api/public/blog";

/**
 * Fallback local (Vite glob)
 * - usado APENAS se o backend não responder ou não tiver posts
 */
const modules = import.meta.glob("/src/content/blog/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

function normalizePostFromBackend(p = {}) {
  // cobre os 2 formatos (snake e camel)
  const cover =
    p.coverImageUrl ||
    p.cover_image_url ||
    p.cover_image ||
    p.cover ||
    null;

  return {
    id: p.id,
    slug: p.slug,
    title: p.title || "",
    description: p.description || "",
    keywords: p.keywords || "",
    coverImageUrl: cover, // ✅ padronizado pro frontend
    date: p.date || p.publishedAt || p.createdAt || null,
    // caso você use em algum lugar:
    status: p.status,
    publishedAt: p.publishedAt,
    createdAt: p.createdAt,
  };
}

function normalizePostDetailFromBackend(payload = {}) {
  // seu endpoint /public/blog/:slug retorna { data: {...}, content: "..." }
  const data = payload?.data || {};
  const cover =
    data.coverImageUrl ||
    data.cover_image_url ||
    data.cover_image ||
    data.cover ||
    null;

  return {
    data: {
      ...data,
      coverImageUrl: cover, // ✅ padronizado pro BlogPost.jsx
    },
    content: payload?.content || "",
  };
}

function getAllPostsFromLocal() {
  const entries = Object.entries(modules);
  if (!entries.length) return [];

  return entries
    .map(([path, raw]) => {
      if (typeof raw !== "string") return null;

      const parsed = fm(raw);
      const attrs = parsed.attributes || {};

      const cover =
        attrs.cover_image_url ||
        attrs.coverImageUrl ||
        attrs.cover ||
        null;

      return {
        slug: attrs.slug || path.split("/").pop().replace(".md", ""),
        title: attrs.title || "",
        description: attrs.description || "",
        date: attrs.date || "",
        keywords: attrs.keywords || "",
        coverImageUrl: cover, // ✅ padronizado
      };
    })
    .filter(Boolean)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function getPostBySlugFromLocal(slug) {
  const entry = Object.entries(modules).find(([path]) =>
    path.endsWith(`/${slug}.md`)
  );
  if (!entry) return null;

  const [, raw] = entry;
  if (typeof raw !== "string") return null;

  const parsed = fm(raw);
  const attrs = parsed.attributes || {};

  const cover =
    attrs.cover_image_url ||
    attrs.coverImageUrl ||
    attrs.cover ||
    null;

  return {
    data: {
      ...attrs,
      coverImageUrl: cover, // ✅ padronizado
    },
    content: parsed.body || "",
  };
}

/**
 * ✅ Fonte principal: BACKEND
 * GET /api/public/blog
 */
export async function getAllPosts() {
  try {
    const res = await api.get(PUBLIC_BASE);
    const data = Array.isArray(res.data) ? res.data : [];

    // se backend respondeu mas ainda não tem posts, cai pro local
    if (!data.length) return getAllPostsFromLocal();

    return data
      .map(normalizePostFromBackend)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  } catch (err) {
    console.warn(
      "⚠️ Backend do blog indisponível. Usando fallback local (.md).",
      err
    );
    return getAllPostsFromLocal();
  }
}

/**
 * ✅ Fonte principal: BACKEND
 * GET /api/public/blog/:slug
 */
export async function getPostBySlug(slug) {
  if (!slug) return null;

  try {
    const res = await api.get(`${PUBLIC_BASE}/${slug}`);

    if (res.data) {
      // normaliza para sempre ter data.coverImageUrl
      return normalizePostDetailFromBackend(res.data);
    }

    return getPostBySlugFromLocal(slug);
  } catch (err) {
    console.warn(
      "⚠️ Backend do blog indisponível. Usando fallback local (.md).",
      err
    );
    return getPostBySlugFromLocal(slug);
  }
}
