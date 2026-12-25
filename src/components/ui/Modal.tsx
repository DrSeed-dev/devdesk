import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import Button from "./Button";

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

// Things a keyboard user can land on with the Tab key.
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// A dialog that behaves properly for people who use a keyboard or a screen
// reader:
//   - When it opens, focus moves into it (to the first field, if there is one).
//   - Tab and Shift+Tab stay inside it instead of wandering behind it.
//   - The page behind it is switched off ("inert"), so nothing there can be
//     reached or read while the dialog is open.
//   - When it closes, focus goes back to the button that opened it.
//   - Escape or a click on the dark area closes it.
function Modal({ title, onClose, children }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  // Remember what had focus before the dialog opened. This must happen while
  // the dialog is first drawn: a field with autoFocus grabs focus a moment
  // later, and by then the button that opened the dialog would be forgotten.
  const [opener] = useState<HTMLElement | null>(() =>
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null,
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const panel = panelRef.current;

    // A field that asked for focus itself (autoFocus) keeps it.
    if (panel && !panel.contains(document.activeElement)) {
      const target =
        bodyRef.current?.querySelector<HTMLElement>(FOCUSABLE) ??
        panel.querySelector<HTMLElement>(FOCUSABLE) ??
        panel;
      target.focus();
    }

    // The dialog is drawn outside the app's root element (see createPortal
    // below), so switching the root off does not switch the dialog off too.
    const appRoot = document.getElementById("root");
    const wasInert = appRoot?.inert ?? false;

    if (appRoot) {
      appRoot.inert = true;
    }

    return () => {
      if (appRoot) {
        appRoot.inert = wasInert;
      }

      if (opener && document.contains(opener)) {
        opener.focus();
      }
    };
  }, [opener]);

  function keepFocusInside(event: ReactKeyboardEvent<HTMLDivElement>) {
    const panel = panelRef.current;

    if (event.key !== "Tab" || !panel) {
      return;
    }

    const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));

    if (items.length === 0) {
      event.preventDefault();
      return;
    }

    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || active === panel)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={keepFocusInside}
        className="relative z-10 flex max-h-[85vh] w-full max-w-lg flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl outline-none dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2
            id={titleId}
            className="text-base font-semibold text-slate-950 dark:text-slate-100"
          >
            {title}
          </h2>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={16} />
          </Button>
        </div>

        <div ref={bodyRef} className="thin-scrollbar overflow-y-auto px-5 py-4">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
