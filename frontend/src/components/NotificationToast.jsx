import { useState, useEffect, useCallback } from 'react';
import { X, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

function ToastCard({ toast, onDismiss }) {
  const [exiting, setExiting] = useState(false);
  const isIncome = toast.type === 'INCOME';

  const dismiss = useCallback(() => {
    setExiting(true);
    setTimeout(() => onDismiss(toast.id), 250);
  }, [onDismiss, toast.id]);

  useEffect(() => {
    const t = setTimeout(dismiss, 4500);
    return () => clearTimeout(t);
  }, [dismiss]);

  return (
    <div
      className={`cathedral-card relative flex items-start gap-3 w-[min(320px,calc(100vw-2rem))] p-4 overflow-hidden shadow-2xl transition-all duration-250 ${
        exiting ? 'opacity-0 translate-x-6' : 'opacity-100 translate-x-0 animate-slide-in-right'
      }`}
    >
      <div
        className={`shrink-0 w-9 h-9 rounded-lg border flex items-center justify-center ${
          isIncome
            ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-600 dark:text-emerald-300'
            : 'bg-rose-500/15 border-rose-400/40 text-rose-600 dark:text-rose-300'
        }`}
      >
        {isIncome ? <ArrowDownLeft size={16} strokeWidth={2} /> : <ArrowUpRight size={16} strokeWidth={2} />}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-medium text-[#8b7345] dark:text-[#d8b15e]">
          {isIncome ? 'รายรับใหม่' : 'รายจ่ายใหม่'}
        </p>
        <p className="text-sm font-medium text-zinc-900 dark:text-[#FFF7DF] truncate">
          {toast.description}
        </p>
        <p
          className={`text-sm font-bold tabular-nums mt-0.5 ${
            isIncome ? 'text-emerald-600 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300'
          }`}
        >
          {isIncome ? '+' : '-'}฿{Number(toast.amount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
        </p>
      </div>

      <button
        onClick={dismiss}
        className="btn-ghost p-1 shrink-0"
        aria-label="ปิดการแจ้งเตือน"
      >
        <X size={14} />
      </button>

      <div
        className={`absolute bottom-0 left-0 right-0 h-[2px] origin-left ${
          isIncome ? 'bg-emerald-400' : 'bg-rose-400'
        }`}
        style={{ animation: 'progress-shrink 4.5s linear forwards' }}
      />
    </div>
  );
}

export default function NotificationToast({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-24 lg:bottom-6 right-4 lg:right-6 z-[200] flex flex-col gap-2.5 items-end pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <ToastCard toast={t} onDismiss={onDismiss} />
        </div>
      ))}
    </div>
  );
}
