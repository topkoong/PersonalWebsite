/** Separates events that are over from those to come. The closest to today are first. */
export function splitEvents(events, now = Date.now()) {
  const byStart = events.toSorted((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  return {
    upcoming: byStart.filter(event => !isOver(event, now)),
    past: byStart.filter(event => isOver(event, now)).reverse(),
  };
}

/** An event is over when it has ended, not when it has started. */
export const isOver = ({ endsAt }, now = Date.now()) => new Date(endsAt) < now;
