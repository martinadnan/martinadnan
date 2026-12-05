import React, { useEffect, useMemo, useState } from 'react';
import {
  HandHeart,
  CheckCircle2,
  AlertTriangle,
  Printer,
  Search,
  UserCheck,
  Package,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getTodayISO } from '../data/seedData';
import { formatDateArabic } from '../utils/storage';

export const DistributeAidView: React.FC = () => {
  const {
    db,
    currentUser,
    aidTypesWithStats,
    distributeAid,
    setSelectedReceipt,
    preselectedBeneficiaryIdForDistribute,
    setPreselectedBeneficiaryIdForDistribute,
  } = useApp();

  const [beneficiarySearch, setBeneficiarySearch] = useState('');
  const [beneficiaryId, setBeneficiaryId] = useState(
    preselectedBeneficiaryIdForDistribute || db.beneficiaries[0]?.id || ''
  );
  const [aidTypeId, setAidTypeId] = useState(db.aidTypes[0]?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [distributionDate, setDistributionDate] = useState(getTodayISO());
  const [employeeName, setEmployeeName] = useState(currentUser?.fullName || '');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (preselectedBeneficiaryIdForDistribute) {
      setBeneficiaryId(preselectedBeneficiaryIdForDistribute);
      setPreselectedBeneficiaryIdForDistribute(null);
    }
  }, [preselectedBeneficiaryIdForDistribute, setPreselectedBeneficiaryIdForDistribute]);

  const filteredBeneficiaries = useMemo(() => {
    const q = beneficiarySearch.trim().toLowerCase();
    if (!q) return db.beneficiaries;
    return db.beneficiaries.filter(
      (b) =>
        b.fullName.toLowerCase().includes(q) ||
        b.nationalId.toLowerCase().includes(q) ||
        b.beneficiaryNumber.toLowerCase().includes(q)
    );
  }, [db.beneficiaries, beneficiarySearch]);

  const selectedBeneficiary = useMemo(
    () => db.beneficiaries.find((b) => b.id === beneficiaryId) || null,
    [db.beneficiaries, beneficiaryId]
  );

  const selectedAidStat = useMemo(
    () => aidTypesWithStats.find((a) => a.id === aidTypeId) || null,
    [aidTypesWithStats, aidTypeId]
  );

  const exceedsStock = Boolean(
    selectedAidStat && (quantity > selectedAidStat.remainingStock || selectedAidStat.remainingStock <= 0)
  );

  const handleConfirmDistribution = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = distributeAid({
      beneficiaryId,
      aidTypeId,
      quantity: Number(quantity),
      distributionDate,
      employeeName,
      notes,
    });
    if (!res.ok) {
      setError(res.error || 'تعذر إتمام عملية التوزيع.');
      return;
    }
    setQuantity(1);
    setNotes('');
    if (res.record) {
      setSelectedReceipt(res.record);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Distribution Form (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
              <HandHeart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                تسجيل عملية توزيع مساعدة
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                المستفيد ← نوع المساعدة ← الكمية ← التاريخ ← الموظف ← تأكيد التسليم وإصدار الإيصال
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-center gap-2 text-sm text-red-700 dark:text-red-300">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleConfirmDistribution} className="space-y-4">
            {/* Step 1: Beneficiary Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                1. اختيار المستفيد *
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={beneficiarySearch}
                  onChange={(e) => setBeneficiarySearch(e.target.value)}
                  placeholder="تصفية سريعة باسم المستفيد أو رقم الهوية..."
                  className="w-full pr-10 pl-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <select
                required
                value={beneficiaryId}
                onChange={(e) => setBeneficiaryId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {filteredBeneficiaries.length === 0 ? (
                  <option value="">لا يوجد مستفيد مطابق</option>
                ) : (
                  filteredBeneficiaries.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.fullName} — ({b.beneficiaryNumber} · هوية: {b.nationalId})
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Step 2 & 3: Aid Type & Quantity */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  2. نوع المساعدة *
                </label>
                <select
                  required
                  value={aidTypeId}
                  onChange={(e) => setAidTypeId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {aidTypesWithStats.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} (المتوفر: {a.remainingStock} {a.unit})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  3. الكمية *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono-nums focus:outline-none focus:ring-2 ${
                    exceedsStock
                      ? 'border-red-400 bg-red-50/50 dark:bg-red-950/30 text-red-700 dark:text-red-300 focus:ring-red-500'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-teal-600'
                  }`}
                />
              </div>
            </div>

            {exceedsStock && selectedAidStat && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  لا يمكن توزيع كمية أكبر من المخزون المتوفر! المتاح حالياً من ({selectedAidStat.name}
                  ) هو <strong>{selectedAidStat.remainingStock}</strong> {selectedAidStat.unit}.
                </span>
              </div>
            )}

            {/* Step 4 & 5: Date & Employee */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  4. تاريخ التوزيع *
                </label>
                <input
                  type="date"
                  required
                  value={distributionDate}
                  onChange={(e) => setDistributionDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  5. الموظف المسؤول *
                </label>
                <input
                  type="text"
                  required
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            {/* Step 6: Notes */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                6. الملاحظات
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="ملاحظات التسليم، رقم الغرفة أو الجناح، حالة المستفيد..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <button
              type="submit"
              disabled={exceedsStock || !beneficiaryId || !aidTypeId}
              className="w-full py-3 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>تأكيد التسليم وإصدار الإيصال</span>
            </button>
          </form>
        </div>

        {/* Live Context Preview Card (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Selected Beneficiary Preview */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white mb-3">
              <UserCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>بيانات المستفيد المختار</span>
            </div>
            {selectedBeneficiary ? (
              <div className="space-y-2 text-xs">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {selectedBeneficiary.fullName}
                </div>
                <div className="text-slate-500 dark:text-slate-400 font-mono-nums">
                  رقم المستفيد: {selectedBeneficiary.beneficiaryNumber} · الهوية:{' '}
                  {selectedBeneficiary.nationalId}
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  سبب الاستحقاق: {selectedBeneficiary.eligibilityReason}
                </div>
                <div className="text-slate-500 dark:text-slate-400">
                  أفراد الأسرة: {selectedBeneficiary.familyMembersCount} · السكن:{' '}
                  {selectedBeneficiary.address}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">لم يتم اختيار مستفيد.</p>
            )}
          </div>

          {/* Selected Aid Type Stock Preview */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white mb-3">
              <Package className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>رصيد الصنف المختار قبل وبعد التسليم</span>
            </div>
            {selectedAidStat ? (
              <div className="space-y-3 tabular-nums">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">النوع</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {selectedAidStat.name}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">الرصيد المتاح حالياً</span>
                  <span className="font-bold font-mono-nums text-teal-700 dark:text-teal-400">
                    {selectedAidStat.remainingStock} {selectedAidStat.unit}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">الكمية المطلوب صرفها</span>
                  <span className="font-bold font-mono-nums text-sky-700 dark:text-sky-400">
                    − {quantity} {selectedAidStat.unit}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-sm">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    الرصيد المتوقع بعد التسليم
                  </span>
                  <span
                    className={`font-bold font-mono-nums ${
                      selectedAidStat.remainingStock - quantity <= selectedAidStat.minThreshold
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {selectedAidStat.remainingStock - quantity} {selectedAidStat.unit}
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Distribution Operations Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            سجل عمليات التوزيع ({db.distributionRecords.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 font-semibold">رقم العملية</th>
                <th className="py-3 px-4 font-semibold">المستفيد</th>
                <th className="py-3 px-4 font-semibold">رقم الهوية</th>
                <th className="py-3 px-4 font-semibold">نوع المساعدة</th>
                <th className="py-3 px-4 font-semibold">الكمية</th>
                <th className="py-3 px-4 font-semibold">تاريخ التوزيع</th>
                <th className="py-3 px-4 font-semibold">الموظف</th>
                <th className="py-3 px-4 font-semibold text-center">إيصال التسليم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {db.distributionRecords.map((rec) => (
                <tr
                  key={rec.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-4 font-mono-nums text-xs font-semibold text-teal-700 dark:text-teal-400">
                    {rec.operationNumber}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                    {rec.beneficiaryName}
                  </td>
                  <td className="py-3 px-4 font-mono-nums text-xs text-slate-600 dark:text-slate-300">
                    {rec.beneficiaryNationalId}
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                    {rec.aidTypeName}
                  </td>
                  <td className="py-3 px-4 font-mono-nums font-bold text-slate-900 dark:text-white">
                    {rec.quantity}
                  </td>
                  <td className="py-3 px-4 font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                    {formatDateArabic(rec.distributionDate)}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                    {rec.employeeName}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => setSelectedReceipt(rec)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-xs font-semibold cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>عرض وطباعة</span>
                    </button>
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
