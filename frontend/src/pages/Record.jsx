import { useState } from 'react';
import { isInKindTransaction, isCashFlowTransaction, isBankDeposited, cleanTransactionNote } from '../services/notificationService';
import { Plus, Edit2, Trash2, Image as ImageIcon, Download, Search, X, ArrowDownLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import Papa from 'papaparse';
import { OrnateFrame } from '../components/CathedralDecor';

export default function Record({
  transactions,
  formatThaiDate,
  fmt,
  handleViewImage,
  handleOpenAddTransaction,
  handleOpenEditTransaction,
  handleDeleteTransaction,
}) {
  const [filterType, setFilterType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTransactions = transactions.filter((t) => {
    if (filterType === 'IN_KIND' && !isInKindTransaction(t)) return false;
    if (filterType === 'INCOME' && !(t.type === 'INCOME' && !isInKindTransaction(t))) return false;
    if (filterType === 'EXPENSE' && t.type !== 'EXPENSE') return false;
    if (!normalizedQuery) return true;
    const desc = (t.description || '').toLowerCase();
    const note = cleanTransactionNote(t.note).toLowerCase();
    const dateStr = (t.transaction_date || '').toLowerCase();
    const thaiDate = (formatThaiDate ? formatThaiDate(t.transaction_date) : '').toLowerCase();
    const amountStr = String(t.amount || '');
    return (
      desc.includes(normalizedQuery) ||
      note.includes(normalizedQuery) ||
      dateStr.includes(normalizedQuery) ||
      thaiDate.includes(normalizedQuery) ||
      amountStr.includes(normalizedQuery)
    );
  });

  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) {
      alert('ไม่มีข้อมูลที่จะส่งออก');
      return;
    }

    const exportData = filteredTransactions.map((t) => ({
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
    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const link = document.createElement('a');
    const url = URL.createObjectURL(csvData);
    link.href = url;
    link.setAttribute('download', `worship_data_${localDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="max-w-7xl mx-auto pb-8 animate-fade-in">
      <header className="mb-6 md:mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">Transactions · สมุดบัญชี</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-gold leading-tight">
            บันทึกการเงิน
          </h1>
          <p className="text-xs sm:text-sm text-[#6f5d3e] dark:text-[#c7bd9f] mt-1">
            จัดการรายการรายรับ รายจ่าย และการถวายทั้งหมด ({transactions.length} รายการ)
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCSV}
            className="btn-secondary px-4 py-2.5 text-xs inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Download size={14} strokeWidth={1.75} />
            <span>ส่งออก CSV</span>
          </button>
          <button
            type="button"
            onClick={handleOpenAddTransaction}
            className="btn-primary px-4 sm:px-5 py-2.5 text-xs inline-flex items-center gap-2 whitespace-nowrap flex-1 sm:flex-none justify-center"
          >
            <Plus size={15} strokeWidth={2} />
            <span>บันทึกรายการ</span>
          </button>
        </div>
      </header>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
        <div className="surface-card inline-flex p-1 rounded-xl overflow-x-auto no-scrollbar">
          {[
            { key: 'ALL', label: 'ทั้งหมด' },
            { key: 'INCOME', label: 'รายรับ' },
            { key: 'EXPENSE', label: 'รายจ่าย' },
            { key: 'IN_KIND', label: 'สิ่งของ' },
          ].map((tab) => {
            const active = filterType === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterType(tab.key)}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150 cursor-pointer flex-1 sm:flex-none ${
                  active
                    ? 'nav-ribbon-active'
                    : 'text-[#6f5d3e] dark:text-[#c7bd9f] hover:text-zinc-950 dark:hover:text-[#FFF8E6]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative md:w-72">
          <Search size={15} strokeWidth={1.75} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b08d47] pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาหมวดหมู่ หมายเหตุ วันที่ ยอด..."
            className="field-input pl-10 pr-9 py-2 text-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#b08d47] hover:text-[#f2d68d] cursor-pointer"
              aria-label="ล้างคำค้นหา"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      <OrnateFrame cornerSize={26}>
        <div className="px-5 sm:px-6 py-3 border-b border-[#b68a38]/30 dark:border-[#d8b15e]/25 flex items-center justify-between text-[11px] font-medium text-[#705e3f] dark:text-[#d5c599] relative z-10">
          <span>รายการ ({filteredTransactions.length})</span>
          <span className="hidden sm:inline">จำนวนเงิน / จัดการ</span>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="px-6 py-16 flex flex-col items-center justify-center text-[#9b7631] dark:text-[#d8b15e]/70 gap-2 relative z-10">
            <Search size={20} strokeWidth={1.5} />
            <p className="text-sm font-medium">ไม่พบรายการที่ตรงกัน</p>
            <p className="text-xs opacity-75">ลองเปลี่ยนตัวกรองหรือคำค้นหา</p>
          </div>
        ) : (
          <div className="divide-y divide-[#b68a38]/20 dark:divide-[#d8b15e]/15 relative z-10">
            {filteredTransactions.map((t) => {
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
                    title={t.image_url ? 'ดูรูปหลักฐาน' : undefined}
                  >
                    {t.image_url ? (
                      <img src={t.image_url} alt="Receipt" className="w-full h-full object-cover" />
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
