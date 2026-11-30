import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";

type SpamRow = { id: string; from_email: string; from_name: string | null; subject: string | null; received_at: string; spam_reason: string | null };

export function useSpamReplies() {
  const [rows, setRows] = useState<SpamRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any).from("outreach_replies")
      .select("id, from_email, from_name, subject, received_at, spam_reason").not("spam_at", "is", null)
      .order("received_at", { ascending: false }).limit(500);
    if (error) setError(error.message); else { setError(null); setRows((data ?? []) as SpamRow[]); }
  }, []);
  useEffect(() => { load(); }, [load]);
  return { rows, error, load };
}

export default function SpamRepliesPanel({ rows, error, reload }: { rows: SpamRow[]; error: string | null; reload: () => void }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmDel, setConfirmDel] = useState<string[] | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = supabase as any;

  const notSpam = async (ids: string[]) => {
    const { error } = await sb.from("outreach_replies").update({ spam_at: null, spam_reason: null, spam_by: null }).in("id", ids);
    if (error) toast({ title: "Could not restore", description: error.message, variant: "destructive" });
    else toast({ title: `${ids.length} sent back to Replies` });
    setSelected(new Set()); reload();
  };
  const doDelete = async () => {
    if (!confirmDel) return;
    const { data, error } = await sb.from("outreach_replies").delete().in("id", confirmDel).select("id");
    if (error) toast({ title: "Could not delete", description: error.message, variant: "destructive" });
    else toast({ title: `${data?.length ?? 0} deleted` });
    setConfirmDel(null); setSelected(new Set()); reload();
  };

  if (error) return (
    <div className="text-center py-8 space-y-2">
      <p className="text-destructive">Could not load spam: {error}</p>
      <Button variant="outline" onClick={reload}>Try again</Button>
    </div>
  );
  if (!rows.length) return <p className="text-center py-8 text-muted-foreground">No spam. Replies you move to spam from AI Outreach show up here.</p>;
  const all = rows.every((r) => selected.has(r.id));
  const toggle = (id: string) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2 cursor-pointer">
          <Checkbox checked={all} onCheckedChange={(c) => setSelected(c ? new Set(rows.map((r) => r.id)) : new Set())} aria-label="Select all spam" />
          Select all
        </label>
        {selected.size > 0 && <>
          <span className="font-semibold">{selected.size} selected</span>
          <Button size="sm" variant="outline" onClick={() => notSpam([...selected])}>Not spam</Button>
          <Button size="sm" variant="destructive" onClick={() => setConfirmDel([...selected])}>Delete</Button>
        </>}
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-8" />
            <TableHead>Sender</TableHead>
            <TableHead>Subject</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.id}>
              <TableCell><Checkbox checked={selected.has(r.id)} onCheckedChange={() => toggle(r.id)} aria-label={`Select spam from ${r.from_email}`} /></TableCell>
              <TableCell><p className="font-medium">{r.from_name || r.from_email}</p><p className="text-xs text-muted-foreground">{r.from_email}</p></TableCell>
              <TableCell>{r.subject || "(no subject)"}</TableCell>
              <TableCell><Badge variant="destructive">{r.spam_reason || "Spam"}</Badge></TableCell>
              <TableCell>{format(new Date(r.received_at), "dd.MM.yyyy HH:mm")}</TableCell>
              <TableCell className="text-right space-x-2 whitespace-nowrap">
                <Button size="sm" variant="outline" onClick={() => notSpam([r.id])}>Not spam</Button>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setConfirmDel([r.id])}>Delete</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <AlertDialog open={!!confirmDel} onOpenChange={(o) => !o && setConfirmDel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {confirmDel?.length} spam {confirmDel?.length === 1 ? "mail" : "mails"}?</AlertDialogTitle>
            <AlertDialogDescription>This removes them permanently. It cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={doDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
