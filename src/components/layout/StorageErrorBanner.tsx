import { useEffect, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { STORAGE_ERROR_EVENT } from "../../lib/storedData";
import Button from "../ui/Button";

// Shows a warning when the browser refuses to save your data, so a change is
// never lost silently.
function StorageErrorBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    function show() {
      setIsVisible(true);
    }

    window.addEventListener(STORAGE_ERROR_EVENT, show);
    return () => window.removeEventListener(STORAGE_ERROR_EVENT, show);
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <div
      role="alert"
      className="mx-3 mt-3 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
    >
      <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />

      <p className="min-w-0 flex-1">
        DevDesk couldn't save your latest change. This browser's storage may be
        full or blocked, which private browsing can cause. Your changes will be
        lost if you reload. Use the Backup button in the top bar to download
        your data now.
      </p>

      <Button type="button" variant="ghost" onClick={() => setIsVisible(false)}>
        Dismiss
      </Button>
    </div>
  );
}

export default StorageErrorBanner;
