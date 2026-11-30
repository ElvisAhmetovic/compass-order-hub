import { assertEquals } from "jsr:@std/assert@1";
import type { createClient } from "npm:@supabase/supabase-js@2";
import { requireReminderCaller, requireTeam } from "../_shared/assistantAuth.ts";

Deno.test("review-request caller: team member allowed, client refused, scheduler pass checked", async () => {
  const fakeClients = (roles: string[]) => ((_u: string, key: string) => ({
    auth: { getClaims: async () => ({ data: { claims: { sub: "u1", email: "a@b.c" } }, error: null }) },
    from: () => ({ select: () => ({ eq: async () => ({ data: roles.map((role) => ({ role })), error: null }) }) }),
    _key: key,
  })) as unknown as typeof createClient;
  Deno.env.set("SUPABASE_URL", "http://localhost"); Deno.env.set("SUPABASE_ANON_KEY", "anon-test"); Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "svc-test");
  const withAuth = () => new Request("http://localhost", { headers: { Authorization: "Bearer user-token-test" } });
  assertEquals((await requireTeam(withAuth(), fakeClients(["agent"]))) instanceof Response, false);
  assertEquals(((await requireTeam(withAuth(), fakeClients(["client"]))) as Response).status, 403);
  assertEquals(((await requireTeam(new Request("http://localhost"), fakeClients(["agent"]))) as Response).status, 401);
  const check = async (s: string) => s === "right-pass-test";
  const teamOk = (_r: Request) => Promise.resolve({} as never);
  assertEquals(await requireReminderCaller(new Request("http://localhost", { headers: { "x-cron-secret": "right-pass-test" } }), teamOk, "svc", check), null);
  assertEquals((await requireReminderCaller(new Request("http://localhost", { headers: { "x-cron-secret": "nope" } }), teamOk, "svc", check))?.status, 401);
});
