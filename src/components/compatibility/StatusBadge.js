import Badge from "@/components/ui/Badge";

const STATUS = {
  compatible: { label: "Compatible", tone: "green" },
  conditional: { label: "Conditional", tone: "amber" },
  incompatible: { label: "Incompatible", tone: "red" },
  unknown: { label: "Unknown", tone: "slate" },
};

/**
 * StatusBadge — the compatibility status of a product against a
 * device. Green/red/amber/slate are reserved for these four statuses
 * and are not used for decorative UI anywhere else.
 * @param {object} props
 * @param {"compatible"|"conditional"|"incompatible"|"unknown"} props.status
 * @returns {import("react").ReactElement}
 */
export default function StatusBadge({ status }) {
  const config = STATUS[status] || STATUS.unknown;
  return <Badge tone={config.tone}>{config.label}</Badge>;
}
