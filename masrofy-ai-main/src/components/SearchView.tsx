import React, { useMemo, useState } from 'react';
import { Search, FilterX, Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateArabic } from '../utils/storage';

type SearchScope = 'distributions' | 'beneficiaries' | 'aid_types' | 'donors';

export const SearchView: React.FC = () => {
  const { db, aidTypesWithStats, setSelectedReceipt } = useApp();

  const [scope, setScope] = useState<SearchScope>('distributions');
  const [query, setQuery] = useState('');
  const [aidTypeFilter, setAidTypeFilter] = useState('all');
  const [donorFilter, setDonorFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const clearFilters = () => {
    setQuery('');
    setAidTypeFilter('all');
    setDonorFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  const q = query.trim().toLowerCase();

  const distributionResults = useMemo(() => {
    return db.distributionRecords.filter((r) => {
      if (aidTypeFilter !== 'all' && r.aidTypeId !== aidTypeFilter) return false;
      if (dateFrom && r.distributionDate < dateFrom) return false;
      if (dateTo && r.distributionDate > dateTo) return false;
      if (!q) return true;
      return (
        r.operationNumber.toLowerCase().includes(q) ||
        r.beneficiaryName.toLowerCase().includes(q) ||
        r.beneficiaryNationalId.toLowerCase().includes(q) ||
        r.beneficiaryNumber.toLowerCase().includes(q) ||
        r.aidTypeName.toLowerCase().includes(q) ||
        r.employeeName.toLowerCase().includes(q)
      );
    });
  }, [db.distributionRecords, aidTypeFilter, dateFrom, dateTo, q]);

  const beneficiaryResults = useMemo(() => {
    return db.beneficiaries.filter((b) => {
      if (aidTypeFilter !== 'all') {
        const aidObj = db.aidTypes.find((a) => a.id === aidTypeFilter);
        if (aidObj && b.receivedAidType !== aidObj.name) return false;
      }
      if (dateFrom && b.benefitDate < dateFrom) return false;
      if (dateTo && b.benefitDate > dateTo) return false;
      if (!q) return true;
      return (
        b.fullName.toLowerCase().includes(q) ||
        b.nationalId.toLowerCase().includes(q) ||
        b.beneficiaryNumber.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.eligibilityReason.toLowerCase().includes(q)
      );
    });
  }, [db.beneficiaries, db.aidTypes, aidTypeFilter, dateFrom, dateTo, q]);

  const aidResults = useMemo(() => {
    return aidTypesWithStats.filter((a) => {
      if (aidTypeFilter !== 'all' && a.id !== aidTypeFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q)
      );
    });
  }, [aidTypesWithStats, aidTypeFilter, q]);

  const donorResults = useMemo(() => {
    return db.donors
      .map((d) => {
        const incoming = db.incomingRecords.filter((r) => {
          if (r.donorId !== d.id) return false;
          if (aidTypeFilter !== 'all' && r.aidTypeId !== aidTypeFilter) return false;
          if (dateFrom && r.receivedDate < dateFrom) return false;
          if (dateTo && r.receivedDate > dateTo) return false;
          return true;
        });
        return {
          ...d,
          shipmentsCount: incoming.length,
          totalQuantity: incoming.reduce((s, r) => s + r.quantity, 0),
        };
      })
      .filter((d) => {
        if (donorFilter !== 'all' && d.id !== donorFilter) return false;
        if (!q) return true;
        return (
          d.name.toLowerCase().includes(q) ||
          d.contactPerson.toLowerCase().includes(q) ||
          d.donorType.toLowerCase().includes(q) ||
          d.phone.toLowerCase().includes(q)
        );
      });
  }, [db.donors, db.incomingRecords, aidTypeFilter, donorFilter, dateFrom, dateTo, q]);

  const tabs: { id: SearchScope; label: string; count: number }[] = [
    { id: 'distributions', label: 'عمليات التوزيع', count: distributionResults.length },
    { id: 'beneficiaries', label: 'المستفيدون', count: beneficiaryResults.length },
    { id: 'aid_types', label: 'المساعدات والمخزون', count: aidResults.length },
    { id: 'donors', label: 'الجهات المانحة', count: donorResults.length },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          البحث والاستعلام المتقدم
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          استعلم عن المستفيدين أو عمليات التوزيع أو الطرود أو الجهات المانحة باستخدام فلاتر متعددة
        </p>
      </div>

      {/* Scope Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setScope(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              scope === tab.id
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>{tab.label}</span>
            <span className="font-mono-nums opacity-80">({tab.count})</span>
          </button>
        ))}
      </div>

      {/* Multi-Filter Box */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="الاسم، رقم الهوية، رقم العملية، أو نوع المساعدة..."
              className="w-full pr-10 pl-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <select
            value={aidTypeFilter}
            onChange={(e) => setAidTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="all">جميع أنواع المساعدات</option>
            {db.aidTypes.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="من تاريخ"
            title="من تاريخ"
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="إلى تاريخ"
              title="إلى تاريخ"
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <button
              type="button"
              onClick={clearFilters}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              title="إعادة تعيين الفلاتر"
            >
              <FilterX className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          {scope === 'distributions' && (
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
                  <th className="py-3 px-4 font-semibold text-center">الإيصال</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {distributionResults.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono-nums text-xs font-bold text-teal-700 dark:text-teal-400">
                      {r.operationNumber}
                    </td>
                    <td className="py-3 px-4 font-medium">{r.beneficiaryName}</td>
                    <td className="py-3 px-4 font-mono-nums text-xs">{r.beneficiaryNationalId}</td>
                    <td className="py-3 px-4">{r.aidTypeName}</td>
                    <td className="py-3 px-4 font-mono-nums font-bold">{r.quantity}</td>
                    <td className="py-3 px-4 font-mono-nums text-xs text-slate-500">
                      {formatDateArabic(r.distributionDate)}
                    </td>
                    <td className="py-3 px-4 text-xs">{r.employeeName}</td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedReceipt(r)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-teal-600 text-xs font-semibold cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>إيصال</span>
                      </button>
                    </td>
                  </tr>
                ))}
                {distributionResults.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-500 text-sm">
                      لا توجد عمليات توزيع مطابقة لمعايير البحث.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {scope === 'beneficiaries' && (
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">رقم المستفيد</th>
                  <th className="py-3 px-4 font-semibold">الاسم الرباعي</th>
                  <th className="py-3 px-4 font-semibold">رقم الهوية</th>
                  <th className="py-3 px-4 font-semibold">الهاتف</th>
                  <th className="py-3 px-4 font-semibold">سبب الاستحقاق</th>
                  <th className="py-3 px-4 font-semibold">المساعدة المستلمة</th>
                  <th className="py-3 px-4 font-semibold">تاريخ الاستفادة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {beneficiaryResults.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono-nums text-xs font-bold text-teal-700 dark:text-teal-400">
                      {b.beneficiaryNumber}
                    </td>
                    <td className="py-3 px-4 font-medium">{b.fullName}</td>
                    <td className="py-3 px-4 font-mono-nums text-xs">{b.nationalId}</td>
                    <td className="py-3 px-4 font-mono-nums text-xs">{b.phone}</td>
                    <td className="py-3 px-4 text-xs">{b.eligibilityReason}</td>
                    <td className="py-3 px-4 text-xs font-semibold text-teal-700 dark:text-teal-400">
                      {b.receivedAidType}
                    </td>
                    <td className="py-3 px-4 font-mono-nums text-xs text-slate-500">
                      {formatDateArabic(b.benefitDate)}
                    </td>
                  </tr>
                ))}
                {beneficiaryResults.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500 text-sm">
                      لا يوجد مستفيدون مطابقون لمعايير البحث.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {scope === 'aid_types' && (
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">نوع الطرد</th>
                  <th className="py-3 px-4 font-semibold">الوحدة</th>
                  <th className="py-3 px-4 font-semibold">إجمالي الوارد</th>
                  <th className="py-3 px-4 font-semibold">إجمالي المصروف</th>
                  <th className="py-3 px-4 font-semibold">الرصيد المتبقي</th>
                  <th className="py-3 px-4 font-semibold">الحد الأدنى</th>
                  <th className="py-3 px-4 font-semibold">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                {aidResults.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-semibold">{a.name}</td>
                    <td className="py-3 px-4 text-xs">{a.unit}</td>
                    <td className="py-3 px-4 font-mono-nums text-emerald-700 dark:text-emerald-400">
                      {a.totalIncoming}
                    </td>
                    <td className="py-3 px-4 font-mono-nums text-sky-700 dark:text-sky-400">
                      {a.totalDistributed}
                    </td>
                    <td className="py-3 px-4 font-mono-nums font-bold">{a.remainingStock}</td>
                    <td className="py-3 px-4 font-mono-nums text-slate-500">{a.minThreshold}</td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      {a.isLowStock ? (
                        <span className="text-red-600">مخزون منخفض</span>
                      ) : (
                        <span className="text-emerald-700">متوفر</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {scope === 'donors' && (
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">اسم الجهة المانحة</th>
                  <th className="py-3 px-4 font-semibold">نوع الجهة</th>
                  <th className="py-3 px-4 font-semibold">مسؤول التواصل</th>
                  <th className="py-3 px-4 font-semibold">الهاتف</th>
                  <th className="py-3 px-4 font-semibold">التوريدات المطابقة</th>
                  <th className="py-3 px-4 font-semibold">إجمالي الكميات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                {donorResults.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-semibold">{d.name}</td>
                    <td className="py-3 px-4 text-xs">{d.donorType}</td>
                    <td className="py-3 px-4 text-xs">{d.contactPerson}</td>
                    <td className="py-3 px-4 font-mono-nums text-xs">{d.phone}</td>
                    <td className="py-3 px-4 font-mono-nums">{d.shipmentsCount}</td>
                    <td className="py-3 px-4 font-mono-nums font-bold text-teal-700 dark:text-teal-400">
                      {d.totalQuantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
