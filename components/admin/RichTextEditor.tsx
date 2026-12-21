"use client";

import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { TableKit } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Code, CodeSquare, Highlighter, ImageIcon,
  Indent, Italic, Link2, Link2Off, List, ListChecks, ListOrdered, Minus, Outdent, Palette, Quote, Redo2,
  RemoveFormatting, Strikethrough, Subscript as SubIcon, Superscript as SupIcon, Table as TableIcon,
  Underline as UnderlineIcon, Undo2,
} from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { Select } from "@/components/blog/Select";
import { uploadImage } from "./upload";

const COLORS = ["#1B1713", "#5E5448", "#9C3D1A", "#23382C", "#1D4ED8", "#B91C1C", "#7C3AED"];

export function RichTextEditor({
  initialHtml,
  onChange,
  invalid,
}: {
  initialHtml: string;
  onChange: (html: string) => void;
  invalid?: boolean;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Placeholder.configure({ placeholder: "Start writing your blog here…" }),
      CharacterCount,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Subscript,
      Superscript,
      TaskList,
      TaskItem.configure({ nested: true }),
      Image.configure({ inline: false }),
      TableKit.configure({ table: { resizable: true } }),
    ],
    content: initialHtml,
    editorProps: {
      attributes: {
        class: "blog-content min-h-[420px] px-6 py-5 outline-none",
        "aria-label": "Blog content",
        "aria-multiline": "true",
        role: "textbox",
      },
      handleDrop: (view, event) => {
        const file = event.dataTransfer?.files?.[0];
        if (!file || !file.type.startsWith("image/")) return false;
        event.preventDefault();
        void insertUploaded(file);
        return true;
      },
      handlePaste: (view, event) => {
        const file = event.clipboardData?.files?.[0];
        if (!file || !file.type.startsWith("image/")) return false;
        event.preventDefault();
        void insertUploaded(file);
        return true;
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  const [notice, setNotice] = useState("");

  async function insertUploaded(file: File) {
    if (!editor) return;
    setNotice("Uploading image…");
    try {
      const src = await uploadImage(file);
      const alt = file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ");
      editor.chain().focus().setImage({ src, alt }).run();
      setNotice("");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Upload failed.");
    }
  }

  return (
    <div className={`overflow-hidden rounded-xl border bg-white ${invalid ? "border-red-700" : "border-line"}`}>
      {editor ? <Toolbar editor={editor} onUpload={insertUploaded} setNotice={setNotice} /> : <div className="h-[92px] border-b border-line bg-ivory" />}
      {notice ? (
        <p role="status" className="m-0 border-b border-line bg-cream px-4 py-2 font-sans text-sm">
          {notice}
        </p>
      ) : null}
      <EditorContent editor={editor} />
      {editor ? <Footer editor={editor} /> : null}
    </div>
  );
}

/* --------------------------------------------------------------- toolbar */

function Btn({
  label,
  shortcut,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  shortcut?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={shortcut ? `${label} (${shortcut})` : label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`inline-flex h-9 min-w-9 items-center justify-center px-2 text-ink disabled:opacity-35 ${
        active ? "bg-ink text-ivory" : "hover:bg-cream"
      }`}
    >
      {children}
    </button>
  );
}

const Sep = () => <span aria-hidden="true" className="mx-1 h-6 w-px bg-line" />;

function Toolbar({
  editor,
  onUpload,
  setNotice,
}: {
  editor: Editor;
  onUpload: (f: File) => void;
  setNotice: (s: string) => void;
}) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive("heading", { level: 2 })
        ? "h2"
        : e.isActive("heading", { level: 3 })
          ? "h3"
          : e.isActive("heading", { level: 4 })
            ? "h4"
            : "p",
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      code: e.isActive("code"),
      sub: e.isActive("subscript"),
      sup: e.isActive("superscript"),
      highlight: e.isActive("highlight"),
      link: e.isActive("link"),
      left: e.isActive({ textAlign: "left" }),
      center: e.isActive({ textAlign: "center" }),
      right: e.isActive({ textAlign: "right" }),
      justify: e.isActive({ textAlign: "justify" }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      task: e.isActive("taskList"),
      quote: e.isActive("blockquote"),
      codeBlock: e.isActive("codeBlock"),
      table: e.isActive("table"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
      canSink: e.can().sinkListItem("listItem") || e.can().sinkListItem("taskItem"),
      canLift: e.can().liftListItem("listItem") || e.can().liftListItem("taskItem"),
      color: (e.getAttributes("textStyle").color as string) || "",
    }),
  });

  const fileRef = useRef<HTMLInputElement>(null);
  const [panel, setPanel] = useState<"" | "link" | "image" | "color">("");
  const [linkUrl, setLinkUrl] = useState("");
  const [imgUrl, setImgUrl] = useState("");
  const [imgAlt, setImgAlt] = useState("");

  const c = () => editor.chain().focus();

  function setBlock(v: string) {
    if (v === "p") c().setParagraph().run();
    else c().toggleHeading({ level: Number(v[1]) as 2 | 3 | 4 }).run();
  }

  function openLink() {
    setLinkUrl((editor.getAttributes("link").href as string) || "");
    setPanel(panel === "link" ? "" : "link");
  }

  function applyLink(e: React.FormEvent) {
    e.preventDefault();
    const href = linkUrl.trim();
    if (!href) c().extendMarkRange("link").unsetLink().run();
    else if (editor.state.selection.empty && !s.link) {
      c().insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run();
    } else c().extendMarkRange("link").setLink({ href }).run();
    setPanel("");
  }

  function applyImage(e: React.FormEvent) {
    e.preventDefault();
    if (!/^https?:\/\//i.test(imgUrl.trim())) {
      setNotice("Image links must start with https://");
      return;
    }
    c().setImage({ src: imgUrl.trim(), alt: imgAlt.trim() }).run();
    setImgUrl("");
    setImgAlt("");
    setPanel("");
  }

  const input = "min-h-9 rounded-lg border border-line bg-white px-2 font-sans text-sm";

  return (
    <div className="sticky top-0 z-20 border-b border-line bg-ivory font-sans">
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5 px-2 py-1.5">
        <Btn label="Undo" shortcut="Ctrl+Z" disabled={!s.canUndo} onClick={() => c().undo().run()}><Undo2 size={17} /></Btn>
        <Btn label="Redo" shortcut="Ctrl+Shift+Z" disabled={!s.canRedo} onClick={() => c().redo().run()}><Redo2 size={17} /></Btn>
        <Sep />
        <label className="sr-only" htmlFor="block-type">Text style</label>
        <Select
          id="block-type"
          size="sm"
          value={s.block}
          onChange={setBlock}
          options={[
            { value: "p", label: "Normal text" },
            { value: "h2", label: "Heading" },
            { value: "h3", label: "Subheading" },
            { value: "h4", label: "Small heading" },
          ]}
          className="w-40"
        />
        <Sep />
        <Btn label="Bold" shortcut="Ctrl+B" active={s.bold} onClick={() => c().toggleBold().run()}><Bold size={17} /></Btn>
        <Btn label="Italic" shortcut="Ctrl+I" active={s.italic} onClick={() => c().toggleItalic().run()}><Italic size={17} /></Btn>
        <Btn label="Underline" shortcut="Ctrl+U" active={s.underline} onClick={() => c().toggleUnderline().run()}><UnderlineIcon size={17} /></Btn>
        <Btn label="Strikethrough" shortcut="Ctrl+Shift+S" active={s.strike} onClick={() => c().toggleStrike().run()}><Strikethrough size={17} /></Btn>
        <Btn label="Inline code" shortcut="Ctrl+E" active={s.code} onClick={() => c().toggleCode().run()}><Code size={17} /></Btn>
        <Btn label="Subscript" shortcut="Ctrl+," active={s.sub} onClick={() => c().toggleSubscript().run()}><SubIcon size={17} /></Btn>
        <Btn label="Superscript" shortcut="Ctrl+." active={s.sup} onClick={() => c().toggleSuperscript().run()}><SupIcon size={17} /></Btn>
        <Sep />
        <Btn label="Text colour" active={panel === "color" || !!s.color} onClick={() => setPanel(panel === "color" ? "" : "color")}>
          <Palette size={17} />
        </Btn>
        <Btn label="Highlight" shortcut="Ctrl+Shift+H" active={s.highlight} onClick={() => c().toggleHighlight().run()}><Highlighter size={17} /></Btn>
        <Btn label="Add or edit link" active={s.link || panel === "link"} onClick={openLink}><Link2 size={17} /></Btn>
        <Btn label="Remove link" disabled={!s.link} onClick={() => c().extendMarkRange("link").unsetLink().run()}><Link2Off size={17} /></Btn>
        <Sep />
        <Btn label="Align left" shortcut="Ctrl+Shift+L" active={s.left} onClick={() => c().setTextAlign("left").run()}><AlignLeft size={17} /></Btn>
        <Btn label="Align centre" shortcut="Ctrl+Shift+E" active={s.center} onClick={() => c().setTextAlign("center").run()}><AlignCenter size={17} /></Btn>
        <Btn label="Align right" shortcut="Ctrl+Shift+R" active={s.right} onClick={() => c().setTextAlign("right").run()}><AlignRight size={17} /></Btn>
        <Btn label="Justify" shortcut="Ctrl+Shift+J" active={s.justify} onClick={() => c().setTextAlign("justify").run()}><AlignJustify size={17} /></Btn>
        <Sep />
        <Btn label="Bulleted list" shortcut="Ctrl+Shift+8" active={s.bullet} onClick={() => c().toggleBulletList().run()}><List size={17} /></Btn>
        <Btn label="Numbered list" shortcut="Ctrl+Shift+7" active={s.ordered} onClick={() => c().toggleOrderedList().run()}><ListOrdered size={17} /></Btn>
        <Btn label="Checklist" shortcut="Ctrl+Shift+9" active={s.task} onClick={() => c().toggleTaskList().run()}><ListChecks size={17} /></Btn>
        <Btn
          label="Indent list item"
          shortcut="Tab"
          disabled={!s.canSink}
          onClick={() => (editor.can().sinkListItem("listItem") ? c().sinkListItem("listItem").run() : c().sinkListItem("taskItem").run())}
        >
          <Indent size={17} />
        </Btn>
        <Btn
          label="Outdent list item"
          shortcut="Shift+Tab"
          disabled={!s.canLift}
          onClick={() => (editor.can().liftListItem("listItem") ? c().liftListItem("listItem").run() : c().liftListItem("taskItem").run())}
        >
          <Outdent size={17} />
        </Btn>
        <Sep />
        <Btn label="Quote" shortcut="Ctrl+Shift+B" active={s.quote} onClick={() => c().toggleBlockquote().run()}><Quote size={17} /></Btn>
        <Btn label="Code block" shortcut="Ctrl+Alt+C" active={s.codeBlock} onClick={() => c().toggleCodeBlock().run()}><CodeSquare size={17} /></Btn>
        <Btn label="Divider line" onClick={() => c().setHorizontalRule().run()}><Minus size={17} /></Btn>
        <Btn label="Insert image" active={panel === "image"} onClick={() => setPanel(panel === "image" ? "" : "image")}><ImageIcon size={17} /></Btn>
        <Btn
          label="Insert table"
          active={s.table}
          onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
        >
          <TableIcon size={17} />
        </Btn>
        <Sep />
        <Btn label="Clear formatting" onClick={() => c().unsetAllMarks().clearNodes().run()}><RemoveFormatting size={17} /></Btn>
      </div>

      {s.table ? (
        <div className="flex flex-wrap items-center gap-1 border-t border-line px-2 py-1.5 text-sm">
          <span className="mr-2 text-muted">Table:</span>
          {[
            ["Row above", () => c().addRowBefore().run()],
            ["Row below", () => c().addRowAfter().run()],
            ["Delete row", () => c().deleteRow().run()],
            ["Column left", () => c().addColumnBefore().run()],
            ["Column right", () => c().addColumnAfter().run()],
            ["Delete column", () => c().deleteColumn().run()],
            ["Merge / split cells", () => c().mergeOrSplit().run()],
            ["Header row on/off", () => c().toggleHeaderRow().run()],
            ["Delete table", () => c().deleteTable().run()],
          ].map(([label, fn]) => (
            <button
              key={label as string}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={fn as () => void}
              className="min-h-8 border border-line bg-white px-2 hover:bg-cream rounded-lg"
            >
              {label as string}
            </button>
          ))}
        </div>
      ) : null}

      {panel === "color" ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-2 text-sm">
          <span className="text-muted">Text colour:</span>
          {COLORS.map((col) => (
            <button
              key={col}
              type="button"
              aria-label={`Colour ${col}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => c().setColor(col).run()}
              className={`h-7 w-7 rounded-full border ${s.color.toLowerCase() === col.toLowerCase() ? "border border-line" : "border-line"}`}
              style={{ background: col }}
            />
          ))}
          <label className="ml-2 flex items-center gap-1">
            Custom
            <input type="color" value={s.color || "#1b1713"} onChange={(e) => c().setColor(e.target.value).run()} className="h-7 w-9" />
          </label>
          <button type="button" onClick={() => c().unsetColor().run()} className="min-h-8 border border-line bg-white px-2 rounded-lg">
            Reset colour
          </button>
        </div>
      ) : null}

      {panel === "link" ? (
        <form onSubmit={applyLink} className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-2 text-sm">
          <label htmlFor="link-url" className="text-muted">Link address</label>
          <input
            id="link-url"
            autoFocus
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            className={`${input} min-w-[260px] flex-1`}
          />
          <button type="submit" className="min-h-9 bg-ink px-3 font-semibold text-ivory rounded-lg">Apply</button>
          <button type="button" onClick={() => setPanel("")} className="min-h-9 px-2 rounded-lg">Cancel</button>
        </form>
      ) : null}

      {panel === "image" ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-2 text-sm">
          <button type="button" onClick={() => fileRef.current?.click()} className="min-h-9 bg-ink px-3 font-semibold text-ivory rounded-lg">
            Upload from computer
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onUpload(f);
              e.target.value = "";
              setPanel("");
            }}
          />
          <span className="text-muted">or paste a link:</span>
          <form onSubmit={applyImage} className="flex flex-1 flex-wrap gap-2">
            <label className="sr-only" htmlFor="img-url">Image link</label>
            <input id="img-url" value={imgUrl} onChange={(e) => setImgUrl(e.target.value)} placeholder="https://…/photo.jpg" className={`${input} min-w-[200px] flex-1`} />
            <label className="sr-only" htmlFor="img-alt">Image description</label>
            <input id="img-alt" value={imgAlt} onChange={(e) => setImgAlt(e.target.value)} placeholder="Describe the image" className={`${input} min-w-[160px] flex-1`} />
            <button type="submit" className="min-h-9 border border-line px-3 font-semibold rounded-lg">Insert</button>
          </form>
        </div>
      ) : null}
    </div>
  );
}

function Footer({ editor }: { editor: Editor }) {
  const words = useEditorState({ editor, selector: ({ editor: e }) => e.storage.characterCount.words() as number });
  return (
    <div className="flex justify-between border-t border-line bg-ivory px-4 py-2 font-sans text-xs text-muted">
      <span>Tip: type “## ” for a heading, “- ” for a list, “&gt; ” for a quote. Drag or paste images straight in.</span>
      <span>
        {words} words · about {Math.max(1, Math.round(words / 220))} min read
      </span>
    </div>
  );
}
