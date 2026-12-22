import type { Person } from "../types";

const DAY = 24 * 60;

/** Minutes between the call time ("07:15") and the actual pickup; negative when early. */
export function delayMinutes(person: Pick<Person, "pickupTime" | "recoveredAt">): number | undefined {
  if (!person.pickupTime || !person.recoveredAt) return undefined;
  const [hours, minutes] = person.pickupTime.split(":").map(Number);
  const picked = new Date(person.recoveredAt);
  const late = picked.getHours() * 60 + picked.getMinutes() - (hours * 60 + minutes);
  // Night shoots: called 23:50 and picked up 00:10 is 20 minutes late, not 23 hours early.
  if (late < -DAY / 2) return late + DAY;
  if (late > DAY / 2) return late - DAY;
  return late;
}
