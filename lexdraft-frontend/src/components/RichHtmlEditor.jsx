// src/components/RichHtmlEditor.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  useEditor,
  EditorContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Node, mergeAttributes } from "@tiptap/core";

import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { Link } from "@tiptap/extension-link";
import { TextAlign } from "@tiptap/extension-text-align";
import { Underline } from "@tiptap/extension-underline";
import { FontFamily } from "@tiptap/extension-font-family";
import { Highlight } from "@tiptap/extension-highlight";

import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableCell } from "@tiptap/extension-table-cell";

import { Image } from "@tiptap/extension-image";
import { Plugin } from "prosemirror-state";

/**
 * ============================
 * ✅ FontSize via TextStyle attribute
 * ============================
 */
const FontSize = TextStyle.extend({
  addAttributes() {
    return {
      ...(this.parent?.() || {}),
      fontSize: {
        default: null,
        parseHTML: (element) =>
          element.style.fontSize?.replace(/['"]/g, "") || null,
        renderHTML: (attributes) => {
          if (!attributes.fontSize) return {};
          return { style: `font-size: ${attributes.fontSize}` };
        },
      },
    };
  },
});

/**
 * ============================
 * ✅ Helpers: IF blocks
 * ({{#if X}}...{{/if}}) <-> <ld-if data-ld-if="X">...</ld-if>
 * ============================
 * Observações:
 * - Aceita também [#if cond] e [/if] (compat).
 * - Fecha sempre em </ld-if> (é isso que o TipTap vai parsear)
 */
function templateIfToTokenHtml(html) {
  const s = String(html || "");

  return s
    // {{#if cond}} -> <ld-if data-ld-if="cond">
    .replace(/{{\s*#if\s+([A-Za-z0-9_]{1,80})\s*}}/g, (_m, cond) => {
      return `<ld-if data-ld-if="${cond}">`;
    })
    // [#if cond] -> <ld-if data-ld-if="cond">
    .replace(/\[#if\s+([A-Za-z0-9_]{1,80})\s*\]/g, (_m, cond) => {
      return `<ld-if data-ld-if="${cond}">`;
    })
    // {{/if}} -> </ld-if>
    .replace(/{{\s*\/if\s*}}/g, "</ld-if>")
    // [/if] -> </ld-if>
    .replace(/\[\/if\s*\]/g, "</ld-if>");
}

function tokenHtmlToTemplateIf(html) {
  const s = String(html || "");

  // <ld-if data-ld-if="cond"> -> {{#if cond}}
  // </ld-if>                 -> {{/if}}
  return s
    .replace(
      /<ld-if\b[^>]*data-ld-if="([^"]+)"[^>]*>/g,
      (_full, cond) => `{{#if ${String(cond || "").trim()}}}`
    )
    .replace(/<\/ld-if>/g, "{{/if}}");
}

/**
 * ============================
 * ✅ Helpers: converter variáveis
 * {{var}} <-> <span data-ldvar ...>{{var}}</span>
 * ============================
 */
function htmlWithVarsToTokenHtml(html) {
  const s = String(html || "");
  return s.replace(/{{\s*([A-Za-z0-9_]{1,80})\s*}}/g, (_m, key) => {
    return `<span data-ldvar="1" data-ldvar-name="${key}">{{${key}}}</span>`;
  });
}

function tokenHtmlToPlainVars(html) {
  const s = String(html || "");

  return s.replace(
    /<span[^>]*data-ldvar="1"[^>]*>[\s\S]*?<\/span>/g,
    (full) => {
      const nameAttr = /data-ldvar-name="([^"]+)"/.exec(full)?.[1] || "";
      const inner = full
        .replace(/<[^>]*>/g, "")
        .replace(/{{|}}/g, "")
        .replace(/\u200B/g, "")
        .replace(/&nbsp;/gi, " ")
        .trim();

      const key = (nameAttr || inner).trim();
      return key ? `{{${key}}}` : "{{__MISSING_KEY__}}";
    }
  );
}

/**
 * ============================
 * ✅ Pipeline final (entrada -> editor tokens)
 * ============================
 */
function templateToEditorHtml(html) {
  const withIf = templateIfToTokenHtml(html);
  return htmlWithVarsToTokenHtml(withIf);
}

/**
 * ============================
 * ✅ Pipeline final (editor -> saída template)
 * ============================
 */
function editorHtmlToTemplate(html) {
  const withVars = tokenHtmlToPlainVars(html);
  return tokenHtmlToTemplateIf(withVars);
}

/**
 * ============================
 * ✅ VariableNode + NodeView
 * ============================
 */
const VariableNode = Node.create({
  name: "ldVar",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      name: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-ldvar-name") || "",
        renderHTML: (attrs) => ({ "data-ldvar-name": attrs.name }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-ldvar="1"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    const name = HTMLAttributes["data-ldvar-name"] || "";
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-ldvar": "1",
        class: "ld-var-pill",
      }),
      `{{${name}}}`,
    ];
  },

  renderText({ node }) {
    return `{{${node.attrs.name}}}`;
  },

  addNodeView() {
    return ReactNodeViewRenderer(LdVarView);
  },

  addProseMirrorPlugins() {
    const validKey = (k) => /^[A-Za-z0-9_]{1,80}$/.test(k);

    return [
      new Plugin({
        props: {
          handleTextInput(view, _from, _to, text) {
            if (text !== " ") return false;

            const { state } = view;
            const $from = state.selection.$from;

            const start = Math.max(0, $from.pos - 240);
            const before = state.doc.textBetween(start, $from.pos, "\n", "\n");

            const m = before.match(/{{([A-Za-z0-9_]{1,80})}}$/);
            if (!m) return false;

            const key = m[1];
            if (!validKey(key)) return false;

            const matchLen = m[0].length;
            const fromPos = $from.pos - matchLen;

            const tr = state.tr.replaceWith(
              fromPos,
              $from.pos,
              state.schema.nodes.ldVar.create({ name: key })
            );

            view.dispatch(tr);
            view.dispatch(view.state.tr.insertText(" "));
            return true;
          },

          handleKeyDown(view, event) {
            if (event.key !== "Enter") return false;

            const { state } = view;
            const $from = state.selection.$from;

            const start = Math.max(0, $from.pos - 240);
            const before = state.doc.textBetween(start, $from.pos, "\n", "\n");

            const m = before.match(/{{([A-Za-z0-9_]{1,80})}}$/);
            if (!m) return false;

            const key = m[1];
            if (!validKey(key)) return false;

            const matchLen = m[0].length;
            const fromPos = $from.pos - matchLen;

            const tr = state.tr.replaceWith(
              fromPos,
              $from.pos,
              state.schema.nodes.ldVar.create({ name: key })
            );

            view.dispatch(tr);
            return false;
          },
        },
      }),
    ];
  },
});

/**
 * ============================
 * ✅ IF Node (wrapper estável no TipTap)
 * - tag: <ld-if data-ld-if="cond"> ... </ld-if>
 * ============================
 */
const IfBlockNode = Node.create({
  name: "ldIf",
  group: "block",
  content: "block*",
  defining: true,

  addAttributes() {
    return {
      cond: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-ld-if") || "",
        renderHTML: (attrs) => ({ "data-ld-if": attrs.cond || "" }),
      },
    };
  },

  parseHTML() {
    return [{ tag: "ld-if[data-ld-if]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "ld-if",
      mergeAttributes(HTMLAttributes, {
        class: "ld-if-block",
      }),
      0,
    ];
  },
});

/**
 * ✅ Modal para renomear variável
 */
function RenameVarModal({ open, initial, onClose, onSave }) {
  const [val, setVal] = useState(initial || "");
  const [err, setErr] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setVal(initial || "");
    setErr("");
    setTimeout(() => inputRef.current?.focus?.(), 0);
  }, [open, initial]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === "Enter") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, val]);

  const handleSave = () => {
    const clean = String(val || "").trim();
    if (!/^[A-Za-z0-9_]{1,80}$/.test(clean)) {
      setErr("Use apenas letras, números e _ (ex: outorgante_nome).");
      return;
    }
    onSave?.(clean);
  };

  if (!open) return null;

  return (
    <div
      className="ld-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="ld-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="ld-modal-title">Editar variável</div>
        <div className="ld-modal-sub">
          Renomeie mantendo o padrão <b>snake_case</b>.
        </div>

        <label className="ld-modal-label">Nome da variável</label>
        <input
          ref={inputRef}
          className={"ld-modal-input " + (err ? "ld-modal-input-err" : "")}
          value={val}
          onChange={(e) => {
            setVal(e.target.value);
            if (err) setErr("");
          }}
          placeholder="ex: outorgante_nacionalidade"
        />

        {err && <div className="ld-modal-error">{err}</div>}

        <div className="ld-modal-actions">
          <button type="button" className="ld-btn" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            className="ld-btn ld-btn-primary"
            onClick={handleSave}
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}

function LdVarView({ node, editor, getPos, updateAttributes }) {
  const name = node?.attrs?.name || "";
  const [open, setOpen] = useState(false);

  const onDelete = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const pos = typeof getPos === "function" ? getPos() : null;
    if (pos == null) return;
    editor
      .chain()
      .focus()
      .deleteRange({ from: pos, to: pos + node.nodeSize })
      .run();
  };

  return (
    <>
      <NodeViewWrapper
        as="span"
        className="ld-var-pill"
        data-ldvar="1"
        data-ldvar-name={name}
        title="Duplo clique para editar"
        onDoubleClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
      >
        <span className="ld-var-pill-text">{`{{${name}}}`}</span>

        <button
          type="button"
          className="ld-var-pill-x"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onDelete}
          title="Remover"
          aria-label="Remover variável"
        >
          ×
        </button>
      </NodeViewWrapper>

      <RenameVarModal
        open={open}
        initial={name}
        onClose={() => setOpen(false)}
        onSave={(clean) => {
          updateAttributes({ name: clean });
          setOpen(false);
        }}
      />
    </>
  );
}

function Btn({ active, onClick, children, title }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={
        "h-9 px-3 rounded-lg border text-[13px] font-extrabold transition " +
        (active
          ? "bg-slate-900 text-white border-slate-900"
          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50")
      }
    >
      {children}
    </button>
  );
}

function Sel({ value, onChange, children, title }) {
  return (
    <select
      title={title}
      value={value}
      onChange={onChange}
      className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-extrabold text-slate-700"
    >
      {children}
    </select>
  );
}

async function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Falha ao ler arquivo"));
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(file);
  });
}

/**
 * ✅ Props:
 * - activeIf: { [condName]: boolean } | null
 */
export default function RichHtmlEditor({ value, onChange, activeIf = null }) {
  const lastEmittedRef = useRef(value || "");
  const [font, setFont] = useState("Arial");
  const [size, setSize] = useState("12pt");

  // ✅ evita flushSync warning virar spam + evita setState em render
  const emitRef = useRef({ t: 0, last: "" });
  const emitChange = (template) => {
    emitRef.current.last = template;
    if (emitRef.current.t) cancelAnimationFrame(emitRef.current.t);
    emitRef.current.t = requestAnimationFrame(() => {
      onChange?.(emitRef.current.last);
    });
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      TextStyle,
      FontSize,
      Color,
      Underline,
      FontFamily,
      Highlight,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Link.configure({ openOnClick: false, autolink: true, linkOnPaste: true }),

      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,

      Image.configure({
        inline: false,
        allowBase64: true,
      }),

      IfBlockNode,
      VariableNode,
    ],
    content: templateToEditorHtml(value || ""),
    editorProps: {
      attributes: {
        class: "ld-tiptap-editor",
        spellcheck: "false",
      },
    },
    onUpdate({ editor }) {
      const html = editor.getHTML();
      const template = editorHtmlToTemplate(html);

      lastEmittedRef.current = template;
      emitChange(template);
    },
  });

  // ✅ aplica entrada externa sem loop
  useEffect(() => {
    if (!editor) return;
    const incoming = value || "";
    if (incoming === lastEmittedRef.current) return;

    editor.commands.setContent(templateToEditorHtml(incoming), false);
    lastEmittedRef.current = incoming;
  }, [value, editor]);

  // ✅ toggle dos IFs sem reescrever conteúdo do editor
  const activeIfKey = useMemo(() => {
    if (!activeIf) return "";
    const keys = Object.keys(activeIf).sort();
    return keys.map((k) => `${k}:${activeIf[k] ? 1 : 0}`).join("|");
  }, [activeIf]);

  useEffect(() => {
    if (!editor) return;

    const root = editor.view.dom;

    // se não passar activeIf, não escondemos nada (mostra tudo)
    if (!activeIf) {
      root.querySelectorAll("ld-if[data-ld-if]").forEach((el) => {
        el.classList.remove("ld-if-hidden");
      });
      return;
    }

    root.querySelectorAll("ld-if[data-ld-if]").forEach((el) => {
      const cond = el.getAttribute("data-ld-if") || "";
      const isOn = !!activeIf[cond];
      el.classList.toggle("ld-if-hidden", !isOn);
    });
  }, [editor, activeIfKey, activeIf]);

  const css = useMemo(
    () => `
      .ld-tiptap-wrap{
        border: 1px solid rgb(226 232 240);
        border-radius: 16px;
        overflow: hidden;
        background: white;
      }
      .ld-tiptap-toolbar{
        display:flex;
        flex-wrap: wrap;
        gap:8px;
        align-items:center;
        padding:10px 12px;
        border-bottom: 1px solid rgb(226 232 240);
        background: white;
      }
      .ld-tiptap-editor{
        min-height: 560px;
        padding: 18px;
        line-height: 1.7;
        font-size: 15px;
        outline: none;
      }
      .ld-tiptap-editor p{ margin: 0 0 10px 0; }
      .ld-tiptap-editor h1{ font-size: 26px; font-weight: 900; margin: 12px 0; }
      .ld-tiptap-editor h2{ font-size: 20px; font-weight: 900; margin: 10px 0; }
      .ld-tiptap-editor h3{ font-size: 16px; font-weight: 900; margin: 10px 0; }
      .ld-tiptap-editor ul, .ld-tiptap-editor ol{ padding-left: 22px; margin: 8px 0; }
      .ld-tiptap-editor a{ color: rgb(37 99 235); text-decoration: underline; }
      .ld-tiptap-editor img{ max-width: 100%; height: auto; border-radius: 10px; }

      /* ✅ IF wrapper */
      ld-if.ld-if-block{ display: block; }
      ld-if.ld-if-hidden{ display: none !important; }

      .ld-var-pill{
        background: rgba(249, 115, 22, 0.12);
        border: 1px dashed rgba(249, 115, 22, 0.35);
        color: rgb(234, 88, 12);
        padding: 2px 6px;
        border-radius: 10px;
        font-weight: 900;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        line-height: 1;
        white-space: nowrap;
        user-select: none;
      }
      .ld-var-pill-text{ user-select: all; }
      .ld-var-pill-x{
        width: 18px;
        height: 18px;
        border-radius: 999px;
        border: 1px solid rgba(249, 115, 22, 0.25);
        background: rgba(255,255,255,0.7);
        color: rgb(234, 88, 12);
        font-weight: 900;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
        cursor: pointer;
        opacity: .85;
      }
      .ld-var-pill-x:hover{
        opacity: 1;
        background: rgba(255,255,255,0.95);
      }

      .ProseMirror-selectednode{
        outline: 2px solid rgba(249,115,22,.45);
        outline-offset: 2px;
        border-radius: 10px;
      }

      table{ border-collapse: collapse; width: 100%; }
      td, th{ border: 1px solid rgb(226 232 240); padding: 8px; vertical-align: top; }
      th{ background: rgb(248 250 252); font-weight: 900; }

      /* ✅ Modal bonito */
      .ld-modal-backdrop{
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.45);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        z-index: 9999;
      }
      .ld-modal{
        width: 100%;
        max-width: 520px;
        background: white;
        border-radius: 18px;
        border: 1px solid rgba(226,232,240,.9);
        box-shadow: 0 20px 60px rgba(0,0,0,.20);
        padding: 18px;
      }
      .ld-modal-title{
        font-weight: 900;
        color: rgb(15, 23, 42);
        font-size: 16px;
      }
      .ld-modal-sub{
        margin-top: 4px;
        font-size: 12px;
        color: rgb(100,116,139);
      }
      .ld-modal-label{
        margin-top: 14px;
        display: block;
        font-size: 12px;
        font-weight: 900;
        color: rgb(51,65,85);
      }
      .ld-modal-input{
        margin-top: 6px;
        width: 100%;
        height: 42px;
        border-radius: 12px;
        border: 1px solid rgb(226,232,240);
        padding: 0 12px;
        font-weight: 700;
        outline: none;
      }
      .ld-modal-input:focus{
        border-color: rgba(249,115,22,.55);
        box-shadow: 0 0 0 4px rgba(249,115,22,.14);
      }
      .ld-modal-input-err{ border-color: rgba(239,68,68,.55); }
      .ld-modal-error{
        margin-top: 8px;
        font-size: 12px;
        color: rgb(220,38,38);
        font-weight: 800;
      }
      .ld-modal-actions{
        margin-top: 16px;
        display: flex;
        justify-content: flex-end;
        gap: 10px;
      }
      .ld-btn{
        height: 40px;
        border-radius: 12px;
        padding: 0 14px;
        border: 1px solid rgb(226,232,240);
        background: white;
        font-weight: 900;
        color: rgb(51,65,85);
      }
      .ld-btn:hover{ background: rgb(248,250,252); }
      .ld-btn-primary{
        border-color: rgb(15,23,42);
        background: rgb(15,23,42);
        color: white;
      }
      .ld-btn-primary:hover{ opacity: .92; }
    `,
    []
  );

  const setLink = () => {
    if (!editor) return;
    const prev = editor.getAttributes("link").href || "";
    const url = window.prompt("Cole o link:", prev);
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const applyFont = (family) => {
    setFont(family);
    editor?.chain().focus().setFontFamily(family).run();
  };

  const applySize = (pt) => {
    setSize(pt);
    const v = pt.endsWith("pt") ? pt : `${pt}pt`;
    editor?.chain().focus().setMark("textStyle", { fontSize: v }).run();
  };

  const insertImageUrl = () => {
    if (!editor) return;
    const url = window.prompt("URL da imagem (https://...):");
    if (!url || !url.trim()) return;
    editor.chain().focus().setImage({ src: url.trim() }).run();
  };

  const uploadLocalImage = async () => {
    if (!editor) return;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await fileToDataUrl(file);
        editor.chain().focus().setImage({ src: dataUrl }).run();
      } catch {
        alert("Falha ao inserir imagem.");
      }
    };
    input.click();
  };

  if (!editor) {
    return (
      <div className="ld-tiptap-wrap">
        <style>{css}</style>
        <div className="p-4 text-slate-500">Carregando editor...</div>
      </div>
    );
  }

  return (
    <div className="ld-tiptap-wrap">
      <style>{css}</style>

      <div className="ld-tiptap-toolbar">
        <Btn
          title="Desfazer"
          active={false}
          onClick={() => editor.chain().focus().undo().run()}
        >
          ↶
        </Btn>
        <Btn
          title="Refazer"
          active={false}
          onClick={() => editor.chain().focus().redo().run()}
        >
          ↷
        </Btn>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <Btn
          title="H1"
          active={editor.isActive("heading", { level: 1 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        >
          H1
        </Btn>
        <Btn
          title="H2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </Btn>
        <Btn
          title="H3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          H3
        </Btn>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <Sel title="Fonte" value={font} onChange={(e) => applyFont(e.target.value)}>
          {["Arial", "Times New Roman", "Georgia", "Verdana", "Tahoma", "Trebuchet MS"].map(
            (f) => (
              <option key={f} value={f}>
                {f}
              </option>
            )
          )}
        </Sel>

        <Sel
          title="Tamanho"
          value={size}
          onChange={(e) => applySize(e.target.value)}
        >
          {["10pt", "11pt", "12pt", "14pt", "16pt", "18pt", "24pt", "32pt"].map(
            (s) => (
              <option key={s} value={s}>
                {s}
              </option>
            )
          )}
        </Sel>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <Btn
          title="Negrito"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          B
        </Btn>
        <Btn
          title="Itálico"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          I
        </Btn>
        <Btn
          title="Sublinhado"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          U
        </Btn>
        <Btn
          title="Riscado"
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          S
        </Btn>
        <Btn
          title="Marca-texto"
          active={editor.isActive("highlight")}
          onClick={() => editor.chain().focus().toggleHighlight().run()}
        >
          🖍
        </Btn>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <Btn
          title="Esquerda"
          active={editor.isActive({ textAlign: "left" })}
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
        >
          ⟸
        </Btn>
        <Btn
          title="Centro"
          active={editor.isActive({ textAlign: "center" })}
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
        >
          ≡
        </Btn>
        <Btn
          title="Direita"
          active={editor.isActive({ textAlign: "right" })}
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
        >
          ⟹
        </Btn>
        <Btn
          title="Justificar"
          active={editor.isActive({ textAlign: "justify" })}
          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
        >
          ☰
        </Btn>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <Btn
          title="Lista"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          • Lista
        </Btn>
        <Btn
          title="Numerada"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          1.2.3
        </Btn>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <Btn title="Link" active={editor.isActive("link")} onClick={setLink}>
          🔗
        </Btn>

        <Btn title="Inserir imagem por URL" active={false} onClick={insertImageUrl}>
          🖼 URL
        </Btn>
        <Btn title="Upload de imagem (local)" active={false} onClick={uploadLocalImage}>
          ⬆️ Upload
        </Btn>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <Btn
          title="Inserir tabela 3x3"
          active={false}
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
        >
          ⊞ Tabela
        </Btn>
        <Btn
          title="Linha +"
          active={false}
          onClick={() => editor.chain().focus().addRowAfter().run()}
        >
          +Linha
        </Btn>
        <Btn
          title="Coluna +"
          active={false}
          onClick={() => editor.chain().focus().addColumnAfter().run()}
        >
          +Col
        </Btn>
        <Btn
          title="Remover tabela"
          active={false}
          onClick={() => editor.chain().focus().deleteTable().run()}
        >
          ✕Tabela
        </Btn>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}
