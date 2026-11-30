import { useSyncExternalStore } from "react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { confirmStore } from "@/lib/confirmAction";
import { cn } from "@/lib/utils";
import { AlertTriangle, HelpCircle } from "lucide-react";

export function ConfirmDialogHost() {
  const req = useSyncExternalStore(confirmStore.subscribe, confirmStore.get, confirmStore.get);
  return (
    <AlertDialog open={!!req} onOpenChange={(open) => { if (!open) confirmStore.answer(false); }}>
      <AlertDialogContent className="ui-dialog max-w-md">
        <AlertDialogHeader>
          <div className="flex items-start gap-3">
            <span className={cn("mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
              req?.destructive ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary")}>
              {req?.destructive ? <AlertTriangle className="h-4 w-4" /> : <HelpCircle className="h-4 w-4" />}
            </span>
            <div className="space-y-1.5 text-left">
              <AlertDialogTitle>{req?.title}</AlertDialogTitle>
              <AlertDialogDescription>{req?.message}</AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => confirmStore.answer(false)}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => confirmStore.answer(true)}
            className={cn(req?.destructive && buttonVariants({ variant: "destructive" }))}
          >
            {req?.confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
