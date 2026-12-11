import type { PackageComparisonRow } from "@/data/festivalPackages";

type Props = {
  rows: PackageComparisonRow[];
  essentialsLabel?: string;
  signatureLabel?: string;
  fullLabel?: string;
  /** Signature renders only for "giza" events (or an explicit override). */
  showSignature?: boolean;
  /** The Full Experience renders for every event. */
  showFull?: boolean;
  className?: string;
};

/**
 * Side-by-side tier comparison, rendered below the itinerary. Uses a plain,
 * wrapping table so it never forces horizontal scroll at narrow widths. Only the
 * tiers that actually render for the region get a column.
 */
export default function PackageComparisonTable({
  rows,
  essentialsLabel = "Essentials",
  signatureLabel = "Signature",
  fullLabel = "Egypt, the full experience",
  showSignature = true,
  showFull = true,
  className = "",
}: Props) {
  if (rows.length === 0) return null;

  const columns = [
    { key: "essentials" as const, label: essentialsLabel, show: true },
    { key: "signature" as const, label: signatureLabel, show: showSignature },
    { key: "full" as const, label: fullLabel, show: showFull },
  ].filter((column) => column.show);

  return (
    <div
      className={`w-full overflow-hidden rounded-2xl border border-border bg-surface/30 ${className}`}
    >
      <table className="w-full border-collapse text-left [overflow-wrap:anywhere]">
        <caption className="sr-only">
          What is included in the {columns.map((c) => c.label).join(", ")} packages
        </caption>
        <thead>
          <tr className="border-b border-border">
            <th
              scope="col"
              className="px-3 py-3 text-[11px] font-sans font-medium uppercase tracking-[0.15em] text-text-secondary sm:px-5"
            >
              Compare
            </th>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className="px-3 py-3 text-center text-[11px] font-sans font-medium uppercase tracking-[0.15em] text-text-primary sm:px-5"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-border last:border-0">
              <th
                scope="row"
                className="px-3 py-3 text-left text-xs font-normal text-text-secondary sm:px-5 sm:text-sm"
              >
                {row.label}
              </th>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className="px-3 py-3 text-center text-xs text-text-primary sm:px-5 sm:text-sm"
                >
                  {row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
