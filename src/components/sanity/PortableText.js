import { sanityImageUrl } from "@/lib/sanity/images";
import {
  groupPortableTextBlocks,
  isExternalUrl,
} from "@/lib/sanity/portableText";

/**
 * PortableText — renders Sanity portable-text bodies (blog posts,
 * guides, methodology and help pages).
 *
 * Supported: normal/h2/h3/h4 blocks, bullet lists, strong/em/link
 * marks, blockquote, and images (via the Sanity image-URL builder,
 * with alt text). Numbered lists and tables are not supported by the
 * editorial body schema — see the schema — so they are not rendered
 * here. Unknown block types and empty blocks are skipped, never
 * rendered as broken markup.
 *
 * Internal links (hrefs starting with "/") render as plain anchors
 * to /products/<slug> or /guides/<slug> and stay in the same tab;
 * external links open in a new tab with rel="noopener noreferrer".
 * @param {object} props
 * @param {Array<object>|null|undefined} props.value Portable-text blocks.
 * @returns {import("react").ReactElement|null}
 */
export default function PortableText({ value }) {
  const blocks = groupPortableTextBlocks(value);
  if (blocks.length === 0) return null;

  return (
    <div>
      {blocks.map((block, i) => (
        <PortableTextBlock key={block._key || `block-${i}`} block={block} />
      ))}
    </div>
  );
}

/**
 * One block (or one grouped bullet list).
 * @param {object} props
 * @param {object} props.block
 * @returns {import("react").ReactElement|null}
 */
function PortableTextBlock({ block }) {
  if (block._type === "list") {
    return (
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-ink">
        {block.items.map((item, i) => (
          <li key={item._key || `item-${i}`}>
            <PortableTextSpans
              spans={item.children}
              markDefs={item.markDefs}
            />
          </li>
        ))}
      </ul>
    );
  }

  if (block._type === "image") {
    const src = sanityImageUrl(block, { width: 1200 });
    if (!src) return null;
    return (
      <figure className="mt-6 overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={block.alt || ""} className="w-full" loading="lazy" />
        {block.alt ? (
          <figcaption className="px-4 py-2 text-sm text-muted">
            {block.alt}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  if (block._type !== "block") return null;

  const style = block.style || "normal";
  if (style === "h2") {
    return (
      <h2 className="mt-10 text-2xl font-bold text-ink">
        <PortableTextSpans spans={block.children} markDefs={block.markDefs} />
      </h2>
    );
  }
  if (style === "h3") {
    return (
      <h3 className="mt-8 text-xl font-bold text-ink">
        <PortableTextSpans spans={block.children} markDefs={block.markDefs} />
      </h3>
    );
  }
  if (style === "h4") {
    return (
      <h4 className="mt-6 text-lg font-semibold text-ink">
        <PortableTextSpans spans={block.children} markDefs={block.markDefs} />
      </h4>
    );
  }
  if (style === "blockquote") {
    return (
      <blockquote className="mt-6 rounded-r-lg border-l-4 border-brand bg-surface px-4 py-3 italic leading-relaxed text-muted">
        <PortableTextSpans spans={block.children} markDefs={block.markDefs} />
      </blockquote>
    );
  }
  if (style === "normal") {
    return (
      <p className="mt-4 leading-relaxed text-ink">
        <PortableTextSpans spans={block.children} markDefs={block.markDefs} />
      </p>
    );
  }
  return null;
}

/**
 * The spans of one block, with their marks applied.
 * @param {object} props
 * @param {Array<object>} [props.spans]
 * @param {Array<object>} [props.markDefs]
 * @returns {import("react").ReactNode}
 */
function PortableTextSpans({ spans, markDefs }) {
  if (!Array.isArray(spans)) return null;
  const defs = Array.isArray(markDefs) ? markDefs : [];
  return spans.map((span, i) => {
    if (!span || span._type !== "span") return null;
    return (
      <PortableTextSpan
        key={span._key || `span-${i}`}
        span={span}
        markDefs={defs}
      />
    );
  });
}

/**
 * One span, wrapped in its marks (strong, em, link). Unknown marks
 * are ignored — the text still renders.
 * @param {object} props
 * @param {object} props.span
 * @param {Array<object>} props.markDefs
 * @returns {import("react").ReactNode}
 */
function PortableTextSpan({ span, markDefs }) {
  let node = span.text || "";
  for (const mark of span.marks || []) {
    if (mark === "strong") {
      node = <strong>{node}</strong>;
    } else if (mark === "em") {
      node = <em>{node}</em>;
    } else {
      const def = markDefs.find((item) => item._key === mark);
      if (def && def._type === "link" && def.href) {
        node = isExternalUrl(def.href) ? (
          <a
            href={def.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand hover:underline"
          >
            {node}
          </a>
        ) : (
          <a href={def.href} className="font-medium text-brand hover:underline">
            {node}
          </a>
        );
      }
    }
  }
  return node;
}
