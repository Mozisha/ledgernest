import type { Metadata } from "next";

// Admin pages depend on the login cookie, so they render per request rather than from a prerendered shell.
export const instant = false;

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="blog-ui min-h-screen bg-ivory font-sans text-ink">{children}</div>;
}
