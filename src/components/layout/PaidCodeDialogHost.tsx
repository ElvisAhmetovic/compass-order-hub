import { useState, useSyncExternalStore } from "react";
import {
  AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock, Loader2 } from "lucide-react";
import { paidCodeStore } from "@/lib/paidLock";

export function PaidCodeDialogHost() {
  const req = useSyncExternalStore(paidCodeStore.subscribe, paidCodeStore.get, paidCodeStore.get);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const close = () => { setCode(""); setError(null); paidCodeStore.cancel(); };
  const submit = async () => {
    if (!/^\d{4}$/.test(code)) { setError("Enter the 4-digit code"); return; }
    setBusy(true);
    const err = await paidCodeStore.submit(code);
    setBusy(false);
    if (err) setError(err); else { setCode(""); setError(null); }
  };
  return (
    <AlertDialog open={!!req} onOpenChange={(open) => { if (!open && !busy) close(); }}>
      <AlertDialogContent className="ui-dialog max-w-sm">
        <AlertDialogHeader>
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Lock className="h-4 w-4" /></span>
            <div className="space-y-1.5 text-left">
              <AlertDialogTitle>Enter code to mark as Paid</AlertDialogTitle>
              <AlertDialogDescription>Only the owners can mark things Paid. Ask them for today's 4-digit code.</AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>
        <form onSubmit={(e) => { e.preventDefault(); void submit(); }} className="space-y-2">
          <Input aria-label="Paid code" autoFocus inputMode="numeric" maxLength={4} value={code}
            onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setError(null); }}
            className="text-center text-2xl tracking-[0.5em]" placeholder="••••" />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <AlertDialogFooter>
            <Button type="button" variant="outline" onClick={close} disabled={busy}>Cancel</Button>
            <Button type="submit" disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Unlock</Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
