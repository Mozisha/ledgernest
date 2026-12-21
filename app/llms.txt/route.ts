import { allPublished } from "@/lib/server/public-posts";
import { services } from "@/lib/services";
import { site } from "@/lib/site";

export async function GET() {
  const posts = await allPublished();
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "## Services",
    "",
    ...services.map((s) => `- [${s.title}](${site.url}/services/${s.slug}): ${s.summary}`),
    `- [Pricing](${site.url}/pricing)`,
    "",
    "## Blog",
    "",
    ...posts.map((p) => {
      const href = p.externalUrl || `${site.url}/blog/${p.slug}`;
      const topic = p.topicName;
      return `- [${p.title}](${href})${p.excerpt ? `: ${p.excerpt}` : ""}${topic ? ` (${topic})` : ""}`;
    }),
    "",
    "## About",
    "",
    `- [About ${site.name}](${site.url}/about)`,
    `- [Contact and booking](${site.url}/contact)`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
