import { Check, Minus } from "lucide-react";
import type { ComparisonCell, PackageComparisonGroup } from "@/data/festivalPackages";

type Props = {
  groups: PackageComparisonGroup[];
  essentialsLabel?: string;
  signatureLabel?: string;
  fullLabel?: string;
  /** Signature renders only for "giza" events (or an explicit override). */
  showSignature?: boolean;
  /** The Full Experience renders for every event. */
  showFull?: boolean;
  className?: string;
};

type Column = { key: "essentials" | "signature" | "full"; label: string };

/** A check, a dash or a short word, used identically in the table and cards. */
function Cell({ value }: { value: ComparisonCell }) {
  if (value === "yes") {
    return (
      <>
        <Check size={16} className="mx-auto text-accent-gold-ink" aria-hidden />
        <span className="sr-only">Included</span>
      </>
    );
  }
  if (value === "no") {
    return (
      <>
        <Minus size={16} className="mx-auto text-text-secondary/50" aria-hidden />
        <span className="sr-only">Not included</span>
      </>
    );
  }
  if (value === "optional") {
    return <span className="text-xs uppercase tracking-[0.1em] text-text-secondary">Optional</span>;
  }
  return <span className="text-text-primary">{value}</span>;
}

/**
 * Side-by-side tier comparison, grouped by theme. A wrapping table on wider
 * screens and stacked cards under 640px, so it never forces horizontal scroll.
 * Only the tiers that actually render for the event get a column.
 */
export default function PackageComparisonTable({
  groups,
  essentialsLabel = "Essentials",
  signatureLabel = "Signature",
  fullLabel = "Egypt, the full experience",
  showSignature = true,
  showFull = true,
  className = "",
}: Props) {
  if (groups.length === 0) return null;

  const allColumns: Column[] = [
    { key: "essentials", label: essentialsLabel },
    { key: "signature", label: signatureLabel },
    { key: "full", label: fullLabel },
  ];
  const columns = allColumns.filter((column) => {
    if (column.key === "signature") return showSignature;
    if (column.key === "full") return showFull;
    return true;
  });

  return (
    <div className={className}>
      {/* Table — 640px and up */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface/30 sm:block">
        <table className="w-full border-collapse text-left [overflow-wrap:anywhere]">
          <caption className="sr-only">
            What is included in the {columns.map((c) => c.label).join(", ")} packages
          </caption>
          <thead>
            <tr className="border-b border-border">
              <th
                scope="col"
                className="px-5 py-3 text-[11px] font-sans font-medium uppercase tracking-[0.15em] text-text-secondary"
              >
                What&apos;s included
              </th>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className="px-5 py-3 text-center text-[11px] font-sans font-medium uppercase tracking-[0.15em] text-text-primary"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((group) => (
            <tbody key={group.group} className="border-b border-border last:border-0">
              <tr className="bg-surface/50">
                <th
                  scope="colgroup"
                  colSpan={columns.length + 1}
                  className="px-5 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-gold-ink"
                >
                  {group.group}
                </th>
              </tr>
              {group.rows.map((row) => (
                <tr key={`${group.group}-${row.label}`} className="border-b border-border/60 last:border-0">
                  <th
                    scope="row"
                    className="px-5 py-3 text-left text-xs font-normal text-text-secondary sm:text-sm"
                  >
                    {row.label}
                  </th>
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className="px-5 py-3 text-center text-xs text-text-primary sm:text-sm"
                    >
                      <Cell value={row[column.key]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>

      {/* Stacked cards — under 640px */}
      <div className="space-y-6 sm:hidden">
        {columns.map((column) => (
          <div key={column.key} className="overflow-hidden rounded-2xl border border-border bg-surface/30">
            <h3 className="border-b border-border bg-surface/50 px-4 py-3 font-serif text-lg text-text-primary">
              {column.label}
            </h3>
            <div className="divide-y divide-border/60">
              {groups.map((group) => (
                <div key={group.group} className="px-4 py-3">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-gold-ink">
                    {group.group}
                  </p>
                  <ul className="space-y-2">
                    {group.rows.map((row) => (
                      <li
                        key={`${group.group}-${row.label}`}
                        className="flex items-start justify-between gap-3 text-sm text-text-secondary"
                      >
                        <span className="flex-1">{row.label}</span>
                        <span className="shrink-0 text-right">
                          <Cell value={row[column.key]} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
