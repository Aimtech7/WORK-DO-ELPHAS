import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"
import { useModalStack } from "@/contexts/ModalStackContext"
import { useLayout } from "@/contexts/LayoutContext"

const useIsRtl = () => {
  try {
    const { position } = useLayout();
    return position === 'right';
  } catch {
    if (typeof document !== 'undefined') {
      return document.documentElement.dir === 'rtl' || document.documentElement.getAttribute('dir') === 'rtl';
    }
    return false;
  }
};

const Dialog = DialogPrimitive.Root

const DialogTrigger = DialogPrimitive.Trigger

const DialogPortal = DialogPrimitive.Portal

const DialogClose = DialogPrimitive.Close

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay> & { modalId?: string }
>(({ className, modalId, ...props }, ref) => {
  const { getZIndex, modalStack } = useModalStack();
  const zIndex = modalId ? getZIndex(modalId) : 50;
  const modalIndex = modalStack.indexOf(modalId || '');
  const isFirstModal = modalIndex <= 0;

  return (
    <DialogPrimitive.Overlay
      ref={ref}
      className={cn(
        "fixed inset-0 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        isFirstModal ? "bg-black/30" : "bg-black/25",
        className
      )}
      style={{ zIndex }}
      onPointerDown={(e) => {
        // Allow clicks on elements with higher z-index (like FloatingChatGpt)
        const target = e.target as HTMLElement;
        const targetZIndex = parseInt(window.getComputedStyle(target).zIndex) || 0;
        if (targetZIndex > zIndex) {
          return;
        }
        // Allow ChatGPT button clicks
        if (target.closest('[data-chatgpt-button]')) {
          e.stopPropagation();
          return;
        }
      }}
      {...props}
    />
  );
})
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { modalId?: string; dir?: "ltr" | "rtl" }
>(({ className, children, modalId, dir, ...props }, ref) => {
  const { registerModal, unregisterModal, getZIndex, modalStack } = useModalStack();
  const [currentModalId] = React.useState(() => modalId || `modal-${Date.now()}-${Math.random()}`);
  const isRtl = useIsRtl();
  const direction = dir || (isRtl ? "rtl" : "ltr");

  React.useEffect(() => {
    registerModal(currentModalId);
    return () => unregisterModal(currentModalId);
  }, [currentModalId, registerModal, unregisterModal]);

  const zIndex = getZIndex(currentModalId);

  return (
    <DialogPortal>
      <DialogOverlay modalId={currentModalId} />
      <DialogPrimitive.Content
        ref={ref}
        dir={direction}
        className={cn(
          "fixed left-[50%] top-[50%] grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg pointer-events-auto text-start",
          isRtl ? "text-right" : "text-left",
          className
        )}
        style={{ zIndex: zIndex + 1 }}
        onPointerDownOutside={(e) => {
          const target = e.target as Element;
          if (target.closest('[data-chatgpt-button]') || target.closest('[data-chatgpt-modal]')) {
            e.preventDefault();
            return;
          }
          // Prevent closing when clicking outside
          e.preventDefault();
        }}
        onInteractOutside={(e) => {
          const target = e.target as Element;
          if (target.closest('[data-chatgpt-button]') || target.closest('[data-chatgpt-modal]')) {
            e.preventDefault();
            return;
          }
          // Prevent closing when clicking outside
          e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          // Only close if this is the topmost modal
          // if (modalStack[modalStack.length - 1] !== currentModalId) {
          //   e.preventDefault();
          // }
          const chatGptModal = document.querySelector('[data-chatgpt-modal="true"]');
          if (chatGptModal) {
            e.preventDefault();
          }
        }}
        {...props}
      >
        {children}
        <DialogPrimitive.Close
          className={cn(
            "absolute top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground",
            isRtl ? "left-4 right-auto" : "right-4 left-auto"
          )}
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPortal>
  );
})
DialogContent.displayName = DialogPrimitive.Content.displayName

const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  const isRtl = useIsRtl();
  return (
    <div
      className={cn(
        "flex flex-col space-y-1.5 text-center border-b pb-3",
        isRtl ? "sm:text-right pl-8 pr-0" : "sm:text-left pr-8 pl-0",
        className
      )}
      {...props}
    />
  );
}
DialogHeader.displayName = "DialogHeader"

const DialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t pt-3",
      className
    )}
    {...props}
  />
)
DialogFooter.displayName = "DialogFooter"

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => {
  const isRtl = useIsRtl();
  return (
    <DialogPrimitive.Title
      ref={ref}
      className={cn(
        "text-lg font-semibold leading-none tracking-tight text-start",
        isRtl ? "text-right" : "text-left",
        className
      )}
      {...props}
    />
  );
})
DialogTitle.displayName = DialogPrimitive.Title.displayName

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => {
  const isRtl = useIsRtl();
  return (
    <DialogPrimitive.Description
      ref={ref}
      className={cn(
        "text-sm text-muted-foreground text-start",
        isRtl ? "text-right" : "text-left",
        className
      )}
      {...props}
    />
  );
})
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
