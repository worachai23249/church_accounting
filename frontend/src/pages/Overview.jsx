import { useState } from 'react';
import { Image as ImageIcon, X, PieChart as PieChartIcon, ChevronRight, ArrowDownLeft, ArrowUpRight, Calendar, Search, ScrollText } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { isCashTransaction, isInKindTransaction, isBankDeposited, cleanTransactionNote } from '../services/notificationService';
import AllTimeBalanceCard from '../components/AllTimeBalanceCard';
import { OrnateFrame, GlassTubeBarShape, GoldWing, GoldenGrowthArrowIcon, GoldenScaleIcon, GoldenCleanScrollIcon } from '../components/CathedralDecor';

export default function Overview({
  transactions,
  categories = [],
  formatThaiDate,
  fmt,
  handleViewImage,
  setActiveMenu,
  isLoggedIn,
  selectedExpenseCategory,
  setSelectedExpenseCategory,
  selectedIncomeCategory,
  setSelectedIncomeCategory,
}) {
  const [quickSearch, setQuickSearch] = useState('');
  const MONTHS_TH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

  const round2 = (n) => {
    const r = Math.round((Number(n) || 0) * 100) / 100;
    return Object.is(r, -0) ? 0 : r;
  };

  const currentDate = new Date();
  const currentMonthNum = currentDate.getMonth() + 1;
  const currentYearNum = currentDate.getFullYear();

  const currentMonthTransactions = transactions.filter((t) => {
    const [y, m] = t.transaction_date.split('-');
    return parseInt(m, 10) === currentMonthNum && parseInt(y, 10) === currentYearNum;
  });

  const totalIncome = round2(
    currentMonthTransactions
      .filter((t) => t.type === 'INCOME' && isCashTransaction(t))
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)
  );
  const totalExpense = round2(
    currentMonthTransactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)
  );
  const balance = round2(totalIncome - totalExpense);
  const transactionCount = currentMonthTransactions.length;

  const monthlyData = (() => {
    const md = {};
    const order = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(currentYearNum, currentMonthNum - 1 - i, 1);
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      const key = `${y}-${String(m).padStart(2, '0')}`;
      const shortYearBE = String((y + 543) % 100).padStart(2, '0');
      const label = `${MONTHS_TH[m - 1]} ${shortYearBE}`;
      md[key] = { name: label, shortName: MONTHS_TH[m - 1], income: 0, expense: 0 };
      order.push(key);
    }
    transactions.forEach((t) => {
      const ym = String(t.transaction_date || '').slice(0, 7);
      if (!md[ym]) return;
      const amt = parseFloat(t.amount) || 0;
      if (t.type === 'INCOME' && isCashTransaction(t)) md[ym].income = round2(md[ym].income + amt);
      if (t.type === 'EXPENSE') md[ym].expense = round2(md[ym].expense + amt);
    });
    return order.map((k) => md[k]);
  })();

  const categoryData = (() => {
    const ed = {};
    currentMonthTransactions.forEach((t) => {
      if (t.type === 'EXPENSE') {
        const desc = t.description || 'อื่นๆ';
        ed[desc] = round2((ed[desc] || 0) + parseFloat(t.amount || 0));
      }
    });
    return Object.keys(ed)
      .map((key) => {
        const cat = categories.find((c) => c.name === key);
        return { name: key, value: ed[key], color: cat ? cat.color : '#8B5CF6' };
      })
      .sort((a, b) => b.value - a.value);
  })();

  const incomeCategoryData = (() => {
    const id = {};
    currentMonthTransactions.forEach((t) => {
      if (t.type === 'INCOME' && isCashTransaction(t)) {
        const desc = t.description || 'อื่นๆ';
        id[desc] = round2((id[desc] || 0) + parseFloat(t.amount || 0));
      }
    });
    return Object.keys(id)
      .map((key) => {
        const cat = categories.find((c) => c.name === key);
        return { name: key, value: id[key], color: cat ? cat.color : '#10B981' };
      })
      .sort((a, b) => b.value - a.value);
  })();

  const incomeBarShape = (props) => <GlassTubeBarShape {...props} tone="emerald" />;
  const expenseBarShape = (props) => <GlassTubeBarShape {...props} tone="ruby" />;

  const recentFiltered = (() => {
    const q = quickSearch.trim().toLowerCase();
    if (!q) return transactions.slice(0, 6);
    return transactions
      .filter((t) => {
        const desc = (t.description || '').toLowerCase();
        const note = cleanTransactionNote(t.note).toLowerCase();
        const dateStr = (t.transaction_date || '').toLowerCase();
        const amountStr = String(t.amount || '');
        return desc.includes(q) || note.includes(q) || dateStr.includes(q) || amountStr.includes(q);
      })
      .slice(0, 12);
  })();

  const incomeCount = currentMonthTransactions.filter((t) => t.type === 'INCOME' && isCashTransaction(t)).length;
  const expenseCount = currentMonthTransactions.filter((t) => t.type === 'EXPENSE').length;

  return (
    <div className="max-w-7xl mx-auto pb-8 animate-fade-in">
      {/* Refined Luxury Sanctuary Header */}
      <header className="mb-4 md:mb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">Overview · คลังบัญชีพระวิหารหลวง</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-sans text-3xl sm:text-4xl font-bold tracking-tight text-gold leading-tight">
              ภาพรวมการเงิน
            </h1>
            <span className="hidden sm:inline-flex imperial-ribbon-pill px-3.5 py-1 rounded-full text-xs font-semibold text-[#6b480e] dark:text-[#F6DE9B] whitespace-nowrap">
              สรุปประจำเดือน {MONTHS_TH[currentMonthNum - 1]} {currentYearNum + 543}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Sleek Quick Search */}
          <div className="relative flex-1 sm:flex-none sm:w-52">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#b08d47] dark:text-[#d8b15e] pointer-events-none" />
            <input
              type="text"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="ค้นหารายการล่าสุด..."
              className="field-input pl-9 pr-7 py-2 text-xs"
            />
            {quickSearch && (
              <button
                type="button"
                onClick={() => setQuickSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#b08d47] hover:text-[#f2d68d] cursor-pointer"
                aria-label="ล้างคำค้นหา"
              >
                <X size={12} />
              </button>
            )}
          </div>

          <div className="surface-card px-3 py-2 rounded-xl inline-flex items-center gap-2 text-xs font-medium text-[#5c4824] dark:text-[#f2deab] whitespace-nowrap">
            <Calendar size={14} className="text-[#b08d47] dark:text-[#e5c16c]" />
            <span>{MONTHS_TH[currentMonthNum - 1]} {currentYearNum + 543}</span>
          </div>

          {/* Compact winged emerald-gold CTA matching mockup */}
          <div className="inline-flex items-center">
            <GoldWing width={16} height={24} className="-mr-1.5 hidden sm:block" />
            <button
              type="button"
              onClick={() => setActiveMenu('reports')}
              className="btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5 whitespace-nowrap relative z-10"
            >
              <span>ดูรายงานรายปี</span>
              <ChevronRight size={14} />
            </button>
            <GoldWing width={16} height={24} flip className="-ml-1.5 hidden sm:block" />
          </div>
        </div>
      </header>

      {/* Hero Sanctuary All-Time Balance Card */}
      <AllTimeBalanceCard
        transactions={transactions}
        fmt={fmt}
        yearFormat="BE"
        badgeLabel={`สรุปประจำเดือน ${MONTHS_TH[currentMonthNum - 1]} ${currentYearNum + 543}`}
      />

      {/* 4 Clean Luxury KPI Cards (matte pearl / obsidian + crisp 1px gold frame) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4 mb-5 md:mb-6">
        <OrnateFrame className="kpi-emerald p-5 flex items-center justify-between gap-2">
          <div className="relative z-10 min-w-0">
            <span className="text-xs font-medium text-[#5c513d] dark:text-[#D8D0BE] block mb-1.5">
              รายรับเดือนนี้
            </span>
            <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-emerald-600 dark:text-[#34D399] truncate">
              ฿{fmt(totalIncome)}
            </div>
            <span className="text-[11px] text-[#6D624C] dark:text-[#9D9584] mt-1 block">
              {incomeCount} รายการ
            </span>
          </div>
          <GoldenGrowthArrowIcon size={56} className="relative z-10" />
        </OrnateFrame>

        <OrnateFrame className="kpi-ruby p-5 flex items-center justify-between gap-2">
          <div className="relative z-10 min-w-0">
            <span className="text-xs font-medium text-[#5c513d] dark:text-[#D8D0BE] block mb-1.5">
              รายจ่ายเดือนนี้
            </span>
            <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[#1D1B16] dark:text-white truncate">
              ฿{fmt(totalExpense)}
            </div>
          </div>
          <span className="imperial-ribbon-pill relative z-10 px-3 py-1 rounded-full text-[11px] font-semibold text-[#6b480e] dark:text-[#F6DE9B] whitespace-nowrap shrink-0 tabular-nums">
            {expenseCount} รายการ
          </span>
        </OrnateFrame>

        <OrnateFrame className="kpi-bronze p-5 flex items-center justify-between gap-2">
          <div className="relative z-10 min-w-0">
            <span className="text-xs font-medium text-[#5c513d] dark:text-[#D8D0BE] block mb-1.5">
              คงเหลือเดือนนี้
            </span>
            <div
              className={`text-2xl sm:text-3xl font-bold tracking-tight tabular-nums truncate ${
                balance >= 0 ? 'text-[#1D1B16] dark:text-white' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {balance < 0 ? '-' : ''}฿{fmt(Math.abs(balance))}
            </div>
          </div>
          <GoldenScaleIcon size={62} className="relative z-10" />
        </OrnateFrame>

        <OrnateFrame className="kpi-sapphire p-5 flex items-center justify-between gap-2">
          <div className="relative z-10 min-w-0">
            <span className="text-xs font-medium text-[#5c513d] dark:text-[#D8D0BE] block mb-1.5">
              จำนวนรายการ
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[#1D1B16] dark:text-white">
                {transactionCount}
              </span>
              <span className="text-sm font-medium text-[#6D624C] dark:text-[#B4AA96]">รายการ</span>
            </div>
          </div>
          <GoldenCleanScrollIcon size={58} className="relative z-10" />
        </OrnateFrame>
      </section>

      {/* Rolling 12-Month Crowned Glass-Tube Bar Chart */}
      <OrnateFrame className="mb-6 md:mb-8">
        <img
          src="/cathedral-chart.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-32 dark:opacity-65 brightness-[1.7] contrast-[0.88] saturate-[0.65] dark:brightness-[0.9] dark:contrast-[1.08] dark:saturate-[0.85]"
        />
        {/* Central Gothic rose window layered subtly behind the middle bars */}
        <img
          src="/sidebar-arch.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute top-0 left-1/2 -translate-x-1/2 w-[56%] max-w-[540px] h-full object-cover object-center opacity-18 dark:opacity-38 mix-blend-multiply dark:mix-blend-screen [mask-image:radial-gradient(ellipse_62%_78%_at_50%_46%,black_25%,transparent_80%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fffefb]/90 via-[#faf7ef]/66 to-[#fffefb]/92 dark:from-[#151411]/82 dark:via-[#141310]/38 dark:to-[#13120f]/90"
        />

        <div className="relative z-10 p-5 sm:p-6 md:p-7 h-[350px] sm:h-[400px] flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-sans text-lg sm:text-xl font-bold tracking-tight text-[#1E1B16] dark:text-[#FFF8E6]">
                รายรับ-รายจ่าย 12 เดือนล่าสุด
              </h3>
              <p className="text-xs text-[#6E6352] dark:text-[#C0B7A4] mt-0.5">
                เปรียบเทียบกระแสเงินสดรายเดือนย้อนหลัง 1 ปี
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-emerald-500/12 text-emerald-700 dark:text-[#6EFFBE] border border-emerald-500/45">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                รายรับ
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-rose-500/12 text-rose-700 dark:text-[#FF95A8] border border-rose-500/45">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                รายจ่าย
              </span>
              <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium imperial-ribbon-pill text-[#6b480e] dark:text-[#EED7A0]">
                12 เดือนล่าสุด
              </span>
            </div>
          </div>

          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 22, right: 6, left: -14, bottom: 6 }} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(216,177,94,0.18)" />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  dy={8}
                  tick={(props) => {
                    const { x, y, payload } = props;
                    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
                    return (
                      <g transform={`translate(${x},${y})`}>
                        <text
                          x={0}
                          y={0}
                          textAnchor="middle"
                          fill="#d8c8a2"
                          className="fill-[#6f5d3e] dark:fill-[#dfd2b0]"
                          fontWeight={500}
                          fontSize={isMobile ? 9 : 11}
                          style={{ fontFamily: 'inherit' }}
                        >
                          {isMobile ? String(payload.value).split(' ')[0] : payload.value}
                        </text>
                      </g>
                    );
                  }}
                />
                <YAxis
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#b8a882', fontWeight: 500 }}
                  tickFormatter={(val) => (val >= 1000 ? `${val / 1000}k` : val)}
                  dx={-4}
                />
                <RechartsTooltip
                  cursor={{ fill: 'rgba(216,177,94,0.08)' }}
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="cathedral-card px-4 py-3 rounded-xl shadow-2xl">
                          <p className="text-[11px] font-semibold text-[#9b7631] dark:text-[#f2d68d] mb-2">{label}</p>
                          <div className="space-y-1.5">
                            {payload.map((entry, idx) => (
                              <div key={idx} className="flex items-center justify-between gap-4 text-xs">
                                <span className="inline-flex items-center gap-2 text-[#5c4824] dark:text-[#e6dcc0]">
                                  <span
                                    className="w-2 h-2 rounded-full"
                                    style={{ backgroundColor: entry.dataKey === 'income' ? '#10B981' : '#F43F5E' }}
                                  />
                                  {entry.name}
                                </span>
                                <span className="font-bold tabular-nums text-zinc-900 dark:text-[#FFF8E6]">
                                  ฿{fmt(entry.value)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="income" name="รายรับ" shape={incomeBarShape} maxBarSize={16} animationDuration={500} />
                <Bar dataKey="expense" name="รายจ่าย" shape={expenseBarShape} maxBarSize={16} animationDuration={500} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </OrnateFrame>

      {/* Pie Charts Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 mb-6 md:mb-8">
        <OrnateFrame className="p-5 sm:p-6 min-h-[290px] sm:h-[360px] flex flex-col" cornerSize={24}>
          <div className="mb-4 relative z-10">
            <h3 className="font-serif text-lg sm:text-xl font-bold text-gold">สัดส่วนรายรับ</h3>
            <p className="text-xs text-[#6f5d3e] dark:text-[#c7bd9f] mt-0.5">แยกตามหมวดหมู่เดือนปัจจุบัน</p>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row items-center gap-5 min-h-0 relative z-10">
            <div className="w-full sm:w-1/2 h-[170px] sm:h-full relative flex items-center justify-center shrink-0">
              {incomeCategoryData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={incomeCategoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={74}
                        paddingAngle={3}
                        dataKey="value"
                        stroke="rgba(216,177,94,0.4)"
                        strokeWidth={1}
                        cornerRadius={3}
                        animationDuration={450}
                        onClick={(data) => setSelectedIncomeCategory(data.name)}
                        style={{ cursor: 'pointer' }}
                      >
                        {incomeCategoryData.map((entry, index) => (
                          <Cell key={`inc-cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="cathedral-card px-3.5 py-2.5 rounded-xl flex items-center gap-2.5 text-xs">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: payload[0].payload.color }} />
                                <span className="text-[#5c4824] dark:text-[#e6dcc0]">{payload[0].name}</span>
                                <span className="font-bold tabular-nums text-zinc-900 dark:text-[#FFF8E6]">฿{fmt(payload[0].value)}</span>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] text-[#9b7631] dark:text-[#d8b15e]">รวม</span>
                    <span className="text-base font-bold tabular-nums text-zinc-900 dark:text-[#FFF8E6]">
                      {fmt(incomeCategoryData.reduce((acc, curr) => acc + curr.value, 0))}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center text-[#9b7631]/75 dark:text-[#d8b15e]/70 gap-2.5">
                  <div className="w-14 h-14 rounded-full border border-dashed border-[#c5963c]/60 dark:border-[#d8b15e]/45 flex items-center justify-center">
                    <PieChartIcon size={20} strokeWidth={1.5} />
                  </div>
                  <span className="text-xs">ยังไม่มีข้อมูลเดือนนี้</span>
                </div>
              )}
            </div>

            <div className="w-full sm:w-1/2 flex flex-col justify-start sm:justify-center gap-1 overflow-y-auto custom-scrollbar max-h-[200px] sm:max-h-full">
              {incomeCategoryData.map((entry, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelectedIncomeCategory(entry.name)}
                  className="flex justify-between items-center px-2.5 py-2 rounded-lg hover:bg-[#d8b15e]/12 transition-colors cursor-pointer text-left"
                >
                  <span className="flex items-center gap-2.5 min-w-0 pr-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0 border border-[#f5dc93]/60" style={{ backgroundColor: entry.color }} />
                    <span className="text-xs font-medium text-[#4e3e23] dark:text-[#e6dcc0] truncate">{entry.name}</span>
                  </span>
                  <span className="text-xs font-bold tabular-nums text-zinc-900 dark:text-[#FFF8E6] shrink-0">
                    ฿{fmt(entry.value)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </OrnateFrame>

        <OrnateFrame className="p-5 sm:p-6 min-h-[290px] sm:h-[360px] flex flex-col" cornerSize={24}>
          <div className="mb-4 relative z-10">
            <h3 className="font-serif text-lg sm:text-xl font-bold text-gold">สัดส่วนรายจ่าย</h3>
            <p className="text-xs text-[#6f5d3e] dark:text-[#c7bd9f] mt-0.5">แยกตามหมวดหมู่เดือนปัจจุบัน</p>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row items-center gap-5 min-h-0 relative z-10">
            <div className="w-full sm:w-1/2 h-[170px] sm:h-full relative flex items-center justify-center shrink-0">
              {categoryData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={74}
                        paddingAngle={3}
                        dataKey="value"
                        stroke="rgba(216,177,94,0.4)"
                        strokeWidth={1}
                        cornerRadius={3}
                        animationDuration={450}
                        onClick={(data) => setSelectedExpenseCategory(data.name)}
                        style={{ cursor: 'pointer' }}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`exp-cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="cathedral-card px-3.5 py-2.5 rounded-xl flex items-center gap-2.5 text-xs">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: payload[0].payload.color }} />
                                <span className="text-[#5c4824] dark:text-[#e6dcc0]">{payload[0].name}</span>
                                <span className="font-bold tabular-nums text-zinc-900 dark:text-[#FFF8E6]">฿{fmt(payload[0].value)}</span>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] text-[#9b7631] dark:text-[#d8b15e]">รวม</span>
                    <span className="text-base font-bold tabular-nums text-zinc-900 dark:text-[#FFF8E6]">
                      {fmt(categoryData.reduce((acc, curr) => acc + curr.value, 0))}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center text-[#9b7631]/75 dark:text-[#d8b15e]/70 gap-2.5">
                  <div className="w-14 h-14 rounded-full border border-dashed border-[#c5963c]/60 dark:border-[#d8b15e]/45 flex items-center justify-center">
                    <PieChartIcon size={20} strokeWidth={1.5} />
                  </div>
                  <span className="text-xs">ยังไม่มีข้อมูลเดือนนี้</span>
                </div>
              )}
            </div>

            <div className="w-full sm:w-1/2 flex flex-col justify-start sm:justify-center gap-1 overflow-y-auto custom-scrollbar max-h-[200px] sm:max-h-full">
              {categoryData.map((entry, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelectedExpenseCategory(entry.name)}
                  className="flex justify-between items-center px-2.5 py-2 rounded-lg hover:bg-[#d8b15e]/12 transition-colors cursor-pointer text-left"
                >
                  <span className="flex items-center gap-2.5 min-w-0 pr-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0 border border-[#f5dc93]/60" style={{ backgroundColor: entry.color }} />
                    <span className="text-xs font-medium text-[#4e3e23] dark:text-[#e6dcc0] truncate">{entry.name}</span>
                  </span>
                  <span className="text-xs font-bold tabular-nums text-zinc-900 dark:text-[#FFF8E6] shrink-0">
                    ฿{fmt(entry.value)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </OrnateFrame>
      </section>

      {/* Expense Detail Modal */}
      {selectedExpenseCategory && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#040812]/75 backdrop-blur-sm animate-fade-in"
          onClick={() => setSelectedExpenseCategory(null)}
        >
          <div className="w-full max-w-lg animate-zoom-in" onClick={(e) => e.stopPropagation()}>
            <OrnateFrame className="flex flex-col max-h-[85vh]" cornerSize={24}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#b68a38]/30 dark:border-[#d8b15e]/25">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: categories.find((c) => c.name === selectedExpenseCategory)?.color || '#71717A' }}
                  />
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl font-bold text-gold truncate">{selectedExpenseCategory}</h3>
                    <p className="text-xs text-[#705e3f] dark:text-[#c7bd9f]">รายละเอียดรายจ่ายเดือนนี้</p>
                  </div>
                </div>
                <button onClick={() => setSelectedExpenseCategory(null)} className="btn-ghost p-2">
                  <X size={18} />
                </button>
              </div>
              <div className="divide-y divide-[#b68a38]/20 dark:divide-[#d8b15e]/15 overflow-y-auto custom-scrollbar flex-1">
                {currentMonthTransactions
                  .filter((t) => t.type === 'EXPENSE' && (t.description === selectedExpenseCategory || (!t.description && selectedExpenseCategory === 'อื่นๆ')))
                  .map((t, idx) => {
                    const cleanNote = cleanTransactionNote(t.note);
                    return (
                      <div key={idx} className="px-6 py-4 flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-zinc-900 dark:text-[#FFF8E6]">{formatThaiDate(t.transaction_date)}</p>
                          {cleanNote && <p className="text-xs text-[#705e3f] dark:text-[#c7bd9f] mt-0.5">{cleanNote}</p>}
                        </div>
                        <span className="text-sm font-bold tabular-nums text-rose-600 dark:text-[#FF8585] shrink-0">
                          -฿{fmt(t.amount)}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </OrnateFrame>
          </div>
        </div>
      )}

      {/* Income Detail Modal */}
      {selectedIncomeCategory && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#040812]/75 backdrop-blur-sm animate-fade-in"
          onClick={() => setSelectedIncomeCategory(null)}
        >
          <div className="w-full max-w-lg animate-zoom-in" onClick={(e) => e.stopPropagation()}>
            <OrnateFrame className="flex flex-col max-h-[85vh]" cornerSize={24}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#b68a38]/30 dark:border-[#d8b15e]/25">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: categories.find((c) => c.name === selectedIncomeCategory)?.color || '#10B981' }}
                  />
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl font-bold text-gold truncate">{selectedIncomeCategory}</h3>
                    <p className="text-xs text-[#705e3f] dark:text-[#c7bd9f]">รายละเอียดรายรับเดือนนี้</p>
                  </div>
                </div>
                <button onClick={() => setSelectedIncomeCategory(null)} className="btn-ghost p-2">
                  <X size={18} />
                </button>
              </div>
              <div className="divide-y divide-[#b68a38]/20 dark:divide-[#d8b15e]/15 overflow-y-auto custom-scrollbar flex-1">
                {currentMonthTransactions
                  .filter((t) => t.type === 'INCOME' && (t.description === selectedIncomeCategory || (!t.description && selectedIncomeCategory === 'อื่นๆ')))
                  .map((t, idx) => {
                    const inKind = isInKindTransaction(t);
                    const cleanNote = cleanTransactionNote(t.note);
                    return (
                      <div key={idx} className="px-6 py-4 flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-zinc-900 dark:text-[#FFF8E6]">{formatThaiDate(t.transaction_date)}</p>
                            {inKind && (
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-400/30">
                                สิ่งของ
                              </span>
                            )}
                          </div>
                          {cleanNote && <p className="text-xs text-[#705e3f] dark:text-[#c7bd9f] mt-0.5">{cleanNote}</p>}
                        </div>
                        <span
                          className={`text-sm font-bold tabular-nums shrink-0 ${
                            inKind ? 'text-purple-600 dark:text-purple-300' : 'text-emerald-600 dark:text-[#6EFFBE]'
                          }`}
                        >
                          {inKind ? '' : '+'}฿{fmt(t.amount)}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </OrnateFrame>
          </div>
        </div>
      )}

      {/* Recent Transactions Ledger */}
      <OrnateFrame cornerSize={26}>
        <div className="px-5 sm:px-7 py-4 border-b border-[#b68a38]/30 dark:border-[#d8b15e]/25 flex items-center justify-between gap-3 relative z-10">
          <div>
            <h3 className="font-serif text-lg sm:text-xl font-bold text-gold">ธุรกรรมล่าสุด</h3>
            <p className="text-xs text-[#6f5d3e] dark:text-[#c7bd9f] mt-0.5">
              {quickSearch.trim() ? `ผลการค้นหา "${quickSearch.trim()}" (${recentFiltered.length} รายการ)` : 'แสดง 6 รายการล่าสุดในระบบ'}
            </p>
          </div>
          {isLoggedIn && (
            <button
              type="button"
              onClick={() => setActiveMenu('record')}
              className="btn-secondary px-3.5 py-1.5 text-xs inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>ดูทั้งหมด</span>
              <ChevronRight size={14} />
            </button>
          )}
        </div>

        {recentFiltered.length === 0 ? (
          <div className="px-6 py-14 flex flex-col items-center justify-center text-[#9b7631] dark:text-[#d8b15e]/70 gap-2 relative z-10">
            <ScrollText size={24} strokeWidth={1.5} />
            <span className="text-xs">{quickSearch.trim() ? 'ไม่พบรายการที่ตรงกับคำค้นหา' : 'ยังไม่มีรายการธุรกรรม'}</span>
          </div>
        ) : (
          <div className="divide-y divide-[#b68a38]/20 dark:divide-[#d8b15e]/15 relative z-10">
            {recentFiltered.map((tx) => {
              const isIncome = tx.type === 'INCOME';
              const inKind = isInKindTransaction(tx);
              const deposited = isBankDeposited(tx);
              const cleanNote = cleanTransactionNote(tx.note);

              return (
                <div
                  key={tx.id}
                  className="px-5 sm:px-7 py-4 flex items-center gap-3.5 sm:gap-4 hover:bg-[#d8b15e]/[0.07] transition-colors"
                >
                  <button
                    type="button"
                    disabled={!tx.image_url}
                    onClick={() => tx.image_url && handleViewImage(tx.image_url)}
                    className={`w-11 h-11 rounded-xl shrink-0 overflow-hidden flex items-center justify-center border transition-all ${
                      tx.image_url
                        ? 'border-[#d8b15e]/60 cursor-pointer hover:border-[#f8e3a3]'
                        : 'border-[#b68a38]/30 dark:border-[#d8b15e]/25 bg-[#d8b15e]/10 cursor-default'
                    }`}
                    title={tx.image_url ? 'ดูหลักฐาน' : undefined}
                  >
                    {tx.image_url ? (
                      <img src={tx.image_url} alt="Receipt" className="w-full h-full object-cover" />
                    ) : inKind ? (
                      <ImageIcon size={16} strokeWidth={1.6} className="text-purple-500" />
                    ) : isIncome ? (
                      <ArrowDownLeft size={16} strokeWidth={1.85} className="text-emerald-600 dark:text-[#6EFFBE]" />
                    ) : (
                      <ArrowUpRight size={16} strokeWidth={1.85} className="text-rose-600 dark:text-[#FF8585]" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <p className="text-sm font-semibold text-zinc-900 dark:text-[#FFF8E6] truncate">
                        {tx.description}
                      </p>
                      {inKind && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-400/35 whitespace-nowrap">
                          สิ่งของ/จ่ายให้
                        </span>
                      )}
                      {!inKind && deposited && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-400/30 whitespace-nowrap">
                          เข้าธนาคารแล้ว
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6f5d3e] dark:text-[#bfb495] truncate mt-0.5">
                      {formatThaiDate(tx.transaction_date)}
                      {cleanNote ? ` · ${cleanNote}` : ''}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-sm sm:text-base font-bold tabular-nums whitespace-nowrap ${
                        inKind
                          ? 'text-purple-600 dark:text-[#D8B4FE]'
                          : isIncome
                            ? 'text-emerald-600 dark:text-[#6EFFBE]'
                            : 'text-rose-600 dark:text-[#FF8585]'
                      }`}
                    >
                      {inKind ? '' : isIncome ? '+' : '-'}฿{fmt(tx.amount)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </OrnateFrame>
    </div>
  );
}
