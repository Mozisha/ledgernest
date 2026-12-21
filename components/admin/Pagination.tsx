import Link from "next/link";

const pageBtn = (active: boolean) =>
  `inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-sm hover:no-underline ${
    active ? "border-ink bg-ink font-semibold text-ivory" : "border-line bg-white text-ink"
  }`;

/** Page numbers to show: first, last, and two either side of the current page; 0 marks a gap. */
export function pageList(current: number, total: number) {
  const out: number[] = [];
  for (let n = 1; n <= total; n++) {
    if (n === 1 || n === total || Math.abs(n - current) <= 2) out.push(n);
    else if (out[out.length - 1] !== 0) out.push(0);
  }
  return out;
}

/** Table footer: "Showing 1–10 of 42 posts" plus ‹ Prev 1 2 3 … Next ›. */
export function Pagination({
  page,
  pages,
  perPage,
  shown,
  total,
  noun,
  href,
}: {
  page: number;
  pages: number;
  perPage: number;
  shown: number;
  total: number;
  noun: [singular: string, plural: string];
  href: (page: number) => string;
}) {
  const first = (page - 1) * perPage + 1;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm">
      <p className="m-0 text-muted">
        Showing{" "}
        <strong className="text-ink">
          {first}–{first + shown - 1}
        </strong>{" "}
        of <strong className="text-ink">{total}</strong> {total === 1 ? noun[0] : noun[1]}
      </p>
      {pages > 1 ? (
        <nav aria-label="Pages" className="flex items-center gap-1">
          {page > 1 ? (
            <Link href={href(page - 1)} className={pageBtn(false)} aria-label="Previous page">
              ‹ Prev
            </Link>
          ) : (
            <span className={`${pageBtn(false)} opacity-40`} aria-hidden="true">
              ‹ Prev
            </span>
          )}
          {pageList(page, pages).map((n, i) =>
            n === 0 ? (
              <span key={`gap-${i}`} className="px-1 text-muted">
                …
              </span>
            ) : (
              <Link key={n} href={href(n)} aria-current={n === page ? "page" : undefined} className={pageBtn(n === page)}>
                {n}
              </Link>
            ),
          )}
          {page < pages ? (
            <Link href={href(page + 1)} className={pageBtn(false)} aria-label="Next page">
              Next ›
            </Link>
          ) : (
            <span className={`${pageBtn(false)} opacity-40`} aria-hidden="true">
              Next ›
            </span>
          )}
        </nav>
      ) : null}
    </div>
  );
}
