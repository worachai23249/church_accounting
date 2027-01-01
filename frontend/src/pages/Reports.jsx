import { useState } from 'react';
import { sendMonthlySummaryNotification, isCashTransaction, isCashFlowTransaction, isBankDeposited, isInKindTransaction, cleanTransactionNote } from '../services/notificationService';
import AllTimeBalanceCard from '../components/AllTimeBalanceCard';
import { OrnateFrame, GlassTubeBarShape, GoldenGrowthArrowIcon, GoldenScaleIcon } from '../components/CathedralDecor';
import {
  ChevronLeft,
  ChevronRight,
  Activity,
  ArrowLeft,
  Edit2,
  Trash2,
  Image as ImageIcon,
  Download,
  CheckCircle2,
  MessageSquare,
  Building2,
  RotateCcw,
  ArrowDownLeft,
  ArrowUpRight,
} from 'lucide-react';
import Papa from 'papaparse';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

const round2 = (n) => {
  const r = Math.round((Number(n) || 0) * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
};

const getLocalDateSuffix = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const MONTHS_TH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const FULL_MONTHS_TH = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const DAY_NAMES_TH = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
const FULL_DAY_NAMES_TH = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'];

export default function Reports({
  transactions,
  fmt,
  formatThaiDate,
  handleViewImage,
  handleOpenEditTransaction,
  handleDeleteTransaction,
  handleSetWeekBankStatus,
  isLoggedIn = false,
  selectedMonthDetail: controlledMonthDetail,
  onSelectMonth,
  selectedWeek: controlledWeek,
  onSelectWeek,
}) {
  const currentMonthNum = new Date().getMonth() + 1;
  const currentYearNum = new Date().getFullYear();

  const [selectedYear, setSelectedYear] = useState(currentYearNum);
  const [localMonthDetail, setLocalMonthDetail] = useState(null);
  const [localWeek, setLocalWeek] = useState('all');
  const selectedMonthDetail = controlledMonthDetail !== undefined ? controlledMonthDetail : localMonthDetail;
  const selectedWeek = controlledWeek !== undefined ? controlledWeek : localWeek;

  const setSelectedMonthDetail = (val, replace = false) => {
    if (onSelectMonth) {
      onSelectMonth(val, replace);
    } else {
      setLocalMonthDetail(val);
      if (val === null) setLocalWeek('all');
    }
  };

  const setSelectedWeek = (val) => {
    if (onSelectWeek) {
      onSelectWeek(val);
    } else {
      setLocalWeek(val);
    }
  };

  const [detailFilterType, setDetailFilterType] = useState('ALL');
  const [updatingWeekKey, setUpdatingWeekKey] = useState(null);

  const reportTransactions = transactions.filter((t) => t.transaction_date.startsWith(selectedYear.toString()));
  const reportYearlyIncome = round2(
    reportTransactions
      .filter((t) => t.type === 'INCOME' && isCashTransaction(t))
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)
  );
  const reportYearlyExpense = round2(
    reportTransactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)
  );
  const reportYearlyBalance = round2(reportYearlyIncome - reportYearlyExpense);
  const reportSavingsRate = reportYearlyIncome > 0 ? ((reportYearlyBalance / reportYearlyIncome) * 100).toFixed(1) : '0';

  const reportMonthlyStats = MONTHS_TH.map((monthName, index) => {
    const monthIndexStr = (index + 1).toString().padStart(2, '0');
    const monthTx = reportTransactions.filter((t) => t.transaction_date.startsWith(`${selectedYear}-${monthIndexStr}`));
    let inc = 0;
    let exp = 0;
    monthTx.forEach((t) => {
      if (t.type === 'INCOME') {
        if (isCashTransaction(t)) inc += parseFloat(t.amount || 0);
      } else {
        exp += parseFloat(t.amount || 0);
      }
    });
    inc = round2(inc);
    exp = round2(exp);
    const cashTxs = monthTx.filter((t) => isCashFlowTransaction(t));
    const depositedCount = cashTxs.filter((t) => isBankDeposited(t)).length;
    const pendingCount = cashTxs.length - depositedCount;
    const bankStatus =
      cashTxs.length === 0
        ? 'NONE'
        : depositedCount === cashTxs.length
          ? 'DEPOSITED'
          : depositedCount === 0
            ? 'PENDING'
            : 'PARTIAL';
    const net = round2(inc - exp);
    return {
      monthNum: index + 1,
      name: monthName,
      income: inc,
      expense: exp,
      balance: net,
      displayBalance: Math.abs(net),
      isNegative: net < 0,
      transactions: monthTx,
      cashCount: cashTxs.length,
      depositedCount,
      pendingCount,
      bankStatus,
    };
  });

  // ========== Month & Weekly Calculations ==========
  let detailMonthName = '';
  let totalDaysInMonth = 31;
  let weeksData = [];
  let allMonthTransactions = [];
  let activeTransactions = [];
  let activeIncome = 0;
  let activeExpense = 0;
  let activeBalance = 0;
  let activeLabel = '';
  let activeDateRangeSubtitle = '';

  if (selectedMonthDetail) {
    const monthIndexStr = selectedMonthDetail.toString().padStart(2, '0');
    detailMonthName = FULL_MONTHS_TH[selectedMonthDetail - 1];
    totalDaysInMonth = new Date(selectedYear, selectedMonthDetail, 0).getDate();

    allMonthTransactions = reportTransactions
      .filter((t) => t.transaction_date.startsWith(`${selectedYear}-${monthIndexStr}`))
      .sort((a, b) => {
        const cmp = String(b.transaction_date).localeCompare(String(a.transaction_date));
        return cmp !== 0 ? cmp : (Number(b.id) || 0) - (Number(a.id) || 0);
      });

    let currentStart = 1;
    let weekIndex = 1;
    const computedWeeks = [];

    while (currentStart <= totalDaysInMonth) {
      const startDateObj = new Date(selectedYear, selectedMonthDetail - 1, currentStart);
      const startDayOfWeek = startDateObj.getDay();
      const daysUntilSunday = (7 - startDayOfWeek) % 7;
      const currentEnd = Math.min(totalDaysInMonth, currentStart + daysUntilSunday);
      const endDateObj = new Date(selectedYear, selectedMonthDetail - 1, currentEnd);
      const endDayOfWeek = endDateObj.getDay();

      const startDayName = DAY_NAMES_TH[startDayOfWeek];
      const endDayName = DAY_NAMES_TH[endDayOfWeek];
      const startDateStr = `${selectedYear}-${monthIndexStr}-${String(currentStart).padStart(2, '0')}`;
      const endDateStr = `${selectedYear}-${monthIndexStr}-${String(currentEnd).padStart(2, '0')}`;

      const txs = allMonthTransactions.filter(
        (t) => t.transaction_date >= startDateStr && t.transaction_date <= endDateStr
      );

      let inc = 0;
      let exp = 0;
      txs.forEach((t) => {
        if (t.type === 'INCOME') {
          if (isCashTransaction(t)) inc += parseFloat(t.amount || 0);
        } else {
          exp += parseFloat(t.amount || 0);
        }
      });
      inc = round2(inc);
      exp = round2(exp);
      const bal = round2(inc - exp);

      const shortRangeText =
        currentStart === currentEnd
          ? `${currentStart} ${MONTHS_TH[selectedMonthDetail - 1]} (${startDayName})`
          : `${currentStart}–${currentEnd} ${MONTHS_TH[selectedMonthDetail - 1]} (${startDayName}–${endDayName})`;

      const fullRangeText =
        currentStart === currentEnd
          ? `${FULL_DAY_NAMES_TH[startDayOfWeek]}ที่ ${currentStart} ${FULL_MONTHS_TH[selectedMonthDetail - 1]} ${selectedYear}`
          : `วันที่ ${currentStart} (${startDayName}) – ${currentEnd} (${endDayName}) ${FULL_MONTHS_TH[selectedMonthDetail - 1]} ${selectedYear}`;

      const cashTxs = txs.filter((t) => isCashFlowTransaction(t));
      const depositedCount = cashTxs.filter((t) => isBankDeposited(t)).length;
      const pendingCount = cashTxs.length - depositedCount;
      const bankStatus =
        cashTxs.length === 0
          ? 'NONE'
          : depositedCount === cashTxs.length
            ? 'DEPOSITED'
            : depositedCount === 0
              ? 'PENDING'
              : 'PARTIAL';

      computedWeeks.push({
        weekNum: weekIndex,
        title: `สัปดาห์ที่ ${weekIndex}`,
        shortRange:
          currentStart === currentEnd
            ? `${currentStart} ${MONTHS_TH[selectedMonthDetail - 1]}`
            : `${currentStart}–${currentEnd} ${MONTHS_TH[selectedMonthDetail - 1]}`,
        shortRangeWithDays: shortRangeText,
        fullRange: fullRangeText,
        startDay: currentStart,
        endDay: currentEnd,
        transactions: txs,
        income: inc,
        expense: exp,
        balance: bal,
        count: txs.length,
        cashCount: cashTxs.length,
        depositedCount,
        pendingCount,
        bankStatus,
      });

      currentStart = currentEnd + 1;
      weekIndex++;
    }

    weeksData = computedWeeks;

    if (selectedWeek === 'all') {
      activeTransactions = allMonthTransactions;
      allMonthTransactions.forEach((t) => {
        if (t.type === 'INCOME') {
          if (isCashTransaction(t)) activeIncome += parseFloat(t.amount || 0);
        } else {
          activeExpense += parseFloat(t.amount || 0);
        }
      });
      activeIncome = round2(activeIncome);
      activeExpense = round2(activeExpense);
      activeBalance = round2(activeIncome - activeExpense);
      activeLabel = `ทั้งเดือน${detailMonthName}`;
      activeDateRangeSubtitle = `1–${totalDaysInMonth} ${detailMonthName} ${selectedYear}`;
    } else {
      const currentWeekObj = weeksData.find((w) => w.weekNum === Number(selectedWeek)) || weeksData[0];
      activeTransactions = currentWeekObj ? currentWeekObj.transactions : [];
      activeIncome = currentWeekObj ? currentWeekObj.income : 0;
      activeExpense = currentWeekObj ? currentWeekObj.expense : 0;
      activeBalance = currentWeekObj ? currentWeekObj.balance : 0;
      activeLabel = currentWeekObj ? currentWeekObj.title : `สัปดาห์ที่ ${selectedWeek}`;
      activeDateRangeSubtitle = currentWeekObj ? currentWeekObj.fullRange : '';
    }
  }

  const handleExportCSV = (txList = reportTransactions, filename = `worship_report_${selectedYear}`) => {
    if (!txList || txList.length === 0) {
      alert('ไม่มีข้อมูลที่จะส่งออก');
      return;
    }

    const exportData = txList.map((t) => ({
      วันที่: formatThaiDate(t.transaction_date),
      ประเภท: isInKindTransaction(t) ? 'ถวายสิ่งของ/จ่ายให้' : t.type === 'INCOME' ? 'รายรับ' : 'รายจ่าย',
      หมวดหมู่: t.description,
      จำนวนเงิน: Number(t.amount).toFixed(2),
      สถานะธนาคาร: isCashFlowTransaction(t) ? (isBankDeposited(t) ? 'เข้าธนาคารแล้ว' : 'ยังไม่เข้าธนาคาร') : '-',
      หมายเหตุ: cleanTransactionNote(t.note),
      รูปภาพ: t.image_url ? '[มีรูปภาพแนบ]' : '-',
    }));

    const csv = Papa.unparse(exportData);
    const csvData = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });

    const link = document.createElement('a');
    const url = URL.createObjectURL(csvData);
    link.href = url;
    link.setAttribute('download', `${filename}_${getLocalDateSuffix()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // อนุญาตให้กดนำเข้าธนาคารทั้งที่ยอดติดลบได้เฉพาะปี 2026 (ปีที่แล้ว) เท่านั้น
  const isNegativeDepositBlocked = (balance) => round2(balance) < 0 && selectedYear > 2026;

  const handleToggleWeekBank = async (weekObj, deposited, e) => {
    if (e) e.stopPropagation();
    if (!weekObj || !handleSetWeekBankStatus || !isLoggedIn) return;
    if (weekObj.cashCount === 0) return;

    if (!deposited) {
      const ok = window.confirm(
        `ต้องการยกเลิกสถานะเข้าธนาคารของ${weekObj.title} (${detailMonthName} ${selectedYear}) ใช่หรือไม่?\nยอดจะถูกย้ายกลับไปที่กล่อง "ยังไม่ได้เข้าธนาคาร"`
      );
      if (!ok) return;
    } else if (isNegativeDepositBlocked(weekObj.balance)) {
      alert(`ไม่สามารถนำเข้าธนาคารได้ เนื่องจาก${weekObj.title} มียอดสุทธิติดลบ (-฿${fmt(Math.abs(weekObj.balance))})`);
      return;
    } else if (round2(weekObj.balance) < 0) {
      const ok = window.confirm(
        `${weekObj.title} มียอดสุทธิติดลบ (-฿${fmt(Math.abs(weekObj.balance))})\nต้องการทำเครื่องหมายว่าเข้าธนาคารแล้วหรือไม่?`
      );
      if (!ok) return;
    }

    const weekKey = `week-${selectedYear}-${selectedMonthDetail}-${weekObj.weekNum}`;
    setUpdatingWeekKey(weekKey);
    try {
      await handleSetWeekBankStatus(weekObj.transactions, deposited, `${weekObj.title} (${detailMonthName} ${selectedYear})`);
    } finally {
      setUpdatingWeekKey(null);
    }
  };

  const handleToggleMonthBank = async (monthObj, deposited, e) => {
    if (e) e.stopPropagation();
    if (!monthObj || !handleSetWeekBankStatus || !isLoggedIn) return;
    if (monthObj.cashCount === 0) return;

    const fullMonthName = FULL_MONTHS_TH[monthObj.monthNum - 1];
    if (!deposited) {
      const ok = window.confirm(
        `ต้องการยกเลิกสถานะเข้าธนาคารของเดือน${fullMonthName} ${selectedYear} ใช่หรือไม่?\nยอดจะถูกย้ายกลับไปที่กล่อง "ยังไม่ได้เข้าธนาคาร"`
      );
      if (!ok) return;
    } else if (isNegativeDepositBlocked(monthObj.balance)) {
      alert(`ไม่สามารถนำเข้าธนาคารได้ เนื่องจากเดือน${fullMonthName} ${selectedYear} มียอดสุทธิติดลบ (-฿${fmt(Math.abs(monthObj.balance))})`);
      return;
    } else if (round2(monthObj.balance) < 0) {
      const ok = window.confirm(
        `เดือน${fullMonthName} ${selectedYear} มียอดสุทธิติดลบ (-฿${fmt(Math.abs(monthObj.balance))})\nต้องการทำเครื่องหมายว่าเข้าธนาคารแล้วหรือไม่?`
      );
      if (!ok) return;
    }

    const monthKey = `month-${selectedYear}-${monthObj.monthNum}`;
    setUpdatingWeekKey(monthKey);
    try {
      await handleSetWeekBankStatus(monthObj.transactions, deposited, `เดือน${fullMonthName} ${selectedYear}`);
    } finally {
      setUpdatingWeekKey(null);
    }
  };

  const renderBankAction = (obj, key, handler, fullWidth = true) => {
    if (!isLoggedIn || obj.bankStatus === 'NONE') return null;
    const isBusy = updatingWeekKey === key;

    if (obj.bankStatus === 'DEPOSITED') {
      return (
        <div className="flex items-center gap-1.5 relative z-10">
          <div className={`${fullWidth ? 'flex-1' : ''} inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-purple-500/18 border border-purple-400/50 text-purple-700 dark:text-[#E5C9FF] text-[11px] font-medium whitespace-nowrap`}>
            <CheckCircle2 size={12} className="shrink-0" />
            <span>เข้าธนาคารแล้ว</span>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={(e) => handler(obj, false, e)}
            title="ยกเลิกสถานะเข้าธนาคาร"
            className="btn-secondary p-1.5 rounded-lg hover:text-rose-400 shrink-0"
          >
            <RotateCcw size={12} />
          </button>
        </div>
      );
    }

    const isBlocked = isNegativeDepositBlocked(obj.balance);
    return (
      <div className={`${fullWidth ? 'space-y-1.5' : 'inline-flex'} relative z-10`}>
        {fullWidth && obj.bankStatus === 'PARTIAL' && (
          <p className="text-[10px] font-medium text-amber-600 dark:text-amber-300 text-center">
            เข้าแล้ว {obj.depositedCount}/{obj.cashCount} รายการ
          </p>
        )}
        <button
          type="button"
          disabled={isBlocked || isBusy}
          onClick={(e) => handler(obj, true, e)}
          title={isBlocked ? 'ยอดสุทธิติดลบ ไม่สามารถนำเข้าธนาคารได้' : undefined}
          className={`${fullWidth ? 'w-full' : ''} inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-[11px] font-medium transition-all whitespace-nowrap ${
            isBlocked
              ? 'bg-zinc-200/70 dark:bg-white/[0.05] border border-[#b68a38]/25 text-zinc-500 dark:text-zinc-500 cursor-not-allowed'
              : 'btn-primary'
          }`}
        >
          <Building2 size={12} className="shrink-0" />
          <span>
            {isBlocked
              ? 'ยอดติดลบ นำเข้าไม่ได้'
              : isBusy
                ? 'กำลังบันทึก...'
                : obj.bankStatus === 'PARTIAL'
                  ? `นำเข้าธนาคาร (${obj.pendingCount} ที่เหลือ)`
                  : 'นำเข้าธนาคารแล้ว'}
          </span>
        </button>
      </div>
    );
  };

  const netBalanceBarShape = (props) => (
    <GlassTubeBarShape {...props} toneFn={(p) => (p?.balance >= 0 ? 'violet' : 'ruby')} />
  );

  // ================= Month Details View =================
  if (selectedMonthDetail) {
    const monthIndexStr = selectedMonthDetail.toString().padStart(2, '0');
    const exportFilePrefix =
      selectedWeek === 'all'
        ? `worship_data_${selectedYear}_${monthIndexStr}_all_month`
        : `worship_data_${selectedYear}_${monthIndexStr}_week_${selectedWeek}`;

    const displayedTransactions = activeTransactions.filter((t) => {
      if (detailFilterType === 'INCOME') return t.type === 'INCOME' && isCashTransaction(t);
      if (detailFilterType === 'EXPENSE') return t.type === 'EXPENSE';
      if (detailFilterType === 'IN_KIND') return isInKindTransaction(t);
      return true;
    });

    const incomeCount = activeTransactions.filter((t) => t.type === 'INCOME' && isCashTransaction(t)).length;
    const expenseCount = activeTransactions.filter((t) => t.type === 'EXPENSE').length;
    const inKindCount = activeTransactions.filter((t) => isInKindTransaction(t)).length;
    const activeWeekObj = selectedWeek !== 'all' ? weeksData.find((w) => w.weekNum === Number(selectedWeek)) : null;

    return (
      <div className="max-w-7xl mx-auto pb-8 animate-fade-in">
        <header className="mb-6 flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => setSelectedMonthDetail(null)}
              className="btn-secondary p-2.5 shrink-0 mt-0.5"
              title="กลับไปหน้ารวม 12 เดือน"
            >
              <ArrowLeft size={16} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="eyebrow mb-1">Monthly Detail · รายละเอียดประจำเดือน</p>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-gold truncate">
                {detailMonthName} {selectedYear}
              </h1>
              <p className="text-xs text-[#6f5d3e] dark:text-[#c7bd9f] mt-0.5 truncate">{activeDateRangeSubtitle}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="surface-card inline-flex items-center justify-between sm:justify-start p-1 rounded-xl">
              <button
                type="button"
                disabled={selectedMonthDetail <= 1}
                onClick={() => setSelectedMonthDetail(selectedMonthDetail - 1, true)}
                className="btn-ghost p-2 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="px-4 text-xs font-semibold text-zinc-900 dark:text-[#FFF4D2] whitespace-nowrap tabular-nums">
                {MONTHS_TH[selectedMonthDetail - 1]} {selectedYear}
              </span>
              <button
                type="button"
                disabled={selectedMonthDetail >= 12}
                onClick={() => setSelectedMonthDetail(selectedMonthDetail + 1, true)}
                className="btn-ghost p-2 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleExportCSV(activeTransactions, exportFilePrefix)}
                className="btn-secondary flex-1 sm:flex-none px-4 py-2.5 text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Download size={14} strokeWidth={1.75} />
                <span>ส่งออก CSV</span>
              </button>

              {isLoggedIn && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await sendMonthlySummaryNotification(selectedYear, selectedMonthDetail, transactions, fmt);
                      if (res.line) {
                        alert(`ส่งสรุปรายงานประจำเดือน ${FULL_MONTHS_TH[selectedMonthDetail - 1]} ${selectedYear} เข้า LINE เรียบร้อยแล้ว`);
                      } else {
                        alert('กรุณาตั้งค่า LINE Webhook ในเมนู "แจ้งเตือน LINE" ก่อนส่งรายงาน');
                      }
                    } catch (e) {
                      alert('เกิดข้อผิดพลาด: ' + e.message);
                    }
                  }}
                  className="btn-primary flex-1 sm:flex-none px-4 py-2.5 text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <MessageSquare size={14} strokeWidth={1.75} />
                  <span>ส่งสรุปเข้า LINE</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Week Filter Tabs */}
        <div className="surface-card mb-5 p-1.5 rounded-xl flex items-center gap-1 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedWeek('all')}
            className={`flex-1 min-w-[116px] sm:min-w-0 py-2 px-3 rounded-lg transition-all text-center shrink-0 sm:shrink cursor-pointer ${
              selectedWeek === 'all'
                ? 'nav-ribbon-active'
                : 'text-[#6f5d3e] dark:text-[#c7bd9f] hover:text-zinc-950 dark:hover:text-[#FFF8E6]'
            }`}
          >
            <span className="text-xs font-medium block whitespace-nowrap">ทั้งเดือน</span>
            <span className="text-[10px] opacity-80 tabular-nums">{allMonthTransactions.length} รายการ</span>
          </button>

          {weeksData.map((w) => {
            const isActive = selectedWeek === w.weekNum;
            return (
              <button
                key={w.weekNum}
                type="button"
                onClick={() => setSelectedWeek(w.weekNum)}
                className={`flex-1 min-w-[112px] sm:min-w-0 py-2 px-3 rounded-lg transition-all text-center shrink-0 sm:shrink cursor-pointer ${
                  isActive
                    ? 'nav-ribbon-active'
                    : 'text-[#6f5d3e] dark:text-[#c7bd9f] hover:text-zinc-950 dark:hover:text-[#FFF8E6]'
                }`}
              >
                <span className="text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap">
                  <span>สัปดาห์ {w.weekNum}</span>
                  {w.bankStatus === 'DEPOSITED' && (
                    <CheckCircle2 size={11} className={isActive ? 'text-[#FFE39A]' : 'text-purple-400'} />
                  )}
                </span>
                <span className="text-[10px] opacity-80 block tabular-nums">{w.shortRange}</span>
              </button>
            );
          })}
        </div>

        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <OrnateFrame className="kpi-emerald p-4 sm:p-5 flex flex-col gap-2">
            <span className="text-xs font-medium text-[#5c513d] dark:text-[#D8D0BE] relative z-10">รายรับ</span>
            <span className="text-lg sm:text-2xl font-bold tabular-nums text-emerald-600 dark:text-[#34D399] truncate relative z-10">
              +฿{fmt(activeIncome)}
            </span>
          </OrnateFrame>

          <OrnateFrame className="kpi-ruby p-4 sm:p-5 flex flex-col gap-2">
            <span className="text-xs font-medium text-[#5c513d] dark:text-[#D8D0BE] relative z-10">รายจ่าย</span>
            <span className="text-lg sm:text-2xl font-bold tabular-nums text-rose-600 dark:text-[#FF8585] truncate relative z-10">
              -฿{fmt(activeExpense)}
            </span>
          </OrnateFrame>

          <OrnateFrame className="kpi-bronze p-4 sm:p-5 flex flex-col gap-2">
            <span className="text-xs font-medium text-[#5c513d] dark:text-[#D8D0BE] relative z-10">คงเหลือสุทธิ</span>
            <span
              className={`text-lg sm:text-2xl font-bold tabular-nums truncate relative z-10 ${
                activeBalance < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[#1D1B16] dark:text-white'
              }`}
            >
              {activeBalance < 0 ? '-' : ''}฿{fmt(Math.abs(activeBalance))}
            </span>
          </OrnateFrame>

          <OrnateFrame className="kpi-sapphire p-4 sm:p-5 flex flex-col gap-2">
            <span className="text-xs font-medium text-[#5c513d] dark:text-[#D8D0BE] relative z-10">จำนวนรายการ</span>
            <div className="flex items-baseline gap-1.5 relative z-10">
              <span className="text-lg sm:text-2xl font-bold tabular-nums text-[#1D1B16] dark:text-white">
                {activeTransactions.length}
              </span>
              <span className="text-xs text-[#6D624C] dark:text-[#B4AA96]">รายการ</span>
            </div>
          </OrnateFrame>
        </section>

        {/* Weekly Breakdown Grid */}
        {selectedWeek === 'all' && (
          <section className="mb-6">
            <div className="flex items-baseline justify-between gap-2 mb-3">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-gold">
                สรุปรายสัปดาห์ ({weeksData.length} สัปดาห์)
              </h3>
              <span className="text-xs text-[#6f5d3e] dark:text-[#c7bd9f]">แตะเพื่อกรองเฉพาะสัปดาห์</span>
            </div>

            <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${weeksData.length === 4 ? 'xl:grid-cols-4' : weeksData.length === 5 ? 'xl:grid-cols-5' : 'xl:grid-cols-3'} gap-3`}>
              {weeksData.map((w) => (
                <OrnateFrame
                  key={w.weekNum}
                  cornerSize={18}
                  onClick={() => setSelectedWeek(w.weekNum)}
                  className="surface-card-hover p-4 flex flex-col justify-between gap-3 cursor-pointer"
                >
                  <div className="relative z-10 space-y-3 flex-1 flex flex-col">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-zinc-900 dark:text-[#FFF7DF]">{w.title}</span>
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                            w.balance >= 0
                              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-400/35'
                              : 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-400/35'
                          }`}
                        >
                          {w.balance >= 0 ? 'สุทธิบวก' : 'สุทธิลบ'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6f5d3e] dark:text-[#bfb495] mt-0.5">{w.shortRangeWithDays}</p>
                    </div>

                    <div className="surface-inset p-3 space-y-1.5 text-xs tabular-nums">
                      <div className="flex justify-between">
                        <span className="text-[#6f5d3e] dark:text-[#bfb495]">รายรับ</span>
                        <span className="font-semibold text-emerald-600 dark:text-[#6EFFBE]">+{fmt(w.income)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6f5d3e] dark:text-[#bfb495]">รายจ่าย</span>
                        <span className="font-semibold text-rose-600 dark:text-[#FF8585]">-{fmt(w.expense)}</span>
                      </div>
                      <div className="h-px bg-[#b68a38]/25 dark:bg-[#d8b15e]/20 my-1" />
                      <div className="flex justify-between items-center">
                        <span className="text-[#6f5d3e] dark:text-[#bfb495]">คงเหลือ</span>
                        <span
                          className={`font-bold ${
                            w.bankStatus === 'DEPOSITED'
                              ? 'text-purple-600 dark:text-purple-400'
                              : w.balance >= 0
                                ? 'text-zinc-950 dark:text-white'
                                : 'text-rose-600 dark:text-[#FF8585]'
                          }`}
                        >
                          {w.balance < 0 ? '-' : ''}฿{fmt(Math.abs(w.balance))}
                        </span>
                      </div>
                    </div>
                  </div>

                  {renderBankAction(
                    w,
                    `week-${selectedYear}-${selectedMonthDetail}-${w.weekNum}`,
                    handleToggleWeekBank,
                    true
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedWeek(w.weekNum);
                    }}
                    className="relative z-10 flex items-center justify-between text-[11px] text-[#6f5d3e] dark:text-[#bfb495] pt-2 border-t border-[#b68a38]/25 dark:border-[#d8b15e]/18 cursor-pointer"
                  >
                    <span>{w.count} รายการ</span>
                    <span className="inline-flex items-center gap-0.5 text-[#9b7631] dark:text-[#f2d68d] font-medium">
                      ดูรายการ <ChevronRight size={12} />
                    </span>
                  </button>
                </OrnateFrame>
              ))}
            </div>
          </section>
        )}

        {/* Transaction List */}
        <OrnateFrame cornerSize={24}>
          <div className="px-5 sm:px-6 py-4 border-b border-[#b68a38]/30 dark:border-[#d8b15e]/25 flex flex-col gap-3 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-gold">
                  รายการธุรกรรม · {activeLabel}
                </h3>
                <p className="text-xs text-[#6f5d3e] dark:text-[#c7bd9f] mt-0.5">
                  แสดง {displayedTransactions.length} รายการ
                </p>
              </div>
              {activeWeekObj &&
                renderBankAction(
                  activeWeekObj,
                  `week-${selectedYear}-${selectedMonthDetail}-${activeWeekObj.weekNum}`,
                  handleToggleWeekBank,
                  false
                )}
            </div>

            <div className="surface-inset inline-flex self-start p-1 rounded-xl overflow-x-auto no-scrollbar max-w-full">
              {[
                { key: 'ALL', label: 'ทั้งหมด', count: activeTransactions.length },
                { key: 'INCOME', label: 'รายรับ', count: incomeCount },
                { key: 'EXPENSE', label: 'รายจ่าย', count: expenseCount },
                { key: 'IN_KIND', label: 'ถวายพิเศษ', count: inKindCount },
              ].map((f) => {
                const active = detailFilterType === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setDetailFilterType(f.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'nav-ribbon-active'
                        : 'text-[#6f5d3e] dark:text-[#c7bd9f] hover:text-zinc-950 dark:hover:text-[#FFF8E6]'
                    }`}
                  >
                    <span>{f.label}</span>
                    <span className="text-[10px] opacity-80 tabular-nums">{f.count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {displayedTransactions.length === 0 ? (
            <div className="px-6 py-14 flex flex-col items-center justify-center text-[#9b7631] dark:text-[#d8b15e]/70 gap-1.5 relative z-10">
              <p className="text-sm font-medium">ไม่มีรายการในช่วงนี้</p>
              <p className="text-xs opacity-75">{activeDateRangeSubtitle}</p>
            </div>
          ) : (
            <div className="divide-y divide-[#b68a38]/20 dark:divide-[#d8b15e]/15 relative z-10">
              {displayedTransactions.map((t) => {
                const isIncome = t.type === 'INCOME';
                const inKind = isInKindTransaction(t);
                const deposited = isBankDeposited(t);
                const cleanNote = cleanTransactionNote(t.note);

                return (
                  <div
                    key={t.id}
                    className="px-4 sm:px-6 py-4 flex items-center gap-3 sm:gap-4 hover:bg-[#d8b15e]/[0.07] transition-colors"
                  >
                    <button
                      type="button"
                      disabled={!t.image_url}
                      onClick={() => t.image_url && handleViewImage(t.image_url)}
                      className={`w-11 h-11 rounded-xl shrink-0 overflow-hidden flex items-center justify-center border transition-all ${
                        t.image_url
                          ? 'border-[#d8b15e]/60 cursor-pointer hover:border-[#f8e3a3]'
                          : 'border-[#b68a38]/30 dark:border-[#d8b15e]/25 bg-[#d8b15e]/10 cursor-default'
                      }`}
                    >
                      {t.image_url ? (
                        <img src={t.image_url} alt="Evidence" className="w-full h-full object-cover" />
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
                          {t.description}
                        </p>
                        {inKind && (
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-400/35 whitespace-nowrap">
                            สิ่งของ/จ่ายให้
                          </span>
                        )}
                        {!inKind && deposited && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-400/30 whitespace-nowrap">
                            <CheckCircle2 size={10} />
                            เข้าธนาคารแล้ว
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6f5d3e] dark:text-[#bfb495] truncate mt-0.5">
                        {formatThaiDate(t.transaction_date)}
                        {cleanNote ? ` · ${cleanNote}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 shrink-0 items-end">
                      <span
                        className={`text-sm sm:text-base font-bold tabular-nums whitespace-nowrap ${
                          inKind
                            ? 'text-purple-600 dark:text-[#D8B4FE]'
                            : isIncome
                              ? 'text-emerald-600 dark:text-[#6EFFBE]'
                              : 'text-rose-600 dark:text-[#FF8585]'
                        }`}
                      >
                        {inKind ? '' : isIncome ? '+' : '-'}฿{fmt(t.amount)}
                      </span>

                      {isLoggedIn && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEditTransaction(t);
                            }}
                            className="btn-ghost p-1.5 rounded-lg"
                            title="แก้ไข"
                          >
                            <Edit2 size={14} strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTransaction(t.id);
                            }}
                            className="p-1.5 rounded-lg text-[#9c786e] hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                            title="ลบ"
                          >
                            <Trash2 size={14} strokeWidth={1.75} />
                          </button>
                        </div>
                      )}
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

  // ================= Main Annual Reports View =================
  return (
    <div className="max-w-7xl mx-auto pb-8 animate-fade-in" id="reports-main">
      <header className="mb-6 md:mb-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">Analytics · รายงานพระคลัง</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-gold leading-tight">
              รายงานการเงิน
            </h1>
            <span className="hidden sm:inline-flex imperial-ribbon-pill px-3.5 py-1 rounded-full text-xs font-semibold text-[#6b480e] dark:text-[#F6DE9B] whitespace-nowrap">
              ประจำปี {selectedYear}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#6f5d3e] dark:text-[#c7bd9f] mt-1">
            สรุปรายรับ รายจ่าย และสถานะการนำเข้าธนาคารประจำปี
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleExportCSV(reportTransactions, `worship_data_yearly_${selectedYear}`)}
            className="btn-secondary px-4 py-2.5 text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download size={14} strokeWidth={1.75} />
            <span>ส่งออกรายปี</span>
          </button>

          <div className="surface-card inline-flex items-center p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setSelectedYear((y) => y - 1)}
              className="btn-ghost p-2"
              aria-label="ปีก่อนหน้า"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-4 text-sm font-bold tabular-nums text-gold">
              {selectedYear}
            </span>
            <button
              type="button"
              onClick={() => setSelectedYear((y) => y + 1)}
              className="btn-ghost p-2"
              aria-label="ปีถัดไป"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </header>

      <AllTimeBalanceCard transactions={transactions} fmt={fmt} yearFormat="CE" badgeLabel={`ประจำปี ${selectedYear}`} />

      {/* 4 Clean Luxury Yearly KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4 mb-5 md:mb-6">
        <OrnateFrame className="kpi-emerald p-5 flex items-center justify-between gap-2">
          <div className="relative z-10 min-w-0">
            <span className="text-xs font-medium text-[#5c513d] dark:text-[#D8D0BE] block mb-1.5">รายรับรวมทั้งปี</span>
            <span className="text-2xl font-bold tabular-nums text-emerald-600 dark:text-[#34D399] truncate block">
              ฿{fmt(reportYearlyIncome)}
            </span>
          </div>
          <GoldenGrowthArrowIcon size={54} className="relative z-10" />
        </OrnateFrame>

        <OrnateFrame className="kpi-ruby p-5 flex items-center justify-between gap-2">
          <div className="relative z-10 min-w-0">
            <span className="text-xs font-medium text-[#5c513d] dark:text-[#D8D0BE] block mb-1.5">รายจ่ายรวมทั้งปี</span>
            <span className="text-2xl font-bold tabular-nums text-[#1D1B16] dark:text-white truncate block">
              ฿{fmt(reportYearlyExpense)}
            </span>
          </div>
          <span className="imperial-ribbon-pill relative z-10 px-3 py-1 rounded-full text-[11px] font-semibold text-[#6b480e] dark:text-[#F6DE9B] whitespace-nowrap shrink-0 tabular-nums">
            {reportTransactions.filter((t) => t.type === 'EXPENSE').length} รายการ
          </span>
        </OrnateFrame>

        <OrnateFrame className="kpi-bronze p-5 flex items-center justify-between gap-2">
          <div className="relative z-10 min-w-0">
            <span className="text-xs font-medium text-[#5c513d] dark:text-[#D8D0BE] block mb-1.5">คงเหลือสุทธิปีนี้</span>
            <span
              className={`text-2xl font-bold tabular-nums truncate block ${
                reportYearlyBalance < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[#1D1B16] dark:text-white'
              }`}
            >
              {reportYearlyBalance < 0 ? '-' : ''}฿{fmt(Math.abs(reportYearlyBalance))}
            </span>
          </div>
          <GoldenScaleIcon size={60} className="relative z-10" />
        </OrnateFrame>

        <OrnateFrame className="kpi-sapphire p-5 flex items-center justify-between gap-2">
          <div className="relative z-10 min-w-0">
            <span className="text-xs font-medium text-[#5c513d] dark:text-[#D8D0BE] block mb-1.5">อัตราการออม</span>
            <span
              className={`text-2xl font-bold tabular-nums block ${
                Number(reportSavingsRate) < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[#1D1B16] dark:text-white'
              }`}
            >
              {Number(reportSavingsRate) > 0 ? '+' : ''}
              {reportSavingsRate}%
            </span>
          </div>
          <Activity size={34} strokeWidth={1.65} className="relative z-10 text-[#b08d47] dark:text-[#EED28C] shrink-0" />
        </OrnateFrame>
      </section>

      {/* Charts with Luminous Ivory / Obsidian Cathedral Backdrop */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 mb-8">
        {/* Area Chart */}
        <OrnateFrame>
          <img
            src="/cathedral-chart.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-30 dark:opacity-60 brightness-[1.7] contrast-[0.88] saturate-[0.65] dark:brightness-[0.88] dark:contrast-[1.08] dark:saturate-[0.85]"
          />
          <img
            src="/sidebar-arch.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-0 left-1/2 -translate-x-1/2 w-[62%] max-w-[420px] h-full object-cover object-center opacity-16 dark:opacity-34 mix-blend-multiply dark:mix-blend-screen [mask-image:radial-gradient(ellipse_62%_78%_at_50%_46%,black_25%,transparent_80%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fffefb]/90 via-[#faf7ef]/68 to-[#fffefb]/94 dark:from-[#151411]/82 dark:via-[#141310]/44 dark:to-[#13120f]/92"
          />
          <div className="relative z-10 p-5 sm:p-6 h-[330px] sm:h-[370px] flex flex-col">
            <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
              <div>
                <h3 className="font-sans text-lg sm:text-xl font-bold text-[#1D1B16] dark:text-[#FFF8E6]">แนวโน้มรายรับ-รายจ่าย</h3>
                <p className="text-xs text-[#6D624C] dark:text-[#C0B7A4] mt-0.5">ประจำปี {selectedYear}</p>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-[#6EFFBE] border border-emerald-500/45">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  รายรับ
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/12 text-rose-700 dark:text-[#FF95A8] border border-rose-500/45">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  รายจ่าย
                </span>
              </div>
            </div>

            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={reportMonthlyStats} margin={{ top: 8, right: 8, left: -14, bottom: 8 }}>
                  <defs>
                    <linearGradient id="cathedralIncFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#10B981" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="cathedralExpFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F43F5E" stopOpacity={0.32} />
                      <stop offset="100%" stopColor="#F43F5E" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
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
                          <text x={0} y={0} textAnchor="middle" className="fill-[#6f5d3e] dark:fill-[#dfd2b0]" fontWeight={500} fontSize={isMobile ? 9 : 11} style={{ fontFamily: 'inherit' }}>
                            {payload.value}
                          </text>
                        </g>
                      );
                    }}
                  />
                  <YAxis fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#b8a882', fontWeight: 500 }} tickFormatter={(val) => (val >= 1000 ? `${val / 1000}k` : val)} dx={-4} />
                  <RechartsTooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="cathedral-card px-4 py-3 rounded-xl shadow-2xl">
                            <p className="text-[11px] font-semibold text-[#9b7631] dark:text-[#f2d68d] mb-2">{label}</p>
                            <div className="space-y-1.5">
                              {payload.map((entry, index) => (
                                <div key={index} className="flex items-center justify-between gap-4 text-xs">
                                  <span className="inline-flex items-center gap-2 text-[#5c4824] dark:text-[#e6dcc0]">
                                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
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
                  <Area type="monotone" dataKey="income" name="รายรับ" stroke="#34D399" strokeWidth={2.5} fillOpacity={1} fill="url(#cathedralIncFill)" activeDot={{ r: 5, strokeWidth: 1, stroke: '#F3D999', fill: '#10B981' }} animationDuration={500} />
                  <Area type="monotone" dataKey="expense" name="รายจ่าย" stroke="#FB7185" strokeWidth={2.5} fillOpacity={1} fill="url(#cathedralExpFill)" activeDot={{ r: 5, strokeWidth: 1, stroke: '#F3D999', fill: '#F43F5E' }} animationDuration={500} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </OrnateFrame>

        {/* Glass-Tube Bar Chart: Monthly Net Balance (ทุกแท่งตั้งขึ้นตามเดิม!) */}
        <OrnateFrame>
          <img
            src="/cathedral-chart.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-30 dark:opacity-65 brightness-[1.7] contrast-[0.88] saturate-[0.65] dark:brightness-[0.88] dark:contrast-[1.08] dark:saturate-[0.85]"
          />
          <img
            src="/sidebar-arch.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-0 left-1/2 -translate-x-1/2 w-[62%] max-w-[420px] h-full object-cover object-center opacity-16 dark:opacity-34 mix-blend-multiply dark:mix-blend-screen [mask-image:radial-gradient(ellipse_62%_78%_at_50%_46%,black_25%,transparent_80%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fffefb]/90 via-[#faf7ef]/68 to-[#fffefb]/94 dark:from-[#151411]/80 dark:via-[#141310]/38 dark:to-[#13120f]/92"
          />
          <div className="relative z-10 p-5 sm:p-6 h-[330px] sm:h-[370px] flex flex-col">
            <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
              <div>
                <h3 className="font-sans text-lg sm:text-xl font-bold text-[#1D1B16] dark:text-[#FFF8E6]">เงินคงเหลือรายเดือนสุทธิ</h3>
                <p className="text-xs text-[#6D624C] dark:text-[#C0B7A4] mt-0.5">มูลค่าสุทธิประจำเดือน {selectedYear}</p>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/12 text-purple-700 dark:text-[#E5C9FF] border border-purple-500/45">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  บวก
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/12 text-rose-700 dark:text-[#FF95A8] border border-rose-500/45">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  ติดลบ
                </span>
              </div>
            </div>

            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reportMonthlyStats} margin={{ top: 22, right: 8, left: -14, bottom: 8 }}>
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
                          <text x={0} y={0} textAnchor="middle" className="fill-[#6f5d3e] dark:fill-[#dfd2b0]" fontWeight={500} fontSize={isMobile ? 9 : 11} style={{ fontFamily: 'inherit' }}>
                            {payload.value}
                          </text>
                        </g>
                      );
                    }}
                  />
                  <YAxis domain={[0, 'auto']} fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#b8a882', fontWeight: 500 }} tickFormatter={(val) => (val >= 1000 ? `${val / 1000}k` : val)} dx={-4} />
                  <RechartsTooltip
                    cursor={{ fill: 'rgba(216,177,94,0.08)' }}
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const item = payload[0].payload;
                        const isPos = item.balance >= 0;
                        return (
                          <div className="cathedral-card px-4 py-3 rounded-xl shadow-2xl">
                            <p className="text-[11px] font-semibold text-[#9b7631] dark:text-[#f2d68d] mb-1.5">{label}</p>
                            <div className="flex items-center gap-2 text-xs">
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: isPos ? '#A855F7' : '#F43F5E' }} />
                              <span className="text-[#5c4824] dark:text-[#e6dcc0]">{isPos ? 'คงเหลือสุทธิ' : 'ขาดทุนสุทธิ'}:</span>
                              <span className={`font-bold tabular-nums ${isPos ? 'text-purple-600 dark:text-[#E0B9FF]' : 'text-rose-600 dark:text-[#FF8585]'}`}>
                                {isPos ? '+' : '-'}฿{fmt(Math.abs(item.balance))}
                              </span>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="displayBalance" name="คงเหลือ" shape={netBalanceBarShape} maxBarSize={22} animationDuration={500} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </OrnateFrame>
      </section>

      {/* Monthly Breakdown Grid */}
      <div className="mb-4">
        <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-gold">สรุปละเอียดรายเดือน</h3>
        <p className="text-xs text-[#6f5d3e] dark:text-[#c7bd9f] mt-0.5">
          แตะแต่ละเดือนเพื่อดูรายการรายสัปดาห์ · ยอดสุทธิสีม่วงคือเข้าธนาคารแล้ว
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
        {reportMonthlyStats.map((month, index) => {
          const isCurrentMonth = index + 1 === currentMonthNum && selectedYear === currentYearNum;
          const hasData = month.income > 0 || month.expense > 0;

          return (
            <OrnateFrame
              key={index}
              cornerSize={20}
              onClick={() => setSelectedMonthDetail(index + 1)}
              className={`surface-card-hover p-5 flex flex-col justify-between gap-4 cursor-pointer ${
                !hasData ? 'opacity-65 hover:opacity-100' : ''
              } ${isCurrentMonth ? 'ring-1 ring-[#f2d68d]/70' : ''}`}
            >
              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h4 className="font-serif text-xl font-bold text-gold tracking-tight">{month.name}</h4>
                    {isCurrentMonth && (
                      <span className="w-1.5 h-1.5 rotate-45 bg-[#f2d68d] shadow-[0_0_8px_rgba(242,214,141,0.9)]" />
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-medium px-2.5 py-0.5 rounded-full border ${
                      month.balance >= 0
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-400/35'
                        : 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-400/35'
                    }`}
                  >
                    {month.balance >= 0 ? 'สุทธิบวก' : 'สุทธิลบ'}
                  </span>
                </div>

                <div className="surface-inset p-3 space-y-2 text-xs tabular-nums">
                  <div className="flex justify-between items-center">
                    <span className="text-[#6f5d3e] dark:text-[#bfb495]">รายรับ</span>
                    <span className="font-semibold text-emerald-600 dark:text-[#6EFFBE]">+{fmt(month.income)}</span>
                  </div>
                  <div className="h-px bg-[#b68a38]/25 dark:bg-[#d8b15e]/20" />
                  <div className="flex justify-between items-center">
                    <span className="text-[#6f5d3e] dark:text-[#bfb495]">รายจ่าย</span>
                    <span className="font-semibold text-rose-600 dark:text-[#FF8585]">-{fmt(month.expense)}</span>
                  </div>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#6f5d3e] dark:text-[#bfb495]">ยอดสุทธิ</span>
                  <span
                    className={`text-lg font-bold tracking-tight tabular-nums ${
                      month.bankStatus === 'DEPOSITED'
                        ? 'text-purple-600 dark:text-purple-400'
                        : month.balance >= 0
                          ? 'text-zinc-950 dark:text-white'
                          : 'text-rose-600 dark:text-[#FF8585]'
                    }`}
                  >
                    {month.balance < 0 ? '-' : ''}฿{fmt(Math.abs(month.balance))}
                  </span>
                </div>
              </div>

              {renderBankAction(
                month,
                `month-${selectedYear}-${month.monthNum}`,
                handleToggleMonthBank,
                true
              )}
            </OrnateFrame>
          );
        })}
      </div>
    </div>
  );
}
