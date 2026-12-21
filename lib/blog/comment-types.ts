// Shared (client-safe) comment types and limits.

export const COMMENT_LIMITS = {
  name: 60,
  email: 254,
  body: 2000,
  minBody: 2,
  maxLinks: 2,
} as const;

export type CommentStatus = "pending" | "approved" | "spam";

/** A comment as shown on the public site. Never includes the email. */
export type PublicComment = {
  id: number;
  parentId: number | null;
  replyToName: string | null;
  authorName: string;
  body: string;
  isAuthor: boolean;
  createdAt: string;
};

/** A top-level comment with its replies, oldest first. */
export type CommentThread = PublicComment & { replies: PublicComment[] };

export type AdminComment = PublicComment & {
  authorEmail: string;
  status: CommentStatus;
  postId: number;
  postTitle: string;
  postSlug: string;
  adminEmail: string | null;
  moderatedBy: string | null;
  replyCount: number;
};
