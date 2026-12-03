/** Cost limits for the admin assistant: how much history and tool output each AI call resends. */
export const HISTORY_MESSAGES = 12;
export const TOOL_OUTPUT_CHARS = 6000;

/** Serialises a tool result, cutting it to `max` characters with a visible note so the model knows data was cut. */
export function toolOutput(result: unknown, max = TOOL_OUTPUT_CHARS): string {
  const s = JSON.stringify(result) ?? "null";
  if (s.length <= max) return s;
  return s.slice(0, max) + ` …[cut: ${s.length - max} more characters; narrow the filters or ask for fewer rows]`;
}
