import React, { useState } from 'react';
import { Package, Plus, Edit3, AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AidTypeWithStats } from '../types';

export const AidTypesView: React.FC = () => {
  const { aidTypesWithStats, addAidType, updateAidType, hasAccess, setActiveSection } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AidTypeWithStats | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    unit: 'طرد',
    minThreshold: 15,
  });

  const openAddModal = () => {
    setEditingItem(null);
    setForm({ name: '', description: '', unit: 'طرد', minThreshold: 15 });
    setModalOpen(true);
  };

  const openEditModal = (item: AidTypeWithStats) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      description: item.description,
      unit: item.unit,
      minThreshold: item.minThreshold,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateAidType(editingItem.id, {
        ...form,
        minThreshold: Math.max(0, Number(form.minThreshold) || 0),
      });
    } else {
      addAidType({
        ...form,
        minThreshold: Math.max(0, Number(form.minThreshold) || 0),
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            أنواع المساعدات والطرود الإغاثية
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            إدارة أصناف الطرود والحدود الدنيا للمخزون · الرصيد المتبقي = إجمالي الوارد − إجمالي
            المصروف
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasAccess('incoming') && (
            <button
              type="button"
              onClick={() => setActiveSection('incoming')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              تغذية المخزون
            </button>
          )}
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة نوع طرد</span>
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {aidTypesWithStats.map((aid) => (
          <div
            key={aid.id}
            className={`bg-white dark:bg-slate-900 rounded-2xl border p-5 flex flex-col justify-between ${
              aid.isLowStock
                ? 'border-red-300 dark:border-red-900 bg-red-50/20 dark:bg-red-950/15'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      aid.isLowStock
                        ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400'
                        : 'bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400'
                    }`}
                  >
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {aid.name}
                    </h3>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs">
                      {aid.isLowStock ? (
                        <span className="text-red-600 dark:text-red-400 font-bold flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          مخزون منخفض عن الحد الأدنى
                        </span>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          مخزون آمن
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openEditModal(aid)}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  title="تعديل النوع والحد الأدنى"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
                {aid.description || 'لا يوجد وصف إضافي.'}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-4 gap-2 text-center tabular-nums">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">الوارد</div>
                <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                  {aid.totalIncoming}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">المصروف</div>
                <div className="text-sm font-bold text-sky-700 dark:text-sky-400 mt-0.5">
                  {aid.totalDistributed}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">المتبقي</div>
                <div
                  className={`text-sm font-bold mt-0.5 ${
                    aid.isLowStock
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {aid.remainingStock}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">الحد الأدنى</div>
                <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                  {aid.minThreshold}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingItem ? 'تعديل نوع المساعدة' : 'إضافة نوع مساعدة جديد'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  اسم نوع الطرد / المساعدة *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="مثال: طرد حليب رضع"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    وحدة القياس *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    placeholder="طرد / سلة / علبة"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    الحد الأدنى للتنبيه *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.minThreshold}
                    onChange={(e) =>
                      setForm({ ...form, minThreshold: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  مكونات ووصف الطرد
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="تفاصيل محتويات الطرد..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
                >
                  {editingItem ? 'حفظ التعديلات' : 'إضافة النوع'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
