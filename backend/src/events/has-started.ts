/** An event has started from its exact start time onwards. */
export const hasStarted = (startsAt: string, now: Date): boolean => new Date(startsAt) <= now;
