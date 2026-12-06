import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "./Form";
import styles from "./ConfirmDialog.module.css";

interface ConfirmDialogProps {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Boîte de confirmation accessible (élément <dialog> natif : focus, Échap). */
export function ConfirmDialog({ title, children, confirmLabel, onConfirm, onCancel }: Readonly<ConfirmDialogProps>) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal?.();
    return () => dialog?.close?.();
  }, []);

  return (
    <dialog ref={dialogRef} className={styles.dialog} onCancel={onCancel} aria-labelledby="confirm-dialog-title">
      <h2 id="confirm-dialog-title" className={styles.title}>
        {title}
      </h2>
      <div className={styles.message}>{children}</div>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onCancel}>
          Annuler
        </Button>
        <Button variant="danger" onClick={onConfirm} className={styles.confirm}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
