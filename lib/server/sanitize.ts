import "server-only";
import sanitizeHtml from "sanitize-html";

const color = [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i, /^var\(--tt-color-[a-z0-9-]+\)$/i];
const align = [/^(left|right|center|justify)$/];

/** Cleans editor HTML before it is stored: only formatting the editor can make survives. */
export function sanitizePostHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "s", "del", "code", "pre",
      "blockquote", "ul", "ol", "li", "a", "img", "hr", "table", "thead", "tbody", "tr", "th",
      "td", "colgroup", "col", "mark", "sub", "sup", "span", "label", "input", "div", "figure",
      "figcaption",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel", "title"],
      img: ["src", "alt", "title", "width", "height"],
      ol: ["start", "type"],
      ul: ["data-type"],
      li: ["data-type", "data-checked"],
      input: ["type", "checked", "disabled"],
      th: ["colspan", "rowspan", "colwidth"],
      td: ["colspan", "rowspan", "colwidth"],
      col: ["style"],
      code: ["class"],
      mark: ["data-color", "style"],
      "*": ["style"],
    },
    allowedStyles: {
      "*": { "text-align": align, color, "background-color": color },
      col: { width: [/^\d+(px|%)$/], "min-width": [/^\d+(px|%)$/] },
    },
    allowedClasses: { code: [/^language-[a-z0-9+#-]+$/] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https", "http"] },
    allowProtocolRelative: false,
    transformTags: {
      // External links open in a new tab, safely.
      a: (tagName, attribs) => {
        const href = attribs.href || "";
        const external = /^https?:\/\//i.test(href);
        return {
          tagName,
          attribs: external ? { ...attribs, target: "_blank", rel: "noopener noreferrer" } : attribs,
        };
      },
      // Checklist boxes are display-only on the public page.
      input: (tagName, attribs) => ({
        tagName,
        attribs: attribs.type === "checkbox" ? { ...attribs, disabled: "disabled" } : {},
      }),
    },
    exclusiveFilter: (frame) => frame.tag === "input" && frame.attribs.type !== "checkbox",
  });
}

/** Plain text of some HTML, for word counts and fallback descriptions. */
export function htmlToText(html: string) {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function readingMinutes(html: string) {
  const words = htmlToText(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
