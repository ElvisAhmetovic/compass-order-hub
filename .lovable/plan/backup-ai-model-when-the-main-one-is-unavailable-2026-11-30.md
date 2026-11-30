# Backup AI model when the main one is unavailable

Goal: the assistant, outreach offer drafts, Find spam, service insights and "Learn from replies" keep working if GPT-5.4 mini is switched off, removed or temporarily refused.

## What changes for you
- Nothing visible in normal use; the cheap model stays the main one.
- If the main model is unavailable, the same request is sent once to the backup model, **GPT-6 Astra** (the standard model, also used before today's switch). Answers continue as normal.
- The backup is only used when the main model clearly never started (model unavailable, not allowed, overloaded before starting). For timeouts or unclear failures it does **not** resend, so you are never charged twice or get duplicate drafts — you see the usual error and can try again.
- Errors still show clearly if both models fail.

## Technical details
- New `supabase/functions/_shared/aiModels.ts`:
  - `PRIMARY_MODEL = "openai/gpt-5.4-mini"`, `FALLBACK_MODEL = "openai/gpt-6-astra"` (both on the Responses surface, both current).
  - `shouldFallback(err)`: true only for SDK `GatewayError`s that prove the request did not run — model not found/unavailable, `PermissionDeniedError` for model/vendor/region, `RateLimitError` after SDK retries, 503 pre-execution; false for `NetworkError`, `TimeoutError`, `OperationFailedError`, `outcome: "unknown"`, `PaymentRequiredError`, `RequestRejectedError` (bad payload) and non-gateway errors.
  - `generateWithFallback(req)`: calls `generateResponse` with the primary model; on `shouldFallback` retries once with the fallback, dropping parameters the fallback rejects (e.g. keeps reasoning effort ≥ low, strict JSON schema, tools unchanged). Logs which model answered.
- Replace the direct `generateResponse` calls in `admin-assistant`, `_shared/outreachDraft.ts` (used by `outreach-scan` and `outreach-regenerate`), `outreach-spam-scan`, `service-insights`, `assistant-learn-replies`. Admin assistant tool loop: each turn uses the helper, so a mid-conversation switch keeps working.
- Deno tests (Given/When/Then): unavailable-model error → fallback used once; timeout/unknown outcome → no fallback, error raised; payment error → no fallback; success → fallback never called; both fail → original error surfaced.
- Redeploy the six functions; AGENTS.md rule updated (primary + fallback, fallback only on proven non-execution).
