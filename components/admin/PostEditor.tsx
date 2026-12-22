"use client";

import { ImagePlus, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { savePost } from "@/app/admin/actions";
import { formatDate, slugify, type Post, type PostInput, type PostStatus, type Source } from "@/lib/blog/post-types";
import type { Topic } from "@/lib/blog/topics";
import { RichTextEditor } from "./RichTextEditor";
import { TagInput } from "./TagInput";
import { Select } from "@/components/blog/Select";
import { uploadImage } from "./upload";

type Errors = Partial<Record<string, string>>;

const emptyForm = (): Required<Omit<PostInput, "slug">> & { slug: string } => ({
  title: "",
  slug: "",
  excerpt: "",
  contentHtml: "",
  coverImage: null,
  topic: null,
  tags: [],
  status: "draft",
  featured: false,
  externalUrl: null,
  metaDescription: "",
  spark: { claim: "", figure: "", measures: "", takeaway: "" },
  poll: { question: "", options: ["", "", ""] },
  sources: [],
  changeNote: null,
  publishedAt: null,
  commentsOpen: true,
});

function fromPost(p: Post) {
  return {
    ...emptyForm(),
    ...p,
    spark: p.spark ?? emptyForm().spark,
    poll: p.poll ? { ...p.poll, options: [...p.poll.options, "", "", ""].slice(0, Math.max(3, p.poll.options.length)) } : emptyForm().poll,
  };
}

const toLocalInput = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const field = "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-base text-ink placeholder:text-[#8A7B66]";
const labelCls = "mb-1.5 block text-sm font-semibold text-ink";
const hint = "mt-1 text-xs text-muted";

export function PostEditor({
  post,
  siteUrl,
  tagSuggestions,
  topics,
}: {
  post: Post | null;
  siteUrl: string;
  tagSuggestions: string[];
  topics: Topic[];
}) {
  const router = useRouter();
  const [id, setId] = useState<number | null>(post?.id ?? null);
  const [form, setForm] = useState(() => (post ? fromPost(post) : emptyForm()));
  const [savedStatus, setSavedStatus] = useState<PostStatus>(post?.status ?? "draft");
  const [slugTouched, setSlugTouched] = useState(!!post);
  const [errors, setErrors] = useState<Errors>({});
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const [coverBusy, setCoverBusy] = useState(false);
  const coverRef = useRef<HTMLInputElement>(null);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === "title" && !slugTouched) next.slug = slugify(String(value));
      return next;
    });
    setDirty(true);
  }

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  function save(status: PostStatus) {
    setMessage("");
    start(async () => {
      const r = await savePost(id, {
        ...form,
        status,
        poll: form.poll && form.poll.question ? { ...form.poll, options: form.poll.options.filter((o) => o.trim()) } : null,
      });
      if (!r.ok) {
        setErrors(r.errors);
        setMessage(r.errors.form || "Some fields need attention. They're marked in red.");
        return;
      }
      setErrors({});
      setDirty(false);
      setSavedStatus(r.status);
      setForm((f) => ({ ...f, slug: r.slug, status: r.status }));
      setMessage(
        r.status === "published"
          ? savedStatus === "published"
            ? "Changes are live."
            : "Published. It's now live on the site."
          : savedStatus === "published"
            ? "Unpublished. It's now a draft and hidden from the site."
            : "Draft saved.",
      );
      if (!id) {
        setId(r.id);
        router.replace(`/admin/posts/${r.id}`);
      }
    });
  }

  async function onCover(file: File) {
    setCoverBusy(true);
    try {
      set("coverImage", await uploadImage(file));
      setErrors((e) => ({ ...e, coverImage: undefined }));
    } catch (e) {
      setErrors((x) => ({ ...x, coverImage: e instanceof Error ? e.message : "Upload failed." }));
    } finally {
      setCoverBusy(false);
    }
  }

  const live = savedStatus === "published";
  const err = (k: string) => (errors[k] ? <p className="mt-1 text-sm font-semibold text-red-800">{errors[k]}</p> : null);

  return (
    <div className="font-sans">
      {/* Action bar */}
      <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-ivory/95 px-5 py-3 backdrop-blur md:px-8">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Link href="/admin" className="font-semibold">← All posts</Link>
          <span className={`px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${live ? "bg-nest-900 text-ivory" : "bg-cream text-muted"}`}>
            {live ? "Live" : "Draft"}
          </span>
          <span className="text-muted" aria-live="polite">{pending ? "Saving…" : dirty ? "Unsaved changes" : message}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {id ? (
            <a href={live ? `/blog/${form.slug}` : `/admin/posts/${id}/preview`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center border border-line px-4 text-sm font-semibold text-ink rounded-lg">
              {live ? "View live" : "Preview"}
            </a>
          ) : null}
          {live ? (
            <>
              <button type="button" disabled={pending} onClick={() => save("draft")} className="min-h-11 border border-line bg-white px-4 text-sm font-semibold rounded-lg">
                Unpublish
              </button>
              <button type="button" disabled={pending} onClick={() => save("published")} className="min-h-11 bg-nest-800 px-5 text-sm font-semibold text-white rounded-lg">
                Update live post
              </button>
            </>
          ) : (
            <>
              <button type="button" disabled={pending} onClick={() => save("draft")} className="min-h-11 border border-line bg-white px-4 text-sm font-semibold rounded-lg">
                Save draft
              </button>
              <button type="button" disabled={pending} onClick={() => save("published")} className="min-h-11 bg-nest-800 px-5 text-sm font-semibold text-white rounded-lg">
                Publish
              </button>
            </>
          )}
        </div>
      </div>

      {message && Object.keys(errors).length ? (
        <p role="alert" className="mx-5 mt-4 border border-red-800 bg-red-50 px-4 py-3 text-sm text-red-900 md:mx-8 rounded-xl">{message}</p>
      ) : null}

      <div className="flex flex-wrap items-start gap-8 px-5 py-6 md:px-8">
        {/* Main column */}
        <div className="min-w-0 flex-[1_1_640px] space-y-6">
          <div>
            <label htmlFor="title" className="sr-only">Title</label>
            <input
              id="title"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Blog title"
              className={`w-full border-0 border-b bg-transparent px-0 py-2 font-display text-4xl font-semibold leading-tight text-ink placeholder:text-[#B8A98F] focus-visible:outline-none ${errors.title ? "border-red-700" : "border-line focus:border-outline"}`}
            />
            {err("title")}
          </div>

          <div>
            <label htmlFor="excerpt" className={labelCls}>Short summary</label>
            <textarea
              id="excerpt"
              rows={2}
              maxLength={400}
              value={form.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              placeholder="One or two sentences. Shown under the title in blog lists."
              className={field}
            />
          </div>

          <div>
            <span className={labelCls} id="content-label">Content</span>
            <RichTextEditor initialHtml={form.contentHtml} invalid={!!errors.contentHtml} onChange={(html) => set("contentHtml", html)} />
            {err("contentHtml")}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="w-full flex-[0_1_340px] space-y-4">
          <Card title="Topic and tags">
            <label htmlFor="topic" className={labelCls}>Topic</label>
            <Select
              id="topic"
              value={form.topic ?? ""}
              onChange={(v) => set("topic", v || null)}
              options={[{ value: "", label: "No topic" }, ...topics.map((t) => ({ value: t.slug, label: t.name }))]}
              className="w-full"
            />
            {err("topic")}
            <label htmlFor="tags" className={`${labelCls} mt-4`}>Tags</label>
            <TagInput value={form.tags} onChange={(t) => set("tags", t)} suggestions={tagSuggestions} />
            <p className={hint}>Press Enter or comma after each tag.</p>
          </Card>

          <Card title="Cover image">
            {form.coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.coverImage} alt="" className="mb-3 aspect-[16/9] w-full rounded-xl border border-line object-cover" />
            ) : (
              <button
                type="button"
                onClick={() => coverRef.current?.click()}
                className="mb-3 flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 border border-dashed border-line bg-white text-sm text-muted hover:bg-cream rounded-xl"
              >
                <ImagePlus size={24} />
                {coverBusy ? "Uploading…" : "Upload a cover image"}
              </button>
            )}
            <input ref={coverRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void onCover(f); e.target.value = ""; }} />
            <div className="flex gap-2">
              {form.coverImage ? (
                <>
                  <button type="button" onClick={() => coverRef.current?.click()} className="min-h-10 flex-1 border border-line bg-white text-sm font-semibold rounded-lg">Replace</button>
                  <button type="button" onClick={() => set("coverImage", null)} className="min-h-10 flex-1 border border-line bg-white text-sm font-semibold rounded-lg">Remove</button>
                </>
              ) : null}
            </div>
            <label htmlFor="cover-url" className={`${labelCls} mt-3`}>…or paste an image link</label>
            <input id="cover-url" value={form.coverImage ?? ""} onChange={(e) => set("coverImage", e.target.value || null)} placeholder="https://" className={field} />
            {err("coverImage")}
          </Card>

          <Card title="Publishing">
            {post ? (
              <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 rounded-lg bg-cream px-3 py-2.5 text-xs">
                <dt className="text-muted">Created by</dt>
                <dd className="m-0 truncate font-semibold" title={post.createdBy ?? undefined}>
                  {post.createdBy ?? "Not recorded"} <span className="font-normal text-muted">· {formatDate(post.createdAt)}</span>
                </dd>
                <dt className="text-muted">Last saved by</dt>
                <dd className="m-0 truncate font-semibold" title={post.updatedBy ?? undefined}>
                  {post.updatedBy ?? "Not recorded"} <span className="font-normal text-muted">· {formatDate(post.updatedAt)}</span>
                </dd>
              </dl>
            ) : null}
            <label htmlFor="slug" className={labelCls}>Web address</label>
            <div className="flex items-stretch border border-line bg-white text-sm rounded-xl">
              <span className="flex items-center bg-cream px-2 text-muted">/blog/</span>
              <input
                id="slug"
                value={form.slug}
                onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }}
                className="min-w-0 flex-1 border-0 px-2 py-2.5 outline-none rounded-xl"
              />
            </div>
            <p className={hint}>{siteUrl.replace(/^https?:\/\//, "")}/blog/{form.slug || "…"}</p>
            {err("slug")}

            <label htmlFor="published-at" className={`${labelCls} mt-4`}>Publish date</label>
            <input
              id="published-at"
              type="datetime-local"
              value={toLocalInput(form.publishedAt)}
              onChange={(e) => set("publishedAt", e.target.value ? new Date(e.target.value).toISOString() : null)}
              className={field}
            />
            <p className={hint}>Leave empty to use the moment you publish.</p>
            {err("publishedAt")}

            <label className="mt-4 flex items-start gap-2.5 text-sm">
              <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="mt-0.5 h-5 w-5 accent-nest-800" />
              <span><strong>Feature this post</strong><br /><span className="text-muted">Shown as a large card at the top of the blog and first on the home page. Only one post at a time.</span></span>
            </label>

            <label className="mt-4 flex items-start gap-2.5 text-sm">
              <input type="checkbox" checked={form.commentsOpen} onChange={(e) => set("commentsOpen", e.target.checked)} className="mt-0.5 h-5 w-5 accent-nest-800" />
              <span><strong>Allow comments</strong><br /><span className="text-muted">Readers can comment. New comments wait for approval.</span></span>
            </label>
          </Card>

          <details className="border border-line bg-white rounded-xl" open={!!(post?.spark || post?.poll || post?.sources.length)}>
            <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">Extras (optional)</summary>
            <div className="space-y-5 border-t border-line px-4 py-4">
              <Extras form={form} set={set} errors={errors} />
            </div>
          </details>
        </aside>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border border-line bg-white px-4 py-4 rounded-xl">
      <h2 className="mb-3 mt-0 text-xs font-semibold uppercase tracking-[.1em] text-nest-800">{title}</h2>
      {children}
    </section>
  );
}

type Form = ReturnType<typeof emptyForm>;

function Extras({
  form,
  set,
  errors,
}: {
  form: Form;
  set: <K extends keyof Form>(k: K, v: Form[K]) => void;
  errors: Errors;
}) {
  const spark = form.spark ?? emptyForm().spark!;
  const poll = form.poll ?? emptyForm().poll!;
  const small = "w-full rounded-lg border border-line bg-white px-2.5 py-2 text-sm";
  const sub = "mb-1 block text-xs font-semibold text-ink";

  const setSource = (i: number, k: keyof Source, v: string) =>
    set("sources", form.sources.map((s, j) => (j === i ? { ...s, [k]: v } : s)));

  return (
    <>
      <fieldset className="m-0 border-0 p-0 rounded-xl">
        <legend className="mb-1 text-sm font-semibold">Spark box</legend>
        <p className={`${hint} mb-2 mt-0`}>The 60-second version shown at the top of the blog.</p>
        <label htmlFor="sp-claim" className={sub}>Main point</label>
        <textarea id="sp-claim" rows={2} value={spark.claim} onChange={(e) => set("spark", { ...spark, claim: e.target.value })} className={small} />
        <div className="mt-2 flex gap-2">
          <div className="w-24">
            <label htmlFor="sp-fig" className={sub}>Number</label>
            <input id="sp-fig" value={spark.figure} onChange={(e) => set("spark", { ...spark, figure: e.target.value })} placeholder="42%" className={small} />
          </div>
          <div className="flex-1">
            <label htmlFor="sp-meas" className={sub}>What it measures</label>
            <input id="sp-meas" value={spark.measures} onChange={(e) => set("spark", { ...spark, measures: e.target.value })} className={small} />
          </div>
        </div>
        <label htmlFor="sp-take" className={`${sub} mt-2`}>One takeaway</label>
        <input id="sp-take" value={spark.takeaway} onChange={(e) => set("spark", { ...spark, takeaway: e.target.value })} className={small} />
      </fieldset>

      <fieldset className="m-0 border-0 p-0 rounded-xl">
        <legend className="mb-1 text-sm font-semibold">Reader poll</legend>
        <label htmlFor="poll-q" className={sub}>Question</label>
        <input id="poll-q" value={poll.question} onChange={(e) => set("poll", { ...poll, question: e.target.value })} placeholder="Leave empty for no poll" className={small} />
        {poll.options.map((o, i) => (
          <div key={i} className="mt-2">
            <label htmlFor={`poll-o${i}`} className="sr-only">Answer {i + 1}</label>
            <input
              id={`poll-o${i}`}
              value={o}
              onChange={(e) => set("poll", { ...poll, options: poll.options.map((x, j) => (j === i ? e.target.value : x)) })}
              placeholder={`Answer ${i + 1}`}
              className={small}
            />
          </div>
        ))}
        {errors.poll ? <p className="mt-1 text-sm font-semibold text-red-800">{errors.poll}</p> : null}
      </fieldset>

      <fieldset className="m-0 border-0 p-0 rounded-xl">
        <legend className="mb-1 text-sm font-semibold">Sources</legend>
        <p className={`${hint} mb-2 mt-0`}>Shown as the Evidence table at the end.</p>
        {form.sources.map((s, i) => (
          <div key={i} className="mb-3 space-y-1.5 border-l-2 border-line pl-2.5">
            <input aria-label={`Claim ${i + 1}`} value={s.claim} onChange={(e) => setSource(i, "claim", e.target.value)} placeholder="Claim" className={small} />
            <input aria-label={`Source ${i + 1}`} value={s.source} onChange={(e) => setSource(i, "source", e.target.value)} placeholder="Source name" className={small} />
            <input aria-label={`Source link ${i + 1}`} value={s.url} onChange={(e) => setSource(i, "url", e.target.value)} placeholder="https:// (optional)" className={small} />
            <div className="flex gap-2">
              <input aria-label={`Date checked ${i + 1}`} value={s.checked} onChange={(e) => setSource(i, "checked", e.target.value)} placeholder="Date checked" className={small} />
              <button type="button" aria-label={`Remove source ${i + 1}`} onClick={() => set("sources", form.sources.filter((_, j) => j !== i))} className="flex min-h-9 w-10 flex-none items-center justify-center border border-line rounded-lg">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => set("sources", [...form.sources, { claim: "", source: "", url: "", checked: "" }])}
          className="inline-flex min-h-9 items-center gap-1 border border-line bg-white px-3 text-sm font-semibold rounded-lg"
        >
          <Plus size={15} /> Add source
        </button>
      </fieldset>

      <div>
        <label htmlFor="meta" className="mb-1 block text-sm font-semibold">Search engine description</label>
        <textarea id="meta" rows={3} maxLength={160} value={form.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} placeholder="Leave empty to use the short summary." className={small} />
        <p className={hint}>{form.metaDescription.length}/160 characters</p>
      </div>

      <div>
        <label htmlFor="ext" className="mb-1 block text-sm font-semibold">Published elsewhere?</label>
        <input id="ext" value={form.externalUrl ?? ""} onChange={(e) => set("externalUrl", e.target.value || null)} placeholder="https:// link to the original" className={small} />
        <p className={hint}>If set, the blog list links straight to this address.</p>
        {errors.externalUrl ? <p className="mt-1 text-sm font-semibold text-red-800">{errors.externalUrl}</p> : null}
      </div>

      <div>
        <label htmlFor="change" className="mb-1 block text-sm font-semibold">Update note</label>
        <input id="change" value={form.changeNote ?? ""} onChange={(e) => set("changeNote", e.target.value || null)} placeholder="e.g. Corrected the 2024 figure" className={small} />
        <p className={hint}>Shows “Updated” under the byline, with this note under the sources.</p>
      </div>
    </>
  );
}
