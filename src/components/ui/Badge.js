const TONES = {
  neutral: "border border-line bg-surface text-ink",
  navy: "border border-brand/20 bg-brand-soft text-brand",
  green: "bg-status-compatibleSoft text-status-compatible",
  red: "bg-status-incompatibleSoft text-status-incompatible",
  amber: "bg-status-conditionalSoft text-status-conditional",
  slate: "bg-status-unknownSoft text-status-unknown",
};

/**
 * Badge — a small pill label. The green/red/amber/slate tones are
 * reserved for compatibility statuses; use `neutral` or `navy` for
 * anything else.
 * @param {object} props
 * @param {"neutral"|"navy"|"green"|"red"|"amber"|"slate"} [props.tone]
 * @param {import("react").ReactNode} props.children
 * @param {string} [props.className]
 * @returns {import("react").ReactElement}
 */
export default function Badge({ tone = "neutral", children, className = "" }) {
  const classes = [
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
    TONES[tone] || TONES.neutral,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <span className={classes}>{children}</span>;
}
