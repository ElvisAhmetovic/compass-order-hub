// Rules for the monthly invoice sender, kept apart so tests can import them.

// Edge functions are cut off after ~150 s. Stop well before that and hand the rest to a fresh run.
export const RUN_TIME_BUDGET_MS = 100_000;
export const shouldHandOff = (startedAtMs: number, nowMs: number, singleContract: boolean) =>
  !singleContract && nowMs - startedAtMs > RUN_TIME_BUDGET_MS;

// Must match the in-app invoice accounts (German Bank + Media Marketing Payoneer).
export const BANK_ACCOUNTS: Array<{ label: string; iban: string; bic?: string; bank?: string; accountHolder?: string; blz?: string; account?: string; sortCode?: string }> = [
  { label: "German Bank Account", iban: "DE91240703680071572200", bic: "DEUTDE2HP22", bank: "Postbank/DSL Ndl of Deutsche Bank", accountHolder: "Dr. Selmin Huzbasic" },
  { label: "Media Marketing Limited", iban: "LU574080000049188578", bic: "BCIRLULL", bank: "Payoneer" },
];
