import Link from "next/link";

export type BreadcrumbItem = {
  name: string;
  path: string;
};

/**
 * Visible breadcrumb trail. Mirrors the BreadcrumbList JSON-LD emitted by the
 * page, so the structured data always describes what the visitor can see. The
 * final item is the current page and is not a link.
 */
export default function Breadcrumbs({
  items,
  className = "",
}: {
  items: BreadcrumbItem[];
  className?: string;
}) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={`container-x mx-auto max-w-6xl pt-6 ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-secondary">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.path} className="flex items-center gap-2">
              {index > 0 && (
                <span aria-hidden className="text-text-secondary/50">
                  /
                </span>
              )}
              {isLast ? (
                <span aria-current="page" className="text-accent-gold-ink">
                  {item.name}
                </span>
              ) : (
                <Link
                  href={item.path}
                  className="transition-colors hover:text-accent-gold-ink"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
