import type { PackageComparisonRow } from "@/data/festivalPackages";

type Props = {
  rows: PackageComparisonRow[];
  essentialsLabel?: string;
  signatureLabel?: string;
  className?: string;
};

/**
 * Side-by-side tier comparison, rendered above the tier cards. Uses a plain,
 * wrapping table so it never forces horizontal scroll at narrow widths.
 */
export default function PackageComparisonTable({
  rows,
  essentialsLabel = "Essentials",
  signatureLabel = "Signature",
  className = "",
}: Props) {
  if (rows.length === 0) return null;

  return (
    <div
      className={`w-full overflow-hidden rounded-2xl border border-border bg-surface/30 ${className}`}
    >
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">
          What is included in the {essentialsLabel} and {signatureLabel} packages
        </caption>
        <thead>
          <tr className="border-b border-border">
            <th
              scope="col"
              className="px-3 py-3 text-[11px] font-sans font-medium uppercase tracking-[0.15em] text-text-secondary sm:px-5"
            >
              Compare
            </th>
            <th
              scope="col"
              className="px-3 py-3 text-center text-[11px] font-sans font-medium uppercase tracking-[0.15em] text-text-primary sm:px-5"
            >
              {essentialsLabel}
            </th>
            <th
              scope="col"
              className="px-3 py-3 text-center text-[11px] font-sans font-medium uppercase tracking-[0.15em] text-text-primary sm:px-5"
            >
              {signatureLabel}
            </th>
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
              <td className="px-3 py-3 text-center text-xs text-text-primary sm:px-5 sm:text-sm">
                {row.essentials}
              </td>
              <td className="px-3 py-3 text-center text-xs text-text-primary sm:px-5 sm:text-sm">
                {row.signature}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
