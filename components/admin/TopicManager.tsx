"use client";

import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  FileText,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  addTopic,
  removeTopic,
  reorderTopic,
  saveTopicName,
  type TopicResult,
} from "@/app/admin/actions";
import { formatDate } from "@/lib/blog/post-types";
import type { AdminTopic } from "@/lib/server/topics";
import {
  ActionMenu,
  ConfirmDelete,
  confirmDeleteBtn,
  menuItem,
  useMenu,
} from "./ActionMenu";

const field =
  "min-h-10 w-full rounded-lg border border-line bg-white px-3 text-sm";
const btn =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold disabled:opacity-50";
const th = "px-4 py-3 font-semibold";

type Run = (
  action: () => Promise<TopicResult>,
  onDone?: (r: TopicResult) => void,
) => void;

/** Add, rename, reorder and delete topics. Every change is saved straight away. */
export function TopicManager({ topics }: { topics: AdminTopic[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [name, setName] = useState("");
  const [addError, setAddError] = useState("");

  const run: Run = (action, onDone) => {
    start(async () => {
      const r = await action();
      onDone?.(r);
      if (r.ok) router.refresh();
    });
  };

  function add(e: React.FormEvent) {
    e.preventDefault();
    run(
      () => addTopic(name),
      (r) => {
        setAddError(r.ok ? "" : r.error);
        if (r.ok) setName("");
      },
    );
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={add}
        className="rounded-xl border border-line bg-white p-5"
      >
        <label
          htmlFor="new-topic"
          className="mb-1.5 block text-sm font-semibold"
        >
          New topic
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id="new-topic"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            placeholder="e.g. AI Policy and Governance"
            className={`${field} min-h-11 flex-[1_1_260px] text-base`}
            aria-invalid={addError ? true : undefined}
            aria-describedby={addError ? "new-topic-error" : undefined}
          />
          <button
            type="submit"
            disabled={pending || !name.trim()}
            className={`${btn} min-h-11 bg-ink px-4 text-ivory`}
          >
            <Plus size={16} aria-hidden="true" /> Add topic
          </button>
        </div>
        {addError ? (
          <p
            id="new-topic-error"
            role="alert"
            className="mb-0 mt-2 text-sm font-semibold text-red-800"
          >
            {addError}
          </p>
        ) : null}
      </form>

      {topics.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-muted">
          No topics yet. Add one above.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <caption className="sr-only">
                Topics, in the order they appear on the site
              </caption>
              <thead className="bg-cream text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className={`${th} w-12`}>
                    #
                  </th>
                  <th scope="col" className={th}>
                    Topic
                  </th>
                  <th scope="col" className={th}>
                    Posts
                  </th>
                  <th scope="col" className={th}>
                    Added by
                  </th>
                  <th scope="col" className={th}>
                    Last changed
                  </th>
                  <th scope="col" className={`${th} w-16`}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {topics.map((t, i) => (
                  <TopicRow
                    key={t.slug}
                    topic={t}
                    index={i}
                    count={topics.length}
                    pending={pending}
                    run={run}
                  />
                ))}
              </tbody>
            </table>
          </div>
          <p className="m-0 border-t border-line px-4 py-3 text-sm text-muted">
            <strong className="text-ink">{topics.length}</strong>{" "}
            {topics.length === 1 ? "topic" : "topics"}, in the order they appear
            on the site.
          </p>
        </div>
      )}
    </div>
  );
}

function TopicRow({
  topic: t,
  index,
  count,
  pending,
  run,
}: {
  topic: AdminTopic;
  index: number;
  count: number;
  pending: boolean;
  run: Run;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(t.name);
  const [error, setError] = useState("");
  const done = (r: TopicResult) => setError(r.ok ? "" : r.error);
  const posts = `${t.postCount} ${t.postCount === 1 ? "post" : "posts"}`;

  function cancel() {
    setDraft(t.name);
    setEditing(false);
    setError("");
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (draft.trim() === t.name) return cancel();
    run(
      () => saveTopicName(t.slug, draft),
      (r) => {
        done(r);
        if (r.ok) setEditing(false);
      },
    );
  }

  return (
    <tr className="align-top hover:bg-cream/50">
      <td className="px-4 py-3 tabular-nums text-muted">{index + 1}</td>
      <td className="px-4 py-3">
        {editing ? (
          <form onSubmit={save} className="flex flex-wrap gap-2">
            <label htmlFor={`name-${t.slug}`} className="sr-only">
              New name for {t.name}
            </label>
            <input
              id={`name-${t.slug}`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && cancel()}
              maxLength={60}
              autoFocus
              className={`${field} flex-[1_1_200px]`}
            />
            <button
              type="submit"
              disabled={pending || !draft.trim()}
              className={`${btn} bg-ink text-ivory`}
            >
              Save
            </button>
            <button
              type="button"
              onClick={cancel}
              className={`${btn} border border-line bg-white`}
            >
              Cancel
            </button>
          </form>
        ) : (
          <div className="font-semibold leading-snug text-ink">{t.name}</div>
        )}
        <div className="mt-0.5 text-xs text-muted">/topics/{t.slug}</div>
        {error ? (
          <p
            role="alert"
            className="mb-0 mt-1.5 text-xs font-semibold text-red-800"
          >
            {error}
          </p>
        ) : null}
      </td>
      <td className="whitespace-nowrap px-4 py-3">
        <Link href={`/admin?topic=${t.slug}`} className="text-ink">
          {posts}
        </Link>
      </td>
      <td className="px-4 py-3 text-muted">
        <div
          className="max-w-[200px] truncate"
          title={t.createdBy ?? undefined}
        >
          {t.createdBy ?? "Original topic"}
        </div>
      </td>
      <td className="px-4 py-3 text-muted">
        {t.updatedBy && t.updatedBy !== t.createdBy ? (
          <>
            <div className="whitespace-nowrap">{formatDate(t.updatedAt)}</div>
            <div className="max-w-[200px] truncate text-xs" title={t.updatedBy}>
              by {t.updatedBy}
            </div>
          </>
        ) : (
          "—"
        )}
      </td>
      <td className="px-4 py-3">
        <div className="flex justify-end">
          <ActionMenu label={`Actions for “${t.name}”`}>
            <TopicMenuItems
              topic={t}
              index={index}
              count={count}
              pending={pending}
              posts={posts}
              onRename={() => setEditing(true)}
              onMove={(dir) => run(() => reorderTopic(t.slug, dir), done)}
              onDelete={() => run(() => removeTopic(t.slug), done)}
            />
          </ActionMenu>
        </div>
      </td>
    </tr>
  );
}

function TopicMenuItems({
  topic: t,
  index,
  count,
  pending,
  posts,
  onRename,
  onMove,
  onDelete,
}: {
  topic: AdminTopic;
  index: number;
  count: number;
  pending: boolean;
  posts: string;
  onRename: () => void;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) {
  const { close, confirming, setConfirming } = useMenu();
  const inUse = t.postCount > 0;
  return confirming ? (
    inUse ? (
      <div className="p-2">
        <p className="mb-2 mt-0 text-sm font-semibold text-ink">
          Can&rsquo;t delete yet
        </p>
        <p className="mb-3 mt-0 text-xs text-muted">
          {posts} {t.postCount === 1 ? "uses" : "use"} this topic. Move{" "}
          {t.postCount === 1 ? "it" : "them"} to another topic first.
        </p>
        <div className="flex gap-1.5">
          <Link
            href={`/admin?topic=${t.slug}`}
            role="menuitem"
            onClick={() => close()}
            className="inline-flex min-h-9 flex-1 items-center justify-center whitespace-nowrap rounded-lg bg-ink px-2.5 text-sm font-semibold text-ivory hover:no-underline"
          >
            See posts
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => setConfirming(false)}
            className="min-h-9 flex-1 rounded-lg border border-line bg-white px-2.5 text-sm"
          >
            Back
          </button>
        </div>
      </div>
    ) : (
      <ConfirmDelete
        title={`Delete “${t.name}”?`}
        onCancel={() => setConfirming(false)}
      >
        <button
          type="button"
          role="menuitem"
          disabled={pending}
          className={confirmDeleteBtn}
          onClick={() => {
            close();
            onDelete();
          }}
        >
          Yes, delete
        </button>
      </ConfirmDelete>
    )
  ) : (
    <>
      <button
        type="button"
        role="menuitem"
        className={menuItem}
        onClick={() => {
          close();
          onRename();
        }}
      >
        <Pencil size={15} aria-hidden="true" className="text-muted" /> Rename
      </button>
      <button
        type="button"
        role="menuitem"
        className={menuItem}
        disabled={index === 0 || pending}
        onClick={() => {
          close(true);
          onMove(-1);
        }}
      >
        <ArrowUp size={15} aria-hidden="true" className="text-muted" /> Move up
      </button>
      <button
        type="button"
        role="menuitem"
        className={menuItem}
        disabled={index === count - 1 || pending}
        onClick={() => {
          close(true);
          onMove(1);
        }}
      >
        <ArrowDown size={15} aria-hidden="true" className="text-muted" /> Move
        down
      </button>
      <Link
        href={`/admin?topic=${t.slug}`}
        role="menuitem"
        className={menuItem}
        onClick={() => close()}
      >
        <FileText size={15} aria-hidden="true" className="text-muted" /> See its
        posts
      </Link>
      <a
        href={`/blog/topics/${t.slug}`}
        target="_blank"
        rel="noopener"
        role="menuitem"
        className={menuItem}
        onClick={() => close()}
      >
        <ExternalLink size={15} aria-hidden="true" className="text-muted" />{" "}
        View topic page ↗
      </a>
      <div className="my-1 border-t border-line" role="separator" />
      <button
        type="button"
        role="menuitem"
        className={`${menuItem} text-red-800`}
        onClick={() => setConfirming(true)}
      >
        <Trash2 size={15} aria-hidden="true" /> Delete
      </button>
    </>
  );
}
