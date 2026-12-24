"use client";

/**
 * Cross-component store for the tours a guest has added to their trip from the
 * experiences carousel.
 *
 * Selections flow into the enquiry sheet (as add-ons, the existing behaviour)
 * and into the WhatsApp summary. Kept as a tiny external store so the carousel
 * (which may be rendered in several places) and the enquiry sheet share one
 * source of truth without prop drilling. Safe on the server: the module only
 * ever mutates in response to a user action.
 */

type Listener = () => void;

let selected: string[] = [];
const listeners = new Set<Listener>();

export function subscribeTourSelection(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSelectedTours(): string[] {
  return selected;
}

function emit(): void {
  for (const listener of listeners) listener();
}

export function addTour(id: string): void {
  if (selected.includes(id)) return;
  selected = [...selected, id];
  emit();
}

export function removeTour(id: string): void {
  if (!selected.includes(id)) return;
  selected = selected.filter((tour) => tour !== id);
  emit();
}

/** Toggles a tour and returns its new state (true = added). */
export function toggleTour(id: string): boolean {
  if (selected.includes(id)) {
    removeTour(id);
    return false;
  }
  addTour(id);
  return true;
}

export function isTourSelected(id: string): boolean {
  return selected.includes(id);
}
