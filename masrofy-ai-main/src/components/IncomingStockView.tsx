import React, { useState } from 'react';
import { PackagePlus, AlertTriangle, CheckCircle2, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getTodayISO } from '../data/seedData';
import { formatDateArabic, generateNextCode } from '../utils/storage';

export const IncomingStockView: React.FC = () => {
  const { db, currentUser, aidTypesWithStats, lowStockAidTypes, addIncoming } = useApp();

  const [form, setForm] = useState({
    donorId: db.donors[0]?.id || '',
    aidTypeId: db.aidTypes[0]?.id || '',
    quantity: 25,
    receivedDate: getTodayISO(),
    receiptNumber: generateNextCode(
      'RCV',
      db.incomingRecords.map((r) => r.receiptNumber)
    ),
    responsibleEmployee: currentUser?.fullName || '',
    notes: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = addIncoming({
      ...form,
      quantity: Number(form.quantity),
    });
    if (!res.ok && res.error) {
      setError(res.error);
      return;
    }
    const nextCode = generateNextCode(
      'RCV',
      [...db.incomingRecords.map((r) => r.receiptNumber), res.record?.receiptNumber || '']
    );
    setForm((prev) => ({
      ...prev,
      quantity: 20,
      receiptNumber: nextCode,
      notes: '',
    }));
  };

  return (
    <div className="space-y-6">
      {/* Low Stock Prominent Red Alert */}
      {lowStockAidTypes.length > 0 && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-900">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-400 font-bold text-sm mb-2">
            <AlertTriangle className="w-5 h-5" />
            <span>تنبيه هام: أصناف وصلت إلى الحد الأدنى للمخزون أو أقل</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockAidTypes.map((aid) => (
              <div
                key={aid.id}
                className="bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900 rounded-xl p-3 flex items-center justify-between"
              >
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{aid.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    الحد الأدنى: {aid.minThreshold} {aid.unit}
                  </div>
                </div>
                <div className="text-left tabular-nums">
                  <div className="text-lg font-bold text-red-600 dark:text-red-400">
                    {aid.remainingStock}
                  </div>
                  <div className="text-[11px] text-red-600 dark:text-red-400">متبقي فقط</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Register Incoming Form + Live Inventory Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400 flex items-center justify-center">
              <PackagePlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                تسجيل استلام وارد جديد
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                يُضاف تلقائياً إلى رصيد المخزون الحالي
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                الجهة المانحة *
              </label>
              <select
                required
                value={form.donorId}
                onChange={(e) => setForm({ ...form, donorId: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {db.donors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                نوع الطرد *
              </label>
              <select
                required
                value={form.aidTypeId}
                onChange={(e) => setForm({ ...form, aidTypeId: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {aidTypesWithStats.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} (المتبقي حالياً: {a.remainingStock} {a.unit})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  الكمية الواردة *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  تاريخ الاستلام *
                </label>
                <input
                  type="date"
                  required
                  value={form.receivedDate}
                  onChange={(e) => setForm({ ...form, receivedDate: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  رقم سند الاستلام *
                </label>
                <input
                  type="text"
                  required
                  value={form.receiptNumber}
                  onChange={(e) => setForm({ ...form, receiptNumber: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  الموظف المسؤول *
                </label>
                <input
                  type="text"
                  required
                  value={form.responsibleEmployee}
                  onChange={(e) => setForm({ ...form, responsibleEmployee: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                الملاحظات
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="تفاصيل الشحنة أو رقم التوريد..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>تسجيل الوارد وتحديث المخزون</span>
            </button>
          </form>
        </div>

        {/* Live Stock Summary Table (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              ملخص أرصدة المخزون الحالية
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              الرصيد المتبقي = إجمالي الوارد − إجمالي المصروف
            </p>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">نوع الطرد</th>
                  <th className="py-3 px-4 font-semibold">إجمالي الوارد</th>
                  <th className="py-3 px-4 font-semibold">إجمالي المصروف</th>
                  <th className="py-3 px-4 font-semibold">الرصيد المتبقي</th>
                  <th className="py-3 px-4 font-semibold">الحد الأدنى</th>
                  <th className="py-3 px-4 font-semibold">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                {aidTypesWithStats.map((a) => (
                  <tr
                    key={a.id}
                    className={
                      a.isLowStock
                        ? 'bg-red-50/50 dark:bg-red-950/20'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }
                  >
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {a.name}
                    </td>
                    <td className="py-3 px-4 font-mono-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                      {a.totalIncoming}
                    </td>
                    <td className="py-3 px-4 font-mono-nums text-sky-700 dark:text-sky-400 font-semibold">
                      {a.totalDistributed}
                    </td>
                    <td
                      className={`py-3 px-4 font-mono-nums font-bold ${
                        a.isLowStock
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {a.remainingStock} {a.unit}
                    </td>
                    <td className="py-3 px-4 font-mono-nums text-slate-500 dark:text-slate-400">
                      {a.minThreshold}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {a.isLowStock ? (
                        <span className="text-red-600 dark:text-red-400 font-bold flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          منخفض
                        </span>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          متوفر
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Incoming Receipts History Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            سجل سندات استلام الوارد ({db.incomingRecords.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 font-semibold">رقم السند</th>
                <th className="py-3 px-4 font-semibold">الجهة المانحة</th>
                <th className="py-3 px-4 font-semibold">نوع الطرد</th>
                <th className="py-3 px-4 font-semibold">الكمية</th>
                <th className="py-3 px-4 font-semibold">تاريخ الاستلام</th>
                <th className="py-3 px-4 font-semibold">الموظف المسؤول</th>
                <th className="py-3 px-4 font-semibold">الملاحظات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {db.incomingRecords.map((rec) => (
                <tr
                  key={rec.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-4 font-mono-nums text-xs font-semibold text-teal-700 dark:text-teal-400">
                    {rec.receiptNumber}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                    {rec.donorName}
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                    {rec.aidTypeName}
                  </td>
                  <td className="py-3 px-4 font-mono-nums font-bold text-emerald-700 dark:text-emerald-400">
                    +{rec.quantity}
                  </td>
                  <td className="py-3 px-4 font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                    {formatDateArabic(rec.receivedDate)}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                    {rec.responsibleEmployee}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 max-w-[240px]">
                    {rec.notes || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
