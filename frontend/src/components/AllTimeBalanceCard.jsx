import { isCashFlowTransaction, isBankDeposited } from '../services/notificationService';
import { OrnateFrame, CathedralPortalArtwork, GoldenTempleIcon, GoldenBankIcon, RoyalCrown } from './CathedralDecor';

export default function AllTimeBalanceCard({
  transactions = [],
  fmt,
  yearFormat = 'CE',
  badgeLabel = null,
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

  const round2 = (n) => {
    const r = Math.round((Number(n) || 0) * 100) / 100;
    return Object.is(r, -0) ? 0 : r;
  };
  const bankBalance = round2(bankBalanceRaw);
  const pendingBankBalance = round2(pendingBankBalanceRaw);
  const allTimeBalance = round2(bankBalanceRaw + pendingBankBalanceRaw);
  const isPositive = allTimeBalance >= 0;

  const absTotal = Math.abs(pendingBankBalance) + Math.abs(bankBalance);
  const pendingPct =
    absTotal > 0
      ? Math.min(100, Math.max(pendingBankBalance !== 0 ? 3 : 0, (Math.abs(pendingBankBalance) / absTotal) * 100))
      : 0;
  const bankPct =
    absTotal > 0
      ? Math.min(100, Math.max(bankBalance !== 0 ? 3 : 0, (Math.abs(bankBalance) / absTotal) * 100))
      : 0;

  const formatAmount = (val) => `${val < 0 ? '-' : ''}฿${fmt(Math.abs(val))}`;

  const yearSpanText =
    minYear === null
      ? null
      : minYear === maxYear
        ? `ปี ${formatYearLabel(minYear)}`
        : `ปี ${formatYearLabel(minYear)} – ${formatYearLabel(maxYear)}`;

  return (
    <div className="mb-5 md:mb-6 animate-fade-in-up">
      <OrnateFrame className="rounded-2xl">
        {/* Crisp Vector Golden Gothic Archway, Crystalline Columns & Stardust Artwork */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-y-0 right-0 w-full sm:w-[76%] overflow-hidden"
        >
          <CathedralPortalArtwork className="w-full h-full opacity-95 dark:opacity-90" />
          {/* Gentle left-side blend so balance number stays crystal sharp on mobile/narrow viewports */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#fffefb] via-[#fffefb]/55 to-transparent sm:via-[#fffefb]/20 dark:from-[#1b1a16] dark:via-[#1b1a16]/60 sm:dark:via-[#1b1a16]/25 dark:to-transparent" />
          {/* Soft floor fade beneath columns into sub-boxes */}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#fcfaf4] via-[#fcfaf4]/70 to-transparent dark:from-[#161512] dark:via-[#161512]/72 dark:to-transparent" />
        </div>

        {/* Subtle golden stardust sparkles over archway */}
        <span aria-hidden="true" className="hero-sparkle hidden sm:block right-[26%] top-[34%]" />
        <span aria-hidden="true" className="hero-sparkle hidden sm:block right-[13%] top-[46%]" style={{ animationDelay: '1.2s' }} />
        <span aria-hidden="true" className="hero-sparkle hidden md:block right-[39%] top-[48%]" style={{ animationDelay: '2.1s' }} />

        {/* Left-Aligned Luxury Minimalist Content */}
        <div className="relative z-10 px-5 sm:px-7 py-5 sm:py-6 flex flex-col gap-5">
          {/* Header & Monumental Glowing Total */}
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-sans text-lg sm:text-xl font-bold tracking-tight text-[#1E1B16] dark:text-[#FFF8E6]">
                ยอดเงินคงเหลือสะสมทั้งหมด
              </h2>
              {yearSpanText && (
                <span className="imperial-ribbon-pill inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-semibold text-[#6b480e] dark:text-[#F6DE9B] whitespace-nowrap">
                  <RoyalCrown width={15} height={10} className="shrink-0 opacity-95" />
                  <span>{yearSpanText}</span>
                </span>
              )}
              {badgeLabel && (
                <span className="sm:hidden imperial-ribbon-pill px-2.5 py-0.5 rounded-full text-[10px] font-medium text-[#6b480e] dark:text-[#F6DE9B] whitespace-nowrap">
                  {badgeLabel}
                </span>
              )}
            </div>

            <p className="text-xs text-[#6E6352] dark:text-[#B8AF9C] mt-0.5">
              ยอดคงเหลือสุทธิรวมทุกปีในระบบ
            </p>

            <div
              className={`mt-2 py-0.5 font-sans text-[42px] sm:text-[54px] lg:text-[62px] leading-tight font-extrabold tracking-normal tabular-nums ${
                isPositive
                  ? 'text-gold-hero'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {formatAmount(allTimeBalance)}
            </div>
          </div>

          {/* 2 Wide Sub-Boxes with 3D Sanctuary/Bank Icons & Glowing Gold Progress Bars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            {/* Pending Bank */}
            <div className="subbox-amber rounded-xl px-4 py-3.5 flex items-center gap-3.5 min-w-0">
              <GoldenTempleIcon size={50} />
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-medium text-[#6E6352] dark:text-[#D5CCB8] truncate">
                  ยังไม่ได้เข้าธนาคาร:
                </p>
                <p
                  className={`text-lg sm:text-xl font-bold tracking-tight tabular-nums leading-snug ${
                    pendingBankBalance < 0
                      ? 'text-rose-600 dark:text-rose-300'
                      : 'text-[#1E1B16] dark:text-white'
                  }`}
                >
                  {formatAmount(pendingBankBalance)}
                </p>
                <div className="gold-progress-track mt-2 h-2 rounded-full p-[1px]">
                  <div
                    className={`gold-progress-fill h-full rounded-full transition-all duration-500 ${pendingPct > 0 ? 'gold-progress-fill-spark' : ''}`}
                    style={{ width: `${pendingPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Deposited to Bank */}
            <div className="subbox-royal rounded-xl px-4 py-3.5 flex items-center gap-3.5 min-w-0">
              <GoldenBankIcon size={50} />
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-medium text-[#6E6352] dark:text-[#D5CCB8] truncate">
                  เข้าธนาคารแล้ว:
                </p>
                <p
                  className={`text-lg sm:text-xl font-bold tracking-tight tabular-nums leading-snug ${
                    bankBalance < 0
                      ? 'text-rose-600 dark:text-rose-300'
                      : 'text-[#1E1B16] dark:text-white'
                  }`}
                >
                  {formatAmount(bankBalance)}
                </p>
                <div className="gold-progress-track mt-2 h-2 rounded-full p-[1px]">
                  <div
                    className={`gold-progress-fill h-full rounded-full transition-all duration-500 ${bankPct > 0 ? 'gold-progress-fill-spark' : ''}`}
                    style={{ width: `${bankPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </OrnateFrame>
    </div>
  );
}
