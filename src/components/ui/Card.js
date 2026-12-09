import Link from "next/link";

/**
 * Card — a bordered, separated content block (ARCHITECTURE.md §5).
 * Cards always have a visible border; separation never relies on
 * whitespace alone. Renders as a link when `href` is given.
 * @param {object} props
 * @param {string} [props.title]
 * @param {string} [props.description]
 * @param {string} [props.href] Renders the whole card as a link.
 * @param {import("react").ReactNode} [props.children]
 * @param {string} [props.className]
 * @returns {import("react").ReactElement}
 */
export default function Card({
  title,
  description,
  href,
  children,
  className = "",
}) {
  const classes = [
    "rounded-lg border border-line bg-white p-5 shadow-sm",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {title ? (
        <h3 className="text-lg font-semibold text-ink">{title}</h3>
      ) : null}
      {description ? (
        <p className="mt-1 text-sm text-muted">{description}</p>
      ) : null}
      {children}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={`${classes} block transition-colors hover:border-brand`}
      >
        {content}
      </Link>
    );
  }

  return <div className={classes}>{content}</div>;
}
