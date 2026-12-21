"use client";

import { Eye, Pencil, Send, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { removePost, setPostStatus } from "@/app/admin/actions";
import {
  ActionMenu,
  ConfirmDelete,
  confirmDeleteBtn,
  menuItem,
  useMenu,
} from "./ActionMenu";

type Props = {
  id: number;
  title: string;
  live: boolean;
  /** Public address of the post, shown as "View on site" when it is live. */
  viewHref: string;
};

/** The "⋮" actions menu for one row of the posts table. */
export function RowActions({ id, title, live, viewHref }: Props) {
  return (
    <ActionMenu label={`Actions for “${title}”`}>
      <PostMenuItems id={id} live={live} viewHref={viewHref} />
    </ActionMenu>
  );
}

function PostMenuItems({ id, live, viewHref }: Omit<Props, "title">) {
  const { close, confirming, setConfirming } = useMenu();
  return confirming ? (
    <form action={removePost} onSubmit={() => close()}>
      <input type="hidden" name="id" value={id} />
      <ConfirmDelete
        title="Delete this post for good?"
        onCancel={() => setConfirming(false)}
      >
        <button type="submit" role="menuitem" className={confirmDeleteBtn}>
          Yes, delete
        </button>
      </ConfirmDelete>
    </form>
  ) : (
    <>
      <Link
        href={`/admin/posts/${id}`}
        role="menuitem"
        className={menuItem}
        onClick={() => close()}
      >
        <Pencil size={15} aria-hidden="true" className="text-muted" /> Edit
      </Link>
      <a
        href={live ? viewHref : `/admin/posts/${id}/preview`}
        target="_blank"
        rel="noopener"
        role="menuitem"
        className={menuItem}
        onClick={() => close()}
      >
        <Eye size={15} aria-hidden="true" className="text-muted" />{" "}
        {live ? "View on site ↗" : "Preview ↗"}
      </a>
      <form action={setPostStatus} onSubmit={() => close()}>
        <input type="hidden" name="id" value={id} />
        <input
          type="hidden"
          name="status"
          value={live ? "draft" : "published"}
        />
        <button type="submit" role="menuitem" className={menuItem}>
          {live ? (
            <>
              <Undo2 size={15} aria-hidden="true" className="text-muted" />{" "}
              Unpublish
            </>
          ) : (
            <>
              <Send size={15} aria-hidden="true" className="text-muted" />{" "}
              Publish
            </>
          )}
        </button>
      </form>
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
