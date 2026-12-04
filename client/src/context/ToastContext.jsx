import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

let nextToastId = 1;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (type, message, durationMs = 4000) => {
      const id = nextToastId++;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      if (durationMs > 0) {
        setTimeout(() => dismiss(id), durationMs);
      }
      return id;
    },
    [dismiss],
  );

  const toast = {
    success: (msg) => push("success", msg),
    error: (msg) => push("error", msg, 5500),
    info: (msg) => push("info", msg),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((item) => {
          const Icon =
            item.type === "success"
              ? CheckCircle2
              : item.type === "error"
                ? AlertCircle
                : Info;
          const colors =
            item.type === "success"
              ? "border-emerald-200 bg-white text-zinc-900 dark:border-emerald-500/30 dark:bg-zinc-900 dark:text-zinc-100"
              : item.type === "error"
                ? "border-rose-200 bg-white text-zinc-900 dark:border-rose-500/30 dark:bg-zinc-900 dark:text-zinc-100"
                : "border-indigo-200 bg-white text-zinc-900 dark:border-indigo-500/30 dark:bg-zinc-900 dark:text-zinc-100";
          const iconColor =
            item.type === "success"
              ? "text-emerald-600 dark:text-emerald-400"
              : item.type === "error"
                ? "text-rose-600 dark:text-rose-400"
                : "text-indigo-600 dark:text-indigo-400";

          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg transition-all ${colors}`}
            >
              <Icon size={18} className={`mt-0.5 shrink-0 ${iconColor}`} />
              <p className="flex-1 text-sm font-medium leading-5">
                {item.message}
              </p>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="rounded-md p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
};
