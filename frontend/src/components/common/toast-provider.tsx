import type { ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";

import { ToastContext } from "../../hooks/use-toast";
import type { ShowToast, ToastAction } from "../../hooks/use-toast";

import "./Toast.scss";

interface Toast {
  id: number;
  message: string;
  action?: ToastAction;
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = useCallback<ShowToast>(
    (message, action) => setToast({ id: Date.now(), message, action }),
    [],
  );

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), toast.action ? 6_000 : 3_500);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={showToast}>
      {children}

      <div className="toast-area" role="status">
        {toast && (
          <div key={toast.id} className="toast">
            <span>{toast.message}</span>

            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onSelect();
                  setToast(null);
                }}
              >
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext>
  );
}
