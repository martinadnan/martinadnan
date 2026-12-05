import React, { useMemo, useState } from 'react';
import { ClipboardList, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateTimeArabic, getRoleLabel } from '../utils/storage';

export const AuditLogView: React.FC = () => {
  const { db } = useApp();
  const [query, setQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.auditLogs.filter((log) => {
      if (actionFilter !== 'all' && log.actionType !== actionFilter) return false;
      if (!q) return true;
      return (
        log.actionLabel.toLowerCase().includes(q) ||
        log.targetName.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        log.performedBy.toLowerCase().includes(q)
      );
    });
  }, [db.auditLogs, query, actionFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          سجل العمليات والتدقيق (Audit Log)
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
          توثيق تلقائي لكافة الحركات الإدارية والمخزنية · إجمالي السجلات: {db.auditLogs.length}
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="بحث باسم الموظف، نوع العملية، المستفيد، أو التفاصيل..."
            className="w-full pr-10 pl-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
        >
          <option value="all">جميع أنواع العمليات</option>
          <option value="DISTRIBUTE_AID">توزيع مساعدة</option>
          <option value="ADD_INCOMING">استلام وارد</option>
          <option value="ADD_BENEFICIARY">إضافة مستفيد</option>
          <option value="UPDATE_BENEFICIARY">تعديل مستفيد</option>
          <option value="ADD_AID_TYPE">إضافة نوع مساعدة</option>
          <option value="UPDATE_AID_TYPE">تعديل نوع مساعدة</option>
          <option value="ADD_DONOR">إضافة جهة مانحة</option>
          <option value="LOGIN">تسجيل دخول</option>
          <option value="EXPORT_BACKUP">تصدير نسخة احتياطية</option>
          <option value="RESTORE_BACKUP">استعادة نسخة احتياطية</option>
        </select>
      </div>

      {/* Audit Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="p-10 text-center">
            <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-500">لا توجد سجلات مطابقة للفلتر المحدد.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">التاريخ والوقت</th>
                  <th className="py-3 px-4 font-semibold">العملية</th>
                  <th className="py-3 px-4 font-semibold">الهدف</th>
                  <th className="py-3 px-4 font-semibold">التفاصيل</th>
                  <th className="py-3 px-4 font-semibold">المستخدم المنفذ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDateTimeArabic(log.timestamp)}
                    </td>
                    <td className="py-3 px-4 font-semibold text-teal-700 dark:text-teal-400 text-xs whitespace-nowrap">
                      {log.actionLabel}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-white text-xs">
                      {log.targetName}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                      {log.details}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {log.performedBy}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {getRoleLabel(log.performedByRole)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
