"use client";

import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

type Tone = "success" | "error";
interface Toast {
  id: number;
  tone: Tone;
  message: string;
}

const ToastContext = createContext<(message: string, tone?: Tone) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((message: string, tone: Tone = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, tone, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === "error" ? 7000 : 4000);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <LazyMotion features={domAnimation} strict>
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4" aria-live="polite" role="status">
          <AnimatePresence>
            {toasts.map((t) => (
              <m.div
                key={t.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className={`pointer-events-auto w-full max-w-md rounded-2xl border-2 border-ink px-4 py-3 text-sm font-bold shadow-[var(--shadow-sticker)] ${
                  t.tone === "error" ? "bg-pink-soft text-ink" : "bg-teal-soft text-ink"
                }`}
              >
                {t.tone === "error" ? "⚠️ " : "✓ "}
                {t.message}
              </m.div>
            ))}
          </AnimatePresence>
        </div>
      </LazyMotion>
    </ToastContext.Provider>
  );
}
