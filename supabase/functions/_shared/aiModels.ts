import { generateResponse } from "npm:@lovable.dev/ai-gateway";

/** Main model (standard GPT-6 Astra) for team AI features; light fallback; fallback is used only when the main model provably never ran. */
export const PRIMARY_MODEL = "openai/gpt-6-astra";
export const FALLBACK_MODEL = "openai/gpt-5.4-mini";

type ErrLike = { code?: string; outcome?: string; httpStatus?: number; remote?: { code?: string | number; type?: string } };

/** True only when the gateway says the request did not start and the cause is the model (unavailable, denied, overloaded). */
export function shouldFallback(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as ErrLike;
  if (e.outcome !== "not_started") return false;
  if (e.code === "permission_denied" || e.code === "rate_limited") return true;
  if (e.code === "operation_failed") return e.httpStatus === 503 || e.httpStatus === 502;
  if (e.code === "request_rejected") {
    const remote = `${e.remote?.code ?? ""} ${e.remote?.type ?? ""}`.toLowerCase();
    return e.httpStatus === 404 || /model/.test(remote);
  }
  return false;
}

type Req = Record<string, unknown> & { model?: string };
type Gen = (req: Req) => Promise<unknown>;

/** Calls the primary model; on a proven not-started model failure, retries once with the fallback. Other errors are thrown unchanged. */
export async function generateWithFallback(req: Req, gen: Gen = (r) => generateResponse(r as never)): Promise<unknown> {
  try {
    return await gen({ ...req, model: PRIMARY_MODEL });
  } catch (err) {
    if (!shouldFallback(err)) throw err;
    console.warn(`AI primary model ${PRIMARY_MODEL} unavailable (${(err as ErrLike).code}); using ${FALLBACK_MODEL}`);
    try {
      return await gen({ ...req, model: FALLBACK_MODEL });
    } catch (err2) {
      console.error(`AI fallback model ${FALLBACK_MODEL} also failed`, err2);
      throw err;
    }
  }
}
