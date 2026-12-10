import Link from "next/link";

const VARIANTS = {
  primary:
    "bg-brand text-white shadow-sm hover:bg-brand-dark focus-visible:outline-brand-dark",
  secondary:
    "border border-line bg-white text-ink shadow-sm hover:border-brand hover:text-brand",
  ghost: "text-brand hover:bg-brand-soft",
  danger:
    "bg-status-incompatible text-white shadow-sm hover:opacity-90 focus-visible:outline-status-incompatible",
};

const SIZES = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-base",
  lg: "px-5 py-2.5 text-lg",
};

/**
 * Button — primary navy, secondary outline, ghost, or danger (red,
 * for destructive actions). Renders a Next.js Link when `href` is
 * given, otherwise a <button>.
 * @param {object} props
 * @param {"primary"|"secondary"|"ghost"|"danger"} [props.variant]
 * @param {"sm"|"md"|"lg"} [props.size]
 * @param {string} [props.href] Renders a link instead of a button.
 * @param {string} [props.type]
 * @param {boolean} [props.disabled]
 * @param {(event: object) => void} [props.onClick]
 * @param {string} [props.className]
 * @param {import("react").ReactNode} props.children
 * @returns {import("react").ReactElement}
 */
export default function Button({
  variant = "primary",
  size = "md",
  href,
  type = "button",
  disabled = false,
  onClick,
  className = "",
  children,
  ...rest
}) {
  const classes = [
    "inline-flex items-center justify-center gap-2 rounded-md font-medium",
    "transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    VARIANTS[variant] || VARIANTS.primary,
    SIZES[size] || SIZES.md,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    return (
      <Link href={href} className={classes} aria-disabled={disabled} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={classes}
      {...rest}
    >
      {children}
    </button>
  );
}
