import React, { useMemo, useState } from 'react';
import {
  Users,
  HandHeart,
  PackageCheck,
  Archive,
  CalendarCheck,
  UserCheck,
  Building2,
  AlertTriangle,
  ArrowUpLeft,
  Printer,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getTodayISO } from '../data/seedData';
import { formatDateArabic } from '../utils/storage';

const CHART_COLORS = [
  '#0f766e', // teal-700
  '#0284c7', // sky-600
  '#059669', // emerald-600
  '#d97706', // amber-600
  '#e11d48', // rose-600
  '#475569', // slate-600
];

export const DashboardView: React.FC = () => {
  const {
    db,
    aidTypesWithStats,
    lowStockAidTypes,
    hasAccess,
    setActiveSection,
    setSelectedReceipt,
  } = useApp();

  const [hoveredMonthIndex, setHoveredMonthIndex] = useState<number | null>(null);

  const today = getTodayISO();
  const currentMonthPrefix = today.slice(0, 7); // YYYY-MM

  const kpis = useMemo(() => {
    const totalBeneficiaries = db.beneficiaries.length;
    const totalDistributed = aidTypesWithStats.reduce((sum, a) => sum + a.totalDistributed, 0);
    const totalIncoming = aidTypesWithStats.reduce((sum, a) => sum + a.totalIncoming, 0);
    const remainingStock = totalIncoming - totalDistributed;
    const distributionsToday = db.distributionRecords.filter(
      (d) => d.distributionDate === today
    ).length;
    const beneficiariesThisMonth = db.beneficiaries.filter(
      (b) => b.benefitDate.startsWith(currentMonthPrefix) || b.createdAt.startsWith(currentMonthPrefix)
    ).length;
    const totalDonors = db.donors.length;
    const lowStockCount = lowStockAidTypes.length;

    return {
      totalBeneficiaries,
      totalDistributed,
      totalIncoming,
      remainingStock,
      distributionsToday,
      beneficiariesThisMonth,
      totalDonors,
      lowStockCount,
    };
  }, [db.beneficiaries, db.distributionRecords, db.donors, aidTypesWithStats, lowStockAidTypes, today, currentMonthPrefix]);

  // Monthly distribution & incoming aggregation (last 6 months)
  const monthlyChartData = useMemo(() => {
    const months: { key: string; label: string; distributed: number; incoming: number; opsCount: number }[] = [];
    const baseDate = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(baseDate.getFullYear(), baseDate.getMonth() - i, 1);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const key = `${y}-${m}`;
      const label = new Intl.DateTimeFormat('ar-EG', { month: 'short' }).format(d);
      const distRows = db.distributionRecords.filter((r) => r.distributionDate.startsWith(key));
      const incRows = db.incomingRecords.filter((r) => r.receivedDate.startsWith(key));
      months.push({
        key,
        label,
        distributed: distRows.reduce((s, r) => s + r.quantity, 0),
        incoming: incRows.reduce((s, r) => s + r.quantity, 0),
        opsCount: distRows.length,
      });
    }
    return months;
  }, [db.distributionRecords, db.incomingRecords]);

  const maxMonthlyVal = Math.max(
    10,
    ...monthlyChartData.map((m) => Math.max(m.distributed, m.incoming))
  );

  const maxTypeStockVal = Math.max(
    10,
    ...aidTypesWithStats.map((a) => Math.max(a.totalIncoming, a.totalDistributed, a.remainingStock))
  );

  const totalDistForShare = Math.max(
    1,
    aidTypesWithStats.reduce((s, a) => s + a.totalDistributed, 0)
  );

  const kpiCards = [
    {
      label: 'إجمالي المستفيدين',
      value: kpis.totalBeneficiaries,
      unit: 'مستفيد',
      icon: Users,
      accent: 'text-teal-700 dark:text-teal-400',
      bgIcon: 'bg-teal-50 dark:bg-teal-950/60',
      target: 'beneficiaries' as const,
    },
    {
      label: 'إجمالي المساعدات الموزعة',
      value: kpis.totalDistributed,
      unit: 'طرد / وحدة',
      icon: HandHeart,
      accent: 'text-sky-700 dark:text-sky-400',
      bgIcon: 'bg-sky-50 dark:bg-sky-950/60',
      target: 'distribute' as const,
    },
    {
      label: 'إجمالي المساعدات الواردة',
      value: kpis.totalIncoming,
      unit: 'طرد / وحدة',
      icon: PackageCheck,
      accent: 'text-emerald-700 dark:text-emerald-400',
      bgIcon: 'bg-emerald-50 dark:bg-emerald-950/60',
      target: 'incoming' as const,
    },
    {
      label: 'الرصيد المتبقي في المخزون',
      value: kpis.remainingStock,
      unit: 'متاح الآن',
      icon: Archive,
      accent: 'text-slate-700 dark:text-slate-300',
      bgIcon: 'bg-slate-100 dark:bg-slate-800',
      target: 'aid_types' as const,
    },
    {
      label: 'عمليات التوزيع اليوم',
      value: kpis.distributionsToday,
      unit: 'عملية اليوم',
      icon: CalendarCheck,
      accent: 'text-teal-700 dark:text-teal-400',
      bgIcon: 'bg-teal-50 dark:bg-teal-950/60',
      target: 'distribute' as const,
    },
    {
      label: 'المستفيدون هذا الشهر',
      value: kpis.beneficiariesThisMonth,
      unit: 'حالة مسجلة',
      icon: UserCheck,
      accent: 'text-indigo-700 dark:text-indigo-400',
      bgIcon: 'bg-indigo-50 dark:bg-indigo-950/60',
      target: 'beneficiaries' as const,
    },
    {
      label: 'الجهات المانحة',
      value: kpis.totalDonors,
      unit: 'جهة داعمة',
      icon: Building2,
      accent: 'text-amber-700 dark:text-amber-400',
      bgIcon: 'bg-amber-50 dark:bg-amber-950/60',
      target: 'donors' as const,
    },
    {
      label: 'تنبيهات المخزون المنخفض',
      value: kpis.lowStockCount,
      unit: kpis.lowStockCount > 0 ? 'أصناف دون الحد' : 'المخزون آمن',
      icon: AlertTriangle,
      accent: kpis.lowStockCount > 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600',
      bgIcon:
        kpis.lowStockCount > 0
          ? 'bg-red-50 dark:bg-red-950/60'
          : 'bg-emerald-50 dark:bg-emerald-950/60',
      target: 'incoming' as const,
      isAlert: kpis.lowStockCount > 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            ملخص الأداء الإغاثي والمخزون
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            تحديث فوري مرتبط بسجلات المستفيدين والوارد والتوزيع
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasAccess('beneficiaries') && (
            <button
              type="button"
              onClick={() => setActiveSection('beneficiaries')}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>تسجيل مستفيد</span>
            </button>
          )}
          {hasAccess('incoming') && (
            <button
              type="button"
              onClick={() => setActiveSection('incoming')}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>تسجيل وارد</span>
            </button>
          )}
        </div>
      </div>

      {/* 8 Interactive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          const clickable = hasAccess(card.target);
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => clickable && setActiveSection(card.target)}
              className={`text-right bg-white dark:bg-slate-900 rounded-2xl p-4 border transition-colors ${
                card.isAlert
                  ? 'border-red-300 dark:border-red-900 bg-red-50/40 dark:bg-red-950/20'
                  : 'border-slate-200 dark:border-slate-800'
              } ${
                clickable
                  ? 'hover:border-teal-500 dark:hover:border-teal-600 cursor-pointer'
                  : 'cursor-default'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.bgIcon}`}>
                  <Icon className={`w-4 h-4 ${card.accent}`} />
                </div>
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span
                    className={`text-2xl font-bold tabular-nums ${
                      card.isAlert
                        ? 'text-red-700 dark:text-red-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {card.value.toLocaleString('en-US')}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{card.unit}</span>
                </div>
                {clickable && <ArrowUpLeft className="w-4 h-4 text-slate-400 shrink-0" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Charts Row 1: Distribution by Aid Type & Monthly Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Distribution by Aid Type */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                توزيع المساعدات حسب النوع
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                إجمالي الكميات المصروفة ونسبتها من إجمالي التوزيع
              </p>
            </div>
            <span className="text-xs font-semibold tabular-nums text-teal-700 dark:text-teal-400">
              {kpis.totalDistributed} وحدة
            </span>
          </div>

          <div className="space-y-4">
            {aidTypesWithStats.map((aid, idx) => {
              const pct = Math.round((aid.totalDistributed / totalDistForShare) * 100);
              const color = CHART_COLORS[idx % CHART_COLORS.length];
              return (
                <div key={aid.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {aid.name}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      <strong className="text-slate-900 dark:text-white">
                        {aid.totalDistributed}
                      </strong>{' '}
                      {aid.unit} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Monthly Distribution & Incoming Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                حركة الوارد والتوزيع حسب الشهر
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                مقارنة آخر 6 أشهر للكميات الواردة والمصروفة
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" />
                الوارد
              </span>
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-xs bg-teal-700 inline-block" />
                المصروف
              </span>
            </div>
          </div>

          <div className="relative h-52 flex items-end justify-between gap-2 sm:gap-4 pt-6 border-b border-slate-200 dark:border-slate-800 pb-2">
            {monthlyChartData.map((m, idx) => {
              const incH = Math.round((m.incoming / maxMonthlyVal) * 100);
              const distH = Math.round((m.distributed / maxMonthlyVal) * 100);
              const isHovered = hoveredMonthIndex === idx;
              return (
                <div
                  key={m.key}
                  onMouseEnter={() => setHoveredMonthIndex(idx)}
                  onMouseLeave={() => setHoveredMonthIndex(null)}
                  className="flex-1 flex flex-col items-center h-full justify-end relative group"
                >
                  {isHovered && (
                    <div className="absolute -top-2 z-10 bg-slate-900 dark:bg-slate-800 text-white text-[11px] rounded-lg px-2.5 py-1.5 shadow-lg whitespace-nowrap pointer-events-none tabular-nums">
                      <div>وارد: {m.incoming}</div>
                      <div>مصروف: {m.distributed} ({m.opsCount} عملية)</div>
                    </div>
                  )}
                  <div className="w-full flex items-end justify-center gap-1.5 h-full">
                    <div
                      className="w-3.5 sm:w-5 rounded-t-md bg-emerald-500/85 hover:bg-emerald-600 transition-all"
                      style={{ height: `${Math.max(4, incH)}%` }}
                      title={`الوارد: ${m.incoming}`}
                    />
                    <div
                      className="w-3.5 sm:w-5 rounded-t-md bg-teal-700 hover:bg-teal-800 transition-all"
                      style={{ height: `${Math.max(4, distH)}%` }}
                      title={`المصروف: ${m.distributed}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-2 sm:gap-4 pt-2">
            {monthlyChartData.map((m) => (
              <div
                key={m.key}
                className="flex-1 text-center text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                {m.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chart Row 2: Incoming vs Distributed vs Remaining by Aid Type */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              حركة الوارد والمصروف والمتبقي لكل نوع طرد
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              الرصيد المتبقي = إجمالي الوارد − إجمالي المصروف
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" />
              الوارد
            </span>
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-xs bg-sky-600 inline-block" />
              المصروف
            </span>
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-xs bg-teal-700 inline-block" />
              المتبقي
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {aidTypesWithStats.map((aid) => {
            const incPct = Math.round((aid.totalIncoming / maxTypeStockVal) * 100);
            const distPct = Math.round((aid.totalDistributed / maxTypeStockVal) * 100);
            const remPct = Math.round((Math.max(0, aid.remainingStock) / maxTypeStockVal) * 100);

            return (
              <div
                key={aid.id}
                className={`p-4 rounded-xl border ${
                  aid.isLowStock
                    ? 'border-red-300 dark:border-red-900 bg-red-50/30 dark:bg-red-950/15'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {aid.name}
                  </span>
                  {aid.isLowStock ? (
                    <span className="text-xs font-bold text-red-600 dark:text-red-400 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      مخزون منخفض
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      متوفر
                    </span>
                  )}
                </div>

                <div className="space-y-2 text-xs tabular-nums">
                  <div className="flex items-center gap-2">
                    <span className="w-14 text-slate-500 dark:text-slate-400">الوارد</span>
                    <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full"
                        style={{ width: `${incPct}%` }}
                      />
                    </div>
                    <span className="w-10 text-left font-semibold text-slate-800 dark:text-slate-200">
                      {aid.totalIncoming}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-14 text-slate-500 dark:text-slate-400">المصروف</span>
                    <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-sky-600 rounded-full"
                        style={{ width: `${distPct}%` }}
                      />
                    </div>
                    <span className="w-10 text-left font-semibold text-slate-800 dark:text-slate-200">
                      {aid.totalDistributed}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-14 text-slate-500 dark:text-slate-400">المتبقي</span>
                    <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          aid.isLowStock ? 'bg-red-600' : 'bg-teal-700'
                        }`}
                        style={{ width: `${remPct}%` }}
                      />
                    </div>
                    <span
                      className={`w-10 text-left font-bold ${
                        aid.isLowStock
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-teal-700 dark:text-teal-400'
                      }`}
                    >
                      {aid.remainingStock}
                    </span>
                  </div>
                </div>
                <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 text-[11px] text-slate-500 dark:text-slate-400 flex justify-between tabular-nums">
                  <span>الحد الأدنى المحدد: {aid.minThreshold}</span>
                  <span>الوحدة: {aid.unit}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Grid: Recent Distributions Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              أحدث عمليات التوزيع المسجلة
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              آخر 6 عمليات صرف مع إمكانية عرض وطباعة الإيصال مباشرة
            </p>
          </div>
          {hasAccess('search') && (
            <button
              type="button"
              onClick={() => setActiveSection('search')}
              className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
            >
              عرض السجل الكامل
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 font-semibold">رقم العملية</th>
                <th className="py-3 px-4 font-semibold">المستفيد</th>
                <th className="py-3 px-4 font-semibold">نوع المساعدة</th>
                <th className="py-3 px-4 font-semibold">الكمية</th>
                <th className="py-3 px-4 font-semibold">التاريخ</th>
                <th className="py-3 px-4 font-semibold">الموظف</th>
                <th className="py-3 px-4 font-semibold text-center">الإيصال</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {db.distributionRecords.slice(0, 6).map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-4 font-mono-nums text-xs font-semibold text-teal-800 dark:text-teal-400">
                    {row.operationNumber}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                    {row.beneficiaryName}
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                    {row.aidTypeName}
                  </td>
                  <td className="py-3 px-4 font-mono-nums font-semibold text-slate-900 dark:text-white">
                    {row.quantity}
                  </td>
                  <td className="py-3 px-4 font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                    {formatDateArabic(row.distributionDate)}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                    {row.employeeName}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => setSelectedReceipt(row)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-teal-600 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>إيصال</span>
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
