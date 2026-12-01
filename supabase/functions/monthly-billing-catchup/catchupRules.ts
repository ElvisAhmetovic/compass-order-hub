// Rules for the monthly billing catch-up, kept apart so tests can import them.

// Edge functions are cut off after ~150 s. Stop the fan-out well before that and
// let a fresh run finish the rest. The contracts already fired are never re-fired,
// because a continuation carries the exact list the previous run never reached.
export const RUN_TIME_BUDGET_MS = 100_000;
export const MAX_HOPS = 10;

// True when the fan-out must stop and hand the remaining contracts to a fresh run.
// Never stops while there is nothing left to hand over.
export const shouldStopFanOut = (startedAtMs: number, nowMs: number, remaining: number) =>
  remaining > 0 && nowMs - startedAtMs > RUN_TIME_BUDGET_MS;

// Next continuation number, or null once the continuation limit is reached.
export const nextHop = (hop: number) => (hop + 1 <= MAX_HOPS ? hop + 1 : null);
