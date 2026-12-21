/**
 * Short "Planning from the US or UK?" block shown on every festival page.
 * Practical arrival/Visa guidance only — no invented flight times or fares.
 */
export default function PlanningBlock() {
  return (
    <div className="rounded-2xl border border-border bg-surface/40 p-6">
      <h2 className="font-serif text-2xl text-text-primary">Planning from the US or UK?</h2>
      <ul className="mt-4 space-y-3 text-sm leading-relaxed text-text-secondary">
        <li>
          Fly into Cairo International Airport (CAI). From there a private transfer takes you to your
          hotel in Giza or Cairo, arranged as part of your travel package.
        </li>
        <li>
          Most US and UK visitors need a visa. Apply through the official Egypt e-visa portal at{" "}
          <a
            href="https://www.visa2egypt.gov.eg"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent-gold-ink underline underline-offset-2"
          >
            visa2egypt.gov.eg
          </a>{" "}
          before you travel.
        </li>
        <li>
          Check airlines for current flight schedules and connections from your city, and allow for the
          transfer time from the airport to Giza.
        </li>
      </ul>
    </div>
  );
}
