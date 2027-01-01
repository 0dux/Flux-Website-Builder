import { Button } from "@/components/ui/button";
import { EASE_OUT } from "@/lib/motion";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) {
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isLoading, onCancel]);

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          aria-describedby="confirm-dialog-desc"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            onClick={isLoading ? undefined : onCancel}
            className="absolute inset-0 bg-foreground/25 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 4 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
          >
            <h2
              id="confirm-dialog-title"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              {title}
            </h2>
            <p
              id="confirm-dialog-desc"
              className="mt-2 text-sm leading-relaxed text-muted-foreground"
            >
              {description}
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <Button
                ref={cancelRef}
                variant="outline"
                size="md"
                onClick={onCancel}
                disabled={isLoading}
              >
                {cancelLabel}
              </Button>
              <Button
                variant={destructive ? "destructive" : "primary"}
                size="md"
                onClick={onConfirm}
                disabled={isLoading}
              >
                {isLoading ? "Working..." : confirmLabel}
              </Button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
