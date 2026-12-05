import React, { useMemo, useState } from 'react';
import { Printer, Download, FileBarChart2, HeartHandshake } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getTodayISO } from '../data/seedData';
import { exportToCSV, formatDateArabic } from '../utils/storage';

type ReportType =
  | 'beneficiaries'
  | 'distributions'
  | 'inventory'
  | 'incoming'
  | 'donors'
  | 'daily'
  | 'monthly'
  | 'annual';

const REPORT_LIST: { id: ReportType; label: string }[] = [
  { id: 'beneficiaries', label: 'تقرير المستفيدين' },
  { id: 'distributions', label: 'تقرير عمليات التوزيع' },
  { id: 'inventory', label: 'تقرير المخزون' },
  { id: 'incoming', label: 'تقرير الوارد' },
  { id: 'donors', label: 'تقرير الجهات المانحة' },
  { id: 'daily', label: 'التقرير اليومي' },
  { id: 'monthly', label: 'التقرير الشهري' },
  { id: 'annual', label: 'التقرير السنوي' },
];

export const ReportsView: React.FC = () => {
  const { db, aidTypesWithStats } = useApp();
  const today = getTodayISO();

  const [reportType, setReportType] = useState<ReportType>('distributions');
  const [selectedDay, setSelectedDay] = useState(today);
  const [selectedMonth, setSelectedMonth] = useState(today.slice(0, 7)); // YYYY-MM
  const [selectedYear, setSelectedYear] = useState(today.slice(0, 4)); // YYYY

  const activeReportMeta = REPORT_LIST.find((r) => r.id === reportType)!;

  const reportData = useMemo(() => {
    if (reportType === 'beneficiaries') {
      return {
        summary: [
          { label: 'إجمالي المستفيدين', value: db.beneficiaries.length },
          {
            label: 'إجمالي أفراد الأسر المستفيدة',
            value: db.beneficiaries.reduce((s, b) => s + b.familyMembersCount, 0),
          },
        ],
        headers: [
          'رقم المستفيد',
          'الاسم الرباعي',
          'رقم الهوية',
          'الهاتف',
          'أفراد الأسرة',
          'سبب الاستحقاق',
          'آخر مساعدة',
          'تاريخ الاستفادة',
        ],
        rows: db.beneficiaries.map((b) => [
          b.beneficiaryNumber,
          b.fullName,
          b.nationalId,
          b.phone,
          b.familyMembersCount,
          b.eligibilityReason,
          b.receivedAidType,
          b.benefitDate,
        ]),
      };
    }

    if (reportType === 'distributions') {
      return {
        summary: [
          { label: 'عدد العمليات', value: db.distributionRecords.length },
          {
            label: 'إجمالي الكميات المصروفة',
            value: db.distributionRecords.reduce((s, r) => s + r.quantity, 0),
          },
        ],
        headers: [
          'رقم العملية',
          'اسم المستفيد',
          'رقم الهوية',
          'نوع المساعدة',
          'الكمية',
          'تاريخ التوزيع',
          'الموظف',
        ],
        rows: db.distributionRecords.map((r) => [
          r.operationNumber,
          r.beneficiaryName,
          r.beneficiaryNationalId,
          r.aidTypeName,
          r.quantity,
          r.distributionDate,
          r.employeeName,
        ]),
      };
    }

    if (reportType === 'inventory') {
      const totalInc = aidTypesWithStats.reduce((s, a) => s + a.totalIncoming, 0);
      const totalDist = aidTypesWithStats.reduce((s, a) => s + a.totalDistributed, 0);
      const totalRem = totalInc - totalDist;
      return {
        summary: [
          { label: 'إجمالي الوارد', value: totalInc },
          { label: 'إجمالي المصروف', value: totalDist },
          { label: 'الرصيد المتبقي', value: totalRem },
        ],
        headers: [
          'نوع الطرد',
          'الوحدة',
          'إجمالي الوارد',
          'إجمالي المصروف',
          'الرصيد المتبقي',
          'الحد الأدنى',
          'الحالة',
        ],
        rows: aidTypesWithStats.map((a) => [
          a.name,
          a.unit,
          a.totalIncoming,
          a.totalDistributed,
          a.remainingStock,
          a.minThreshold,
          a.isLowStock ? 'مخزون منخفض' : 'متوفر',
        ]),
      };
    }

    if (reportType === 'incoming') {
      return {
        summary: [
          { label: 'عدد سندات الاستلام', value: db.incomingRecords.length },
          {
            label: 'إجمالي الكميات الواردة',
            value: db.incomingRecords.reduce((s, r) => s + r.quantity, 0),
          },
        ],
        headers: [
          'رقم السند',
          'الجهة المانحة',
          'نوع الطرد',
          'الكمية',
          'تاريخ الاستلام',
          'الموظف المسؤول',
        ],
        rows: db.incomingRecords.map((r) => [
          r.receiptNumber,
          r.donorName,
          r.aidTypeName,
          r.quantity,
          r.receivedDate,
          r.responsibleEmployee,
        ]),
      };
    }

    if (reportType === 'donors') {
      return {
        summary: [
          { label: 'عدد الجهات المانحة', value: db.donors.length },
          {
            label: 'إجمالي الطرود الموردة',
            value: db.incomingRecords.reduce((s, r) => s + r.quantity, 0),
          },
        ],
        headers: [
          'اسم الجهة',
          'نوع الجهة',
          'مسؤول التواصل',
          'رقم الهاتف',
          'عدد التوريدات',
          'إجمالي الكميات',
        ],
        rows: db.donors.map((d) => {
          const recs = db.incomingRecords.filter((r) => r.donorId === d.id);
          return [
            d.name,
            d.donorType,
            d.contactPerson,
            d.phone,
            recs.length,
            recs.reduce((s, r) => s + r.quantity, 0),
          ];
        }),
      };
    }

    // Period reports: daily, monthly, annual
    const prefix =
      reportType === 'daily'
        ? selectedDay
        : reportType === 'monthly'
        ? selectedMonth
        : selectedYear;

    const filteredDist = db.distributionRecords.filter((r) =>
      r.distributionDate.startsWith(prefix)
    );
    const filteredInc = db.incomingRecords.filter((r) => r.receivedDate.startsWith(prefix));
    const filteredBen = db.beneficiaries.filter((b) => b.benefitDate.startsWith(prefix));

    return {
      summary: [
        { label: `عمليات التوزيع (${prefix})`, value: filteredDist.length },
        {
          label: 'الطرود المصروفة',
          value: filteredDist.reduce((s, r) => s + r.quantity, 0),
        },
        {
          label: 'الطرود الواردة',
          value: filteredInc.reduce((s, r) => s + r.quantity, 0),
        },
        { label: 'المستفيدون المسجلون', value: filteredBen.length },
      ],
      headers: [
        'نوع الحركة',
        'الرقم المرجعي',
        'الجهة / المستفيد',
        'نوع الطرد',
        'الكمية',
        'التاريخ',
        'الموظف',
      ],
      rows: [
        ...filteredDist.map((d) => [
          'صرف مساعدة',
          d.operationNumber,
          d.beneficiaryName,
          d.aidTypeName,
          d.quantity,
          d.distributionDate,
          d.employeeName,
        ]),
        ...filteredInc.map((i) => [
          'استلام وارد',
          i.receiptNumber,
          i.donorName,
          i.aidTypeName,
          i.quantity,
          i.receivedDate,
          i.responsibleEmployee,
        ]),
      ],
    };
  }, [
    reportType,
    db.beneficiaries,
    db.distributionRecords,
    db.incomingRecords,
    db.donors,
    aidTypesWithStats,
    selectedDay,
    selectedMonth,
    selectedYear,
  ]);

  const handleExportCSV = () => {
    exportToCSV(
      `humanaid-${reportType}-${today}.csv`,
      reportData.headers,
      reportData.rows
    );
  };

  return (
    <div className="space-y-5">
      {/* Controls & Report Selector (Hidden in print) */}
      <div className="space-y-4 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              مركز التقارير والإحصاءات القابلة للطباعة
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              اختر نوع التقرير المطلوب لمعاينته وطباعته أو تصديره بصيغة CSV
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>تصدير CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة التقرير</span>
            </button>
          </div>
        </div>

        {/* Report Type Buttons */}
        <div className="flex flex-wrap gap-2">
          {REPORT_LIST.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setReportType(r.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                reportType === r.id
                  ? 'bg-teal-700 border-teal-700 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Period Selectors for Daily / Monthly / Annual */}
        {(reportType === 'daily' || reportType === 'monthly' || reportType === 'annual') && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center gap-3">
            <FileBarChart2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              تحديد الفترة الزمنية:
            </span>
            {reportType === 'daily' && (
              <input
                type="date"
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums"
              />
            )}
            {reportType === 'monthly' && (
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums"
              />
            )}
            {reportType === 'annual' && (
              <input
                type="number"
                min={2020}
                max={2035}
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-28 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums"
              />
            )}
          </div>
        )}
      </div>

      {/* Printable Report Sheet */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 print-container">
        {/* Report Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {db.settings.hospitalName}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeReportMeta.label} · {db.settings.departmentName}
              </p>
            </div>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-nums">
            تاريخ التقرير: {formatDateArabic(today)}
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {reportData.summary.map((s) => (
            <div
              key={s.label}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700"
            >
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{s.label}</div>
              <div className="text-lg font-bold font-mono-nums text-slate-900 dark:text-white mt-0.5">
                {s.value.toLocaleString('en-US')}
              </div>
            </div>
          ))}
        </div>

        {/* Report Table */}
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
          <table className="w-full text-xs sm:text-sm text-right">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
              <tr>
                {reportData.headers.map((h) => (
                  <th key={h} className="py-3 px-3.5 font-semibold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
              {reportData.rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="py-2.5 px-3.5 text-slate-800 dark:text-slate-200">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
              {reportData.rows.length === 0 && (
                <tr>
                  <td
                    colSpan={reportData.headers.length}
                    className="py-8 text-center text-slate-500"
                  >
                    لا توجد بيانات مسجلة ضمن نطاق هذا التقرير.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
