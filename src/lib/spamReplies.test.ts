import { describe, it, expect } from "vitest";
import { splitSpamMove, showsInReplies } from "./spamReplies";

describe("moving replies to spam", () => {
  it("Given a reply linked to an offer, When moving to spam, Then it is refused", () => {
    const r = splitSpamMove([{ id: "a", draft_id: "d1", from_email: "x@y.de" }], new Set());
    expect(r.movable).toHaveLength(0);
    expect(r.protectedRows.map((x) => x.id)).toEqual(["a"]);
  });
  it("Given a reply from a known client, When moving to spam, Then it is refused", () => {
    const r = splitSpamMove([{ id: "b", draft_id: null, from_email: " Client@Firma.de " }], new Set(["client@firma.de"]));
    expect(r.movable).toHaveLength(0);
  });
  it("Given an unknown advert sender, When moving to spam, Then it is moved", () => {
    const r = splitSpamMove([{ id: "c", draft_id: null, from_email: "deals@cars.nl" }], new Set(["client@firma.de"]));
    expect(r.movable.map((x) => x.id)).toEqual(["c"]);
  });
  it("Given a spam reply, When 'Not spam' clears it, Then it is back in Replies", () => {
    expect(showsInReplies({ spam_at: "2026-11-30T09:00:00Z" })).toBe(false);
    expect(showsInReplies({ spam_at: null })).toBe(true);
  });
});

describe("splitSpamMove extra protections", () => {
  it("Given a colleague at a client's company domain, then it is kept", () => {
    const r = splitSpamMove([{ id: "1", draft_id: null, from_email: "boss@firma.de" }], new Set(["client@firma.de"]));
    expect(r.protectedRows).toHaveLength(1);
  });
  it("Given a client on gmail, then other gmail senders can be moved", () => {
    const r = splitSpamMove([{ id: "1", draft_id: null, from_email: "promo@gmail.com" }], new Set(["client@gmail.com"]));
    expect(r.movable).toHaveLength(1);
  });
  it("Given an 'AW:' subject, then it is kept", () => {
    const r = splitSpamMove([{ id: "1", draft_id: null, from_email: "a@b.de", subject: "AW: Angebot" }], new Set());
    expect(r.protectedRows).toHaveLength(1);
  });
});
