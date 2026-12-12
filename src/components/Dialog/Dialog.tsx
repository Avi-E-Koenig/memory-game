import { type ReactNode, useLayoutEffect, useRef } from 'react';
import './Dialog.css';

type Props = {
  /** Id of the heading that names the dialog, or `label` when there is no heading. */
  labelledBy?: string;
  label?: string;
  describedBy?: string;
  /** Called on Esc (or Back on Android). */
  onCancel?: () => void;
  children: ReactNode;
};

/**
 * Open for as long as it is rendered. The native modal dialog brings the focus trap, the inert
 * page and Esc. A layout effect, because its cleanup runs while the dialog is still in the page:
 * only then can close() hand the focus back to the element that had it before.
 */
export function Dialog({ labelledBy, label, describedBy, onCancel, children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby={labelledBy}
      aria-label={label}
      aria-describedby={describedBy}
      onCancel={onCancel}
    >
      {children}
    </dialog>
  );
}
