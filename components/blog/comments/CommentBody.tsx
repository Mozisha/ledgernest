import type { ReactNode } from "react";

// Renders a comment's plain text safely: paragraphs, line breaks and
// clickable links (marked nofollow/ugc). No HTML from readers is ever used.

const URL_RE = /\b((?:https?:\/\/|www\.)[^\s<>"']+[^\s<>"'.,;:!?)\]])/gi;

function linkify(line: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(URL_RE)) {
    const start = m.index ?? 0;
    if (start > last) out.push(line.slice(last, start));
    const text = m[0];
    const href = text.startsWith("www.") ? `https://${text}` : text;
    out.push(
      <a key={`${key}-${start}`} href={href} rel="nofollow ugc noopener noreferrer" target="_blank" className="break-words">
        {text}
      </a>,
    );
    last = start + text.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export function CommentBody({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-3 break-words">
      {text.split(/\n{2,}/).map((para, i) => (
        <p key={i} className="m-0">
          {para.split("\n").map((line, j, lines) => (
            <span key={j}>
              {linkify(line, `${i}-${j}`)}
              {j < lines.length - 1 ? <br /> : null}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}
