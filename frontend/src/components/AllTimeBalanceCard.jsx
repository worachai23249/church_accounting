import { Landmark, Banknote, Building2 } from 'lucide-react';
import { isCashFlowTransaction, isBankDeposited } from '../services/notificationService';

export default function AllTimeBalanceCard({
  transactions = [],
  fmt,
  yearFormat = 'CE',
}) {
  const formatYearLabel = (year) => (yearFormat === 'BE' ? year + 543 : year);

  let bankBalanceRaw = 0;
  let pendingBankBalanceRaw = 0;
  let minYear = null;
  let maxYear = null;

  transactions.forEach((t) => {
    const amount = parseFloat(t?.amount) || 0;
    if (isCashFlowTransaction(t)) {
      const signed = t.type === 'INCOME' ? amount : -amount;
      if (isBankDeposited(t)) {
        bankBalanceRaw += signed;
      } else {
        pendingBankBalanceRaw += signed;
      }
    }

    const year = parseInt(String(t?.transaction_date || '').split('-')[0], 10);
    if (Number.isFinite(year)) {
      if (minYear === null || year < minYear) minYear = year;
      if (maxYear === null || year > maxYear) maxYear = year;
    }
  });

  const round2 = (n) => Math.round(n * 100) / 100;
  const bankBalance = round2(bankBalanceRaw);
  const pendingBankBalance = round2(pendingBankBalanceRaw);
  const allTimeBalance = round2(bankBalanceRaw + pendingBankBalanceRaw);
  const isPositive = allTimeBalance >= 0;

  const formatAmount = (val) => `${val < 0 ? '-' : ''}฿${fmt(Math.abs(val))}`;

  const yearSpanText =
    minYear === null
      ? null
      : minYear === maxYear
        ? `ปี ${formatYearLabel(minYear)}`
        : `ปี ${formatYearLabel(minYear)} – ${formatYearLabel(maxYear)}`;

  return (
    <div
      className={`glass-panel relative rounded-[20px] md:rounded-[24px] overflow-hidden mb-4 md:mb-6 animate-fade-in-up border ${
        isPositive
          ? 'border-indigo-400/35 dark:border-indigo-500/30'
          : 'border-rose-400/40 dark:border-rose-500/35'
      }`}
    >
      {/* Top shimmer accent line */}
      <div
        className={`absolute top-0 left-0 right-0 h-[3px] ${
          isPositive
            ? 'bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500'
            : 'bg-gradient-to-r from-rose-500 via-pink-500 to-rose-500'
        }`}
      />

      {/* Ambient background glow (static to avoid mobile flashing) */}
      <div
        className={`absolute -right-12 -top-12 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
          isPositive ? 'bg-indigo-500/10 dark:bg-indigo-500/15' : 'bg-rose-500/10 dark:bg-rose-500/15'
        }`}
      />

      <div className="relative z-10 px-5 py-4 md:px-7 md:py-5 space-y-4">
        {/* Main total balance */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                isPositive
                  ? 'bg-gradient-to-br from-indigo-500/20 to-blue-500/10 border-indigo-500/25 text-indigo-600 dark:text-indigo-300'
                  : 'bg-gradient-to-br from-rose-500/20 to-rose-600/10 border-rose-500/25 text-rose-500'
              }`}
            >
              <Landmark size={20} className="md:w-6 md:h-6" />
            </div>
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <h2 className="text-sm md:text-base font-black text-slate-800 dark:text-white tracking-tight">
                ยอดเงินคงเหลือสะสมทั้งหมด (ทุกปี)
              </h2>
              {yearSpanText && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wide bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30 whitespace-nowrap">
                  {yearSpanText}
                </span>
              )}
            </div>
          </div>

          <div
            className={`text-3xl sm:text-4xl font-black tracking-tight tabular-nums shrink-0 ${
              isPositive
                ? 'text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 dark:from-cyan-300 dark:via-blue-300 dark:to-violet-300'
                : 'text-rose-500'
            }`}
          >
            {formatAmount(allTimeBalance)}
          </div>
        </div>

        {/* Sub-boxes: ยังไม่ได้เข้าธนาคาร & เข้าธนาคารแล้ว */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200/60 dark:border-white/10">
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-amber-50/70 dark:bg-amber-500/[0.08] border border-amber-300/60 dark:border-amber-500/25">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center shrink-0">
                <Banknote size={18} className="text-amber-600 dark:text-amber-400" />
              </div>
              <span className="text-xs md:text-sm font-black text-slate-700 dark:text-slate-200 truncate">
                ยังไม่ได้เข้าธนาคาร
              </span>
            </div>
            <span
              className={`text-lg md:text-xl font-black tracking-tight tabular-nums shrink-0 ${
                pendingBankBalance < 0
                  ? 'text-rose-500'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {formatAmount(pendingBankBalance)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-500/[0.08] border border-emerald-300/60 dark:border-emerald-500/25">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center shrink-0">
                <Building2 size={18} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <span className="text-xs md:text-sm font-black text-slate-700 dark:text-slate-200 truncate">
                เข้าธนาคารแล้ว
              </span>
            </div>
            <span
              className={`text-lg md:text-xl font-black tracking-tight tabular-nums shrink-0 ${
                bankBalance < 0
                  ? 'text-rose-500'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {formatAmount(bankBalance)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
