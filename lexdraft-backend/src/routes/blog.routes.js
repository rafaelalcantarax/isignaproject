const express = require("express");
const router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// ✅ middleware de auth (PLUGUE seu JWT aqui depois)
function requireAuth(req, res, next) {
  // Exemplo:
  // if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  return next();
}

function onlySlug(s = "") {
  return String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80);
}

function normalizeStatus(v) {
  const s = String(v || "").toUpperCase();
  return s === "PUBLISHED" ? "PUBLISHED" : s === "DRAFT" ? "DRAFT" : null;
}

/** =========================
 *  PUBLIC (sem login)
 *  ========================= */
router.get("/public/blog", async (req, res) => {
  try {
    const posts = await prisma.blogPost.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        coverImageUrl: true,
        keywords: true,
        publishedAt: true,
        createdAt: true,
      },
    });

    const out = posts.map((p) => ({
      ...p,
      date: p.publishedAt || p.createdAt,
    }));

    return res.json(out);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Erro ao listar posts" });
  }
});

router.get("/public/blog/:slug", async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim();
    if (!slug) return res.status(400).json({ message: "Slug inválido" });

    const post = await prisma.blogPost.findFirst({
      where: { slug, status: "PUBLISHED" },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        contentMd: true,
        coverImageUrl: true,
        keywords: true,
        publishedAt: true,
        createdAt: true,
      },
    });

    if (!post) return res.status(404).json({ message: "Post não encontrado" });

    return res.json({
      data: {
        id: post.id,
        title: post.title,
        description: post.description,
        date: post.publishedAt || post.createdAt,
        slug: post.slug,
        keywords: post.keywords,
        cover_image_url: post.coverImageUrl,
      },
      content: post.contentMd,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Erro ao buscar post" });
  }
});

/** =========================
 *  ADMIN (com login)
 *  ========================= */

// Lista (admin)
router.get("/admin/blog", requireAuth, async (req, res) => {
  try {
    const posts = await prisma.blogPost.findMany({
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        status: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.json(posts);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Erro ao listar posts (admin)" });
  }
});

// ✅ Buscar 1 post completo (admin) — (FALTAVA)
router.get("/admin/blog/:id", requireAuth, async (req, res) => {
  try {
    const id = String(req.params.id || "").trim();
    if (!id) return res.status(400).json({ message: "ID inválido" });

    const post = await prisma.blogPost.findUnique({
      where: { id },
    });

    if (!post) return res.status(404).json({ message: "Post não encontrado" });

    return res.json(post);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Erro ao buscar post (admin)" });
  }
});

// Criar (admin)
router.post("/admin/blog", requireAuth, async (req, res) => {
  try {
    const {
      title,
      description,
      slug,
      content_md,
      cover_image_url,
      keywords,
      status,
    } = req.body || {};

    if (!title || !content_md) {
      return res.status(400).json({ message: "Título e conteúdo são obrigatórios" });
    }

    const finalSlug = onlySlug(slug || title);
    if (!finalSlug) return res.status(400).json({ message: "Slug inválido" });

    const normalizedStatus = normalizeStatus(status) || "DRAFT";

    const created = await prisma.blogPost.create({
      data: {
        title: String(title),
        description: description ? String(description) : null,
        slug: finalSlug,
        contentMd: String(content_md),
        coverImageUrl: cover_image_url ? String(cover_image_url) : null,
        keywords: keywords ? String(keywords) : null,
        status: normalizedStatus,
        publishedAt: normalizedStatus === "PUBLISHED" ? new Date() : null,
      },
    });

    return res.json(created);
  } catch (e) {
    if (String(e?.code) === "P2002") {
      return res.status(409).json({ message: "Slug já existe" });
    }
    console.error(e);
    return res.status(500).json({ message: "Erro ao criar post" });
  }
});

// Atualizar (admin)
router.put("/admin/blog/:id", requireAuth, async (req, res) => {
  try {
    const id = String(req.params.id || "").trim();
    if (!id) return res.status(400).json({ message: "ID inválido" });

    const {
      title,
      description,
      slug,
      content_md,
      cover_image_url,
      keywords,
      status,
    } = req.body || {};

    const data = {};

    if (title != null) data.title = String(title);
    if (description !== undefined) data.description = description ? String(description) : null;

    if (slug != null) {
      const finalSlug = onlySlug(slug);
      if (!finalSlug) return res.status(400).json({ message: "Slug inválido" });
      data.slug = finalSlug;
    }

    if (content_md != null) data.contentMd = String(content_md);
    if (cover_image_url !== undefined) data.coverImageUrl = cover_image_url ? String(cover_image_url) : null;
    if (keywords !== undefined) data.keywords = keywords ? String(keywords) : null;

    const normalizedStatus = normalizeStatus(status);
    if (normalizedStatus === "PUBLISHED") {
      data.status = "PUBLISHED";
      data.publishedAt = new Date();
    } else if (normalizedStatus === "DRAFT") {
      data.status = "DRAFT";
      data.publishedAt = null;
    }

    // `@updatedAt` já atualiza, mas manter isso não quebra:
    data.updatedAt = new Date();

    const updated = await prisma.blogPost.update({
      where: { id },
      data,
    });

    return res.json(updated);
  } catch (e) {
    if (String(e?.code) === "P2002") {
      return res.status(409).json({ message: "Slug já existe" });
    }
    console.error(e);
    return res.status(500).json({ message: "Erro ao atualizar post" });
  }
});

// ✅ Delete (admin) — opcional mas muito útil
router.delete("/admin/blog/:id", requireAuth, async (req, res) => {
  try {
    const id = String(req.params.id || "").trim();
    if (!id) return res.status(400).json({ message: "ID inválido" });

    await prisma.blogPost.delete({ where: { id } });
    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Erro ao excluir post" });
  }
});

module.exports = router;
