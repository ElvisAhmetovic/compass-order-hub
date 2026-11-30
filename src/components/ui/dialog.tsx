import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"
import { decideOutsideClose, isDialogBusy, isIgnoredOutsideTarget } from "@/lib/dialogClose"

const Dialog = DialogPrimitive.Root

const DialogTrigger = DialogPrimitive.Trigger

const DialogPortal = DialogPrimitive.Portal

const DialogClose = DialogPrimitive.Close

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    )}
    {...props}
  />
))
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName

interface DialogContentProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  /** Click outside / Esc closes the dialog (asks first when something was typed). Default true. */
  allowOutsideClose?: boolean
}

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(({ className, children, allowOutsideClose = true, onInteractOutside, onPointerDownOutside, onEscapeKeyDown, onFocusOutside, ...props }, ref) => {
  const innerRef = React.useRef<HTMLDivElement | null>(null)
  const closeRef = React.useRef<HTMLButtonElement | null>(null)
  const dirtyRef = React.useRef(false)
  const [askDiscard, setAskDiscard] = React.useState(false)

  const setRefs = (node: HTMLDivElement | null) => {
    innerRef.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node
  }

  const markDirty = (e: React.SyntheticEvent) => {
    const t = e.target as HTMLElement
    if (t && t.closest && t.closest("[data-discard-prompt]")) return
    dirtyRef.current = true
  }

  const handleOutside = (event: Event & { preventDefault: () => void; defaultPrevented: boolean; target: EventTarget | null }) => {
    if (event.defaultPrevented) return
    if (isIgnoredOutsideTarget(event.target)) { event.preventDefault(); return }
    const decision = decideOutsideClose({ dirty: dirtyRef.current, busy: isDialogBusy(innerRef.current), allowed: allowOutsideClose })
    if (decision === "close") return
    event.preventDefault()
    if (decision === "ask") setAskDiscard(true)
  }

  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={setRefs}
        onInputCapture={markDirty}
        onChangeCapture={markDirty}
        onPointerDownOutside={(e) => { onPointerDownOutside?.(e); handleOutside(e as unknown as Event & { target: EventTarget | null }) }}
        onInteractOutside={(e) => { onInteractOutside?.(e); if (!e.defaultPrevented && isIgnoredOutsideTarget(e.target)) e.preventDefault() }}
        onFocusOutside={(e) => { onFocusOutside?.(e); e.preventDefault() }}
        onEscapeKeyDown={(e) => {
          onEscapeKeyDown?.(e)
          if (askDiscard) { e.preventDefault(); setAskDiscard(false); return }
          handleOutside(e as unknown as Event & { target: EventTarget | null })
        }}
        className={cn(
          "ui-dialog fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
          className
        )}
        {...props}
      >
        {children}
        {askDiscard && (
          <div data-discard-prompt role="alertdialog" aria-label="Discard changes?" className="ui-discard absolute inset-0 z-10 flex items-center justify-center rounded-[inherit] bg-background/85 backdrop-blur-sm p-6">
            <div className="ui-card w-full max-w-sm rounded-xl border bg-card p-5 shadow-lg">
              <p className="font-semibold text-foreground">Discard changes?</p>
              <p className="mt-1 text-sm text-muted-foreground">You have unsaved changes in this window.</p>
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" autoFocus onClick={() => setAskDiscard(false)} className="ui-btn inline-flex h-9 items-center rounded-md border bg-card px-3 text-sm font-medium hover:bg-accent" data-variant="outline">Keep editing</button>
                <button type="button" onClick={() => { setAskDiscard(false); dirtyRef.current = false; closeRef.current?.click() }} className="ui-btn inline-flex h-9 items-center rounded-md bg-destructive px-3 text-sm font-medium text-destructive-foreground hover:bg-destructive/90" data-variant="destructive">Discard</button>
              </div>
            </div>
          </div>
        )}
        <DialogPrimitive.Close ref={closeRef} className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPortal>
  )
})
DialogContent.displayName = DialogPrimitive.Content.displayName

const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col space-y-1.5 text-center sm:text-left",
      className
    )}
    {...props}
  />
)
DialogHeader.displayName = "DialogHeader"

const DialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
      className
    )}
    {...props}
  />
)
DialogFooter.displayName = "DialogFooter"

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "text-lg font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
))
DialogTitle.displayName = DialogPrimitive.Title.displayName

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
))
DialogDescription.displayName = DialogPrimitive.Description.displayName

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
}
