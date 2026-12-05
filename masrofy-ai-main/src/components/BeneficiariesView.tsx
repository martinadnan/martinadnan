import React, { useMemo, useState } from 'react';
import {
  Search,
  UserPlus,
  Edit3,
  Eye,
  AlertTriangle,
  X,
  HandHeart,
  Phone,
  MapPin,
  Users as UsersIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Beneficiary } from '../types';
import { getTodayISO } from '../data/seedData';
import { formatDateArabic, formatDateTimeArabic } from '../utils/storage';

const MARITAL_STATUS_OPTIONS = ['متزوجة', 'أرملة', 'مطلقة', 'عزباء', 'معيل أسرة'];
const ELIGIBILITY_REASONS = [
  'ولادة طبيعية – رعاية أم ومولود',
  'ولادة قيصرية – حالة إنسانية عاجلة',
  'ولادة مبكرة – متابعة الحاضنة',
  'ولادة طبيعية – ضعف الدخل',
  'رعاية أمراض مزمنة وتغذية علاجية',
  'حالة إنسانية طارئة',
];

export const BeneficiariesView: React.FC = () => {
  const {
    db,
    currentUser,
    addBeneficiary,
    updateBeneficiary,
    findBeneficiaryByNationalId,
    hasAccess,
    setActiveSection,
    setPreselectedBeneficiaryIdForDistribute,
  } = useApp();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [detailBeneficiary, setDetailBeneficiary] = useState<Beneficiary | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    nationalId: '',
    phone: '',
    birthDate: '',
    address: '',
    maritalStatus: 'متزوجة',
    familyMembersCount: 3,
    benefitDate: getTodayISO(),
    eligibilityReason: ELIGIBILITY_REASONS[0],
    receivedAidType: db.aidTypes[0]?.name || 'طرد أطفال',
    notes: '',
  });

  // Live duplicate National ID detection
  const duplicateMatch = useMemo(() => {
    if (!modalOpen || !form.nationalId.trim()) return undefined;
    return findBeneficiaryByNationalId(form.nationalId, editingId || undefined);
  }, [modalOpen, form.nationalId, editingId, findBeneficiaryByNationalId]);

  const filteredBeneficiaries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.beneficiaries.filter((b) => {
      if (statusFilter !== 'all' && b.maritalStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        b.fullName.toLowerCase().includes(q) ||
        b.nationalId.toLowerCase().includes(q) ||
        b.beneficiaryNumber.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.eligibilityReason.toLowerCase().includes(q)
      );
    });
  }, [db.beneficiaries, query, statusFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      fullName: '',
      nationalId: '',
      phone: '',
      birthDate: '',
      address: '',
      maritalStatus: 'متزوجة',
      familyMembersCount: 3,
      benefitDate: getTodayISO(),
      eligibilityReason: ELIGIBILITY_REASONS[0],
      receivedAidType: db.aidTypes[0]?.name || 'طرد أطفال',
      notes: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (b: Beneficiary) => {
    setEditingId(b.id);
    setForm({
      fullName: b.fullName,
      nationalId: b.nationalId,
      phone: b.phone,
      birthDate: b.birthDate,
      address: b.address,
      maritalStatus: b.maritalStatus,
      familyMembersCount: b.familyMembersCount,
      benefitDate: b.benefitDate,
      eligibilityReason: b.eligibilityReason,
      receivedAidType: b.receivedAidType,
      notes: b.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateBeneficiary(editingId, {
        ...form,
        familyMembersCount: Number(form.familyMembersCount) || 1,
      });
    } else {
      addBeneficiary({
        ...form,
        familyMembersCount: Number(form.familyMembersCount) || 1,
      });
    }
    setModalOpen(false);
  };

  const handleQuickDistribute = (beneficiaryId: string) => {
    setPreselectedBeneficiaryIdForDistribute(beneficiaryId);
    setActiveSection('distribute');
  };

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            سجل المستفيدين وحالات الولادة والرعاية
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            إجمالي المسجلين: {db.beneficiaries.length} مستفيد · التحقق التلقائي من رقم الهوية مفعّل
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>إضافة مستفيد جديد</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="بحث بالاسم الرباعي، رقم الهوية، رقم المستفيد، الهاتف، أو سبب الاستحقاق..."
            className="w-full pr-10 pl-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="all">كل الحالات الاجتماعية</option>
            {MARITAL_STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Beneficiaries Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {filteredBeneficiaries.length === 0 ? (
          <div className="p-10 text-center">
            <UsersIcon className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              لا توجد نتائج مطابقة للبحث
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              جرّب تغيير كلمات البحث أو أضف مستفيداً جديداً.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">رقم المستفيد</th>
                  <th className="py-3 px-4 font-semibold">الاسم الرباعي</th>
                  <th className="py-3 px-4 font-semibold">رقم الهوية</th>
                  <th className="py-3 px-4 font-semibold">الهاتف</th>
                  <th className="py-3 px-4 font-semibold">أفراد الأسرة</th>
                  <th className="py-3 px-4 font-semibold">سبب الاستحقاق</th>
                  <th className="py-3 px-4 font-semibold">آخر مساعدة</th>
                  <th className="py-3 px-4 font-semibold">تاريخ الاستفادة</th>
                  <th className="py-3 px-4 font-semibold text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredBeneficiaries.map((b) => (
                  <tr
                    key={b.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono-nums text-xs font-semibold text-teal-700 dark:text-teal-400 whitespace-nowrap">
                      {b.beneficiaryNumber}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {b.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {b.maritalStatus} · {b.address}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono-nums text-xs text-slate-700 dark:text-slate-300">
                      {b.nationalId}
                    </td>
                    <td className="py-3 px-4 font-mono-nums text-xs text-slate-700 dark:text-slate-300">
                      {b.phone}
                    </td>
                    <td className="py-3 px-4 font-mono-nums text-center text-slate-800 dark:text-slate-200">
                      {b.familyMembersCount}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 max-w-[200px]">
                      {b.eligibilityReason}
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-teal-800 dark:text-teal-400">
                      {b.receivedAidType || '—'}
                    </td>
                    <td className="py-3 px-4 font-mono-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDateArabic(b.benefitDate)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailBeneficiary(b)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="عرض الملف الكامل"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(b)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="تعديل البيانات"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {hasAccess('distribute') && (
                          <button
                            type="button"
                            onClick={() => handleQuickDistribute(b.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            title="توزيع مساعدة لهذا المستفيد"
                          >
                            <HandHeart className="w-3.5 h-3.5" />
                            <span>صرف</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Beneficiary Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full shadow-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingId ? 'تعديل بيانات المستفيد' : 'تسجيل مستفيد جديد'}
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
              {/* Duplicate National ID Alert */}
              {duplicateMatch && (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 flex items-start gap-2.5 text-sm text-amber-900 dark:text-amber-200">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">تنبيه: رقم الهوية مسجل مسبقاً في النظام!</div>
                    <div className="text-xs mt-1">
                      المستفيد المسجل: <strong>{duplicateMatch.fullName}</strong> (رقم المستفيد:{' '}
                      <span className="font-mono-nums">{duplicateMatch.beneficiaryNumber}</span>) ·
                      بتاريخ استفادة {formatDateArabic(duplicateMatch.benefitDate)}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    الاسم الرباعي *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="الاسم الأول والأب والجد والعائلة"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    رقم الهوية *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nationalId}
                    onChange={(e) => setForm({ ...form, nationalId: e.target.value })}
                    placeholder="رقم الهوية الوطنية / الإقامة"
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm font-mono-nums focus:outline-none focus:ring-2 ${
                      duplicateMatch
                        ? 'border-amber-400 bg-amber-50/50 dark:bg-amber-950/30 focus:ring-amber-500'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-teal-600'
                    } text-slate-900 dark:text-white`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    رقم الهاتف *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="05XXXXXXXX"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    تاريخ الميلاد
                  </label>
                  <input
                    type="date"
                    value={form.birthDate}
                    onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    الحالة الاجتماعية
                  </label>
                  <select
                    value={form.maritalStatus}
                    onChange={(e) => setForm({ ...form, maritalStatus: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    {MARITAL_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    مكان السكن *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="الحي – الشارع – المنزل"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    عدد أفراد الأسرة والمعالين *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    required
                    value={form.familyMembersCount}
                    onChange={(e) =>
                      setForm({ ...form, familyMembersCount: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    تاريخ الاستفادة *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.benefitDate}
                    onChange={(e) => setForm({ ...form, benefitDate: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    نوع المساعدة المستلمة / المقترحة
                  </label>
                  <select
                    value={form.receivedAidType}
                    onChange={(e) => setForm({ ...form, receivedAidType: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    {db.aidTypes.map((a) => (
                      <option key={a.id} value={a.name}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    سبب الاستحقاق *
                  </label>
                  <input
                    type="text"
                    list="eligibility-reasons-list"
                    required
                    value={form.eligibilityReason}
                    onChange={(e) => setForm({ ...form, eligibilityReason: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  <datalist id="eligibility-reasons-list">
                    {ELIGIBILITY_REASONS.map((r) => (
                      <option key={r} value={r} />
                    ))}
                  </datalist>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    الملاحظات
                  </label>
                  <textarea
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="تفاصيل الحالة الطبية أو الاجتماعية..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span>موظف إدخال البيانات: {currentUser?.fullName}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer"
                  >
                    {editingId ? 'حفظ التعديلات' : 'حفظ المستفيد'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailBeneficiary && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-xl w-full shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  ملف المستفيد: {detailBeneficiary.fullName}
                </h3>
                <p className="text-xs text-teal-700 dark:text-teal-400 font-mono-nums">
                  {detailBeneficiary.beneficiaryNumber} · الهوية: {detailBeneficiary.nationalId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailBeneficiary(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl">
                <div>
                  <span className="text-xs text-slate-500 block">رقم الهاتف</span>
                  <span className="font-semibold font-mono-nums flex items-center gap-1 mt-0.5">
                    <Phone className="w-3.5 h-3.5 text-teal-600" />
                    {detailBeneficiary.phone}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">تاريخ الميلاد</span>
                  <span className="font-semibold font-mono-nums mt-0.5 block">
                    {formatDateArabic(detailBeneficiary.birthDate)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">الحالة الاجتماعية</span>
                  <span className="font-semibold mt-0.5 block">
                    {detailBeneficiary.maritalStatus}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">عدد أفراد الأسرة والمعالين</span>
                  <span className="font-semibold font-mono-nums mt-0.5 block">
                    {detailBeneficiary.familyMembersCount} أفراد
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-xs text-slate-500 block">مكان السكن</span>
                  <span className="font-semibold flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" />
                    {detailBeneficiary.address}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <span className="text-xs text-slate-500 block">سبب الاستحقاق</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {detailBeneficiary.eligibilityReason}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">نوع المساعدة المستلمة</span>
                  <span className="font-semibold text-teal-700 dark:text-teal-400">
                    {detailBeneficiary.receivedAidType}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">الملاحظات</span>
                  <p className="text-slate-700 dark:text-slate-300">
                    {detailBeneficiary.notes || 'لا توجد ملاحظات'}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex flex-wrap justify-between gap-2">
                <span>موظف الإدخال: {detailBeneficiary.createdBy}</span>
                <span className="font-mono-nums">
                  وقت التسجيل: {formatDateTimeArabic(detailBeneficiary.createdAt)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
