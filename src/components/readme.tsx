import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { profile } from "@/content/profile";

const schema = {
  ...defaultSchema,
  attributes: { ...defaultSchema.attributes, img: [...(defaultSchema.attributes?.img ?? []), "width", "height", "alt", "src"] },
};

/** Renders a repo README. Relative links and images point back at the repo on GitHub. */
export function Readme({ markdown, repo }: { markdown: string; repo: string }) {
  const rawBase = `https://raw.githubusercontent.com/${profile.githubUser}/${repo}/HEAD/`;
  const blobBase = `https://github.com/${profile.githubUser}/${repo}/blob/HEAD/`;

  // Mermaid diagrams would show as raw code here, and <source> addresses are relative to the repo.
  const content = markdown.replace(/^```mermaid\r?\n[\s\S]*?^```[ \t]*$/gm, "").replace(/[ \t]*<source\b[^>]*>[ \t]*\r?\n?/gi, "");

  return (
    <div className="prose-readme">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, schema]]}
        urlTransform={(url, key, node) => {
          const safe = defaultUrlTransform(url);
          if (!safe || /^(https?:|mailto:|#)/.test(safe)) return safe;
          const clean = safe.replace(/^\.?\//, "");
          return node.tagName === "img" || key === "src" ? rawBase + clean : blobBase + clean;
        }}
        components={{
          a: ({ href, children }) => (
            <a href={href} target={href?.startsWith("#") ? undefined : "_blank"} rel="noreferrer noopener">
              {children}
            </a>
          ),
          img: ({ src, alt, width, height }) => <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} width={width} height={height} loading="lazy" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
