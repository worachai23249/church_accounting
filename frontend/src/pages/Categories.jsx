import { useState } from 'react';
import { Plus, Edit2, Trash2, Layers } from 'lucide-react';
import { OrnateFrame } from '../components/CathedralDecor';

export default function Categories({
  categories = [],
  transactions = [],
  handleOpenAddCategory,
  handleOpenEditCategory,
  handleDeleteCategory,
}) {
  const [categoryTab, setCategoryTab] = useState('INCOME');

  const incomeCategories = categories.filter((c) => c.type === 'INCOME');
  const expenseCategories = categories.filter((c) => c.type === 'EXPENSE');
  const currentCategories = categoryTab === 'INCOME' ? incomeCategories : expenseCategories;

  return (
    <div className="max-w-7xl mx-auto pb-8 animate-fade-in">
      <header className="mb-6 md:mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">Categories · ทะเบียนหมวดหมู่</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-gold leading-tight">
            ประเภทรายการ
          </h1>
          <p className="text-xs sm:text-sm text-[#6f5d3e] dark:text-[#c7bd9f] mt-1">
            จัดระเบียบหมวดหมู่รายรับและรายจ่ายของคริสตจักร
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenAddCategory}
          className="btn-primary px-5 py-2.5 text-xs inline-flex items-center justify-center gap-2 whitespace-nowrap self-start sm:self-auto"
        >
          <Plus size={15} strokeWidth={2} />
          <span>เพิ่มหมวดหมู่</span>
        </button>
      </header>

      <div className="surface-card inline-flex p-1 rounded-xl mb-6">
        <button
          type="button"
          onClick={() => setCategoryTab('INCOME')}
          className={`px-5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-all duration-150 cursor-pointer ${
            categoryTab === 'INCOME'
              ? 'nav-ribbon-active'
              : 'text-[#6f5d3e] dark:text-[#c7bd9f] hover:text-zinc-950 dark:hover:text-[#FFF8E6]'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>รายรับ ({incomeCategories.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setCategoryTab('EXPENSE')}
          className={`px-5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-all duration-150 cursor-pointer ${
            categoryTab === 'EXPENSE'
              ? 'nav-ribbon-active'
              : 'text-[#6f5d3e] dark:text-[#c7bd9f] hover:text-zinc-950 dark:hover:text-[#FFF8E6]'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-rose-400" />
          <span>รายจ่าย ({expenseCategories.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {currentCategories.map((c) => {
          const usageCount = transactions.filter((t) => t.description === c.name).length;
          return (
            <OrnateFrame key={c.id} className="surface-card-hover p-5 flex flex-col justify-between gap-5" cornerSize={20}>
              <div className="flex items-start justify-between gap-3 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-[#d8b15e]/12 border border-[#d8b15e]/45 flex items-center justify-center shrink-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-[#fff2bd]/70"
                    style={{ backgroundColor: c.color, boxShadow: `0 0 8px ${c.color}88` }}
                  />
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenEditCategory(c)}
                    className="btn-ghost p-1.5 rounded-lg"
                    title="แก้ไขหมวดหมู่"
                  >
                    <Edit2 size={14} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(c.id)}
                    className="p-1.5 rounded-lg text-[#9c786e] hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title="ลบหมวดหมู่"
                  >
                    <Trash2 size={14} strokeWidth={1.75} />
                  </button>
                </div>
              </div>

              <div className="relative z-10">
                <h3 className="text-base font-semibold text-zinc-900 dark:text-[#FFF8E6] tracking-tight truncate">
                  {c.name}
                </h3>
                <p className="text-xs text-[#6f5d3e] dark:text-[#bfb495] mt-1 tabular-nums">
                  {usageCount} รายการที่ใช้งาน
                </p>
              </div>
            </OrnateFrame>
          );
        })}

        {currentCategories.length === 0 && (
          <OrnateFrame className="col-span-full py-16 flex flex-col items-center justify-center text-[#9b7631] dark:text-[#d8b15e]/70 gap-2" cornerSize={24}>
            <Layers size={28} strokeWidth={1.4} />
            <p className="text-sm font-medium">ยังไม่มีหมวดหมู่</p>
            <p className="text-xs opacity-75">กดปุ่ม “เพิ่มหมวดหมู่” เพื่อเริ่มต้นใช้งาน</p>
          </OrnateFrame>
        )}
      </div>
    </div>
  );
}
