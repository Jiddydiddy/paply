import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { posts, getPost } from "@/content/blog";
import { ArrowLeft, Clock, Tag } from "lucide-react";

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost(params.slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.date,
      authors: ["Paply"],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

function categoryColour(category: string) {
  if (category === "Payroll") return { bg: "bg-coral/10", text: "text-coral", border: "border-coral/20" };
  return { bg: "bg-green/10", text: "text-green", border: "border-green/20" };
}

// Very simple markdown-to-HTML renderer (no external deps needed)
function renderContent(content: string) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Heading 2
    if (line.startsWith("## ")) {
      elements.push(
        <h2 key={key++} className="font-display font-bold text-cream text-2xl mt-10 mb-4 leading-tight" style={{ letterSpacing: "-0.02em" }}>
          {line.slice(3)}
        </h2>
      );
      i++;
      continue;
    }

    // Heading 3
    if (line.startsWith("### ")) {
      elements.push(
        <h3 key={key++} className="font-display font-bold text-cream text-lg mt-7 mb-3">
          {line.slice(4)}
        </h3>
      );
      i++;
      continue;
    }

    // Table (detect | at start)
    if (line.startsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        if (!lines[i].match(/^\|[\s-:]+\|/)) {
          tableLines.push(lines[i]);
        }
        i++;
      }
      const [header, ...rows] = tableLines;
      const parseRow = (r: string) => r.split("|").slice(1, -1).map((c) => c.trim());
      elements.push(
        <div key={key++} className="overflow-x-auto my-6 rounded-[20px] border border-white/[0.07]" style={{ backgroundColor: "#111418" }}>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {parseRow(header).map((cell, ci) => (
                  <th key={ci} className="px-5 py-3 text-left text-xs font-semibold text-cream/40 uppercase tracking-wider">{cell}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className="border-b border-white/[0.04] last:border-0">
                  {parseRow(row).map((cell, ci) => (
                    <td key={ci} className={`px-5 py-3 ${ci === 0 ? "text-cream/80 font-medium" : "text-cream/55"}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Bullet list
    if (line.startsWith("- ")) {
      const bullets: string[] = [];
      while (i < lines.length && lines[i].startsWith("- ")) {
        bullets.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <ul key={key++} className="my-5 space-y-2">
          {bullets.map((b, bi) => (
            <li key={bi} className="flex items-start gap-3 text-base text-cream/65 leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-coral/60 flex-shrink-0 mt-2.5" />
              <span dangerouslySetInnerHTML={{ __html: inlineFormat(b) }} />
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\d+\. /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\. /, ""));
        i++;
      }
      elements.push(
        <ol key={key++} className="my-5 space-y-2 list-decimal list-inside">
          {items.map((item, ii) => (
            <li key={ii} className="text-base text-cream/65 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
          ))}
        </ol>
      );
      continue;
    }

    // Empty line
    if (line.trim() === "") {
      i++;
      continue;
    }

    // Paragraph
    elements.push(
      <p key={key++} className="text-base text-cream/65 leading-[1.85] mb-4"
        dangerouslySetInnerHTML={{ __html: inlineFormat(line) }} />
    );
    i++;
  }

  return elements;
}

function inlineFormat(text: string): string {
  return text
    // Bold: **text** → <strong>
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-cream">$1</strong>')
    // Inline code: `code`
    .replace(/`(.+?)`/g, '<code class="font-mono text-coral/90 bg-coral/5 px-1.5 py-0.5 rounded text-[0.875em]">$1</code>')
    // Links: [text](url)
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="text-coral underline underline-offset-2 hover:opacity-80 transition-opacity">$1</a>');
}

export default function BlogPostPage({ params }: Props) {
  const post = getPost(params.slug);
  if (!post) notFound();

  const c = categoryColour(post.category);
  const otherPosts = posts.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#080B0F" }}>
      {/* Header */}
      <div className="border-b border-white/[0.06]" style={{ backgroundColor: "#111418" }}>
        <div className="max-w-3xl mx-auto px-4 py-12 sm:py-16">
          <div className="flex items-center gap-5 mb-8">
            <Link href="/" className="inline-flex items-center gap-2 text-cream/60 hover:text-cream transition-colors text-sm font-medium">
              ← Paply
            </Link>
            <span className="text-cream/20 text-sm">/</span>
            <Link href="/blog" className="inline-flex items-center gap-1.5 text-cream/40 hover:text-cream/70 transition-colors text-sm">
              <ArrowLeft size={13} /> Blog
            </Link>
          </div>
          <div className="flex items-center gap-3 mb-6">
            <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full border ${c.bg} ${c.text} ${c.border}`}>
              <Tag size={10} />{post.category}
            </span>
            <span className="flex items-center gap-1.5 text-xs text-cream/30">
              <Clock size={10} />{post.readingTime}
            </span>
            <span className="text-xs text-cream/25">
              {new Date(post.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </span>
          </div>
          <h1 className="font-display font-bold text-cream leading-tight mb-5" style={{ fontSize: "clamp(28px, 4vw, 44px)", letterSpacing: "-0.03em" }}>
            {post.title}
          </h1>
          <p className="text-lg text-cream/50 leading-relaxed">
            {post.description}
          </p>
          <div className="mt-8 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-coral/20 border border-coral/30 flex items-center justify-center">
              <span className="text-xs font-bold text-coral">JD</span>
            </div>
            <div>
              <p className="text-sm font-medium text-cream/80">Jack Dewhurst</p>
              <p className="text-xs text-cream/35">Founder, Paply</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-12 sm:py-16">
        <article>{renderContent(post.content)}</article>

        {/* CTA block */}
        <div className="mt-16 rounded-[20px] border border-coral/20 p-8" style={{ backgroundColor: "rgba(255,77,61,0.04)" }}>
          <div className="border-l-4 border-coral pl-4 mb-5">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-coral/70">Free tool</p>
          </div>
          <h3 className="font-display font-bold text-cream text-xl mb-2" style={{ letterSpacing: "-0.02em" }}>
            Calculate your true people cost
          </h3>
          <p className="text-cream/50 text-sm leading-relaxed mb-5">
            See your total employment cost, NI savings opportunity, and turnover risk — personalised to your industry and headcount.
          </p>
          <Link href="/intelligence"
            className="inline-flex items-center gap-2 bg-coral text-white font-semibold px-5 py-2.5 rounded-full text-sm hover:opacity-90 transition-opacity"
            style={{ boxShadow: "0 4px 16px rgba(255,77,61,0.25)" }}>
            Open the calculator →
          </Link>
        </div>

        {/* More articles */}
        {otherPosts.length > 0 && (
          <div className="mt-16">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-cream/30 mb-6">More from the blog</p>
            <div className="grid sm:grid-cols-2 gap-5">
              {otherPosts.map((p) => {
                const oc = categoryColour(p.category);
                return (
                  <Link key={p.slug} href={`/blog/${p.slug}`}
                    className="group rounded-[20px] border border-white/[0.07] hover:border-white/[0.14] transition-all p-6"
                    style={{ backgroundColor: "#111418" }}>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${oc.bg} ${oc.text} ${oc.border} mb-3`}>
                      {p.category}
                    </span>
                    <h4 className="font-display font-bold text-cream text-base leading-tight group-hover:text-coral/90 transition-colors" style={{ letterSpacing: "-0.01em" }}>
                      {p.title}
                    </h4>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
