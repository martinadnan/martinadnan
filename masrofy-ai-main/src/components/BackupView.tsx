import React, { useRef, useState } from 'react';
import {
  HardDriveDownload,
  Upload,
  RotateCcw,
  Building,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppDatabase } from '../types';
import { validateBackupObject } from '../utils/storage';
import { getTodayISO } from '../data/seedData';

export const BackupView: React.FC = () => {
  const { db, updateSettings, logExportBackup, restoreDatabase, resetDemoDatabase, addToast } =
    useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingRestore, setPendingRestore] = useState<AppDatabase | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const [settingsForm, setSettingsForm] = useState(db.settings);

  const handleExportBackup = () => {
    const json = JSON.stringify(db, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `humanaid-hospital-backup-${getTodayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    logExportBackup();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!validateBackupObject(parsed)) {
          addToast({
            type: 'error',
            title: 'ملف غير صالح',
            message: 'الملف المختار لا يطابق بنية النسخة الاحتياطية لنظام HumanAid Hospital.',
          });
          return;
        }
        setPendingRestore(parsed);
      } catch {
        addToast({
          type: 'error',
          title: 'تعذر قراءة الملف',
          message: 'يرجى التأكد من أن الملف بصيغة JSON صالحة.',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const confirmRestore = () => {
    if (!pendingRestore) return;
    restoreDatabase(pendingRestore);
    setPendingRestore(null);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(settingsForm);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          النسخ الاحتياطي والاستعادة وإعدادات المستشفى
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          حفظ واستعادة جميع البيانات المحلية بالكامل بدون إنترنت (JSON Snapshot)
        </p>
      </div>

      {/* Backup & Restore Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400 flex items-center justify-center mb-4">
              <HardDriveDownload className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              حفظ نسخة احتياطية كاملة
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              تصدير جميع السجلات الحالية (المستفيدون، المخزون، الوارد، التوزيعات، الجهات المانحة،
              المستخدمون، وسجل العمليات) في ملف JSON محلي آمن.
            </p>
            <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1 tabular-nums">
              <div>المستفيدون: {db.beneficiaries.length} سجل</div>
              <div>عمليات التوزيع: {db.distributionRecords.length} عملية</div>
              <div>سندات الوارد: {db.incomingRecords.length} سند</div>
              <div>سجل التدقيق: {db.auditLogs.length} حركة</div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportBackup}
            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <HardDriveDownload className="w-4 h-4" />
            <span>تنزيل النسخة الاحتياطية الآن</span>
          </button>
        </div>

        {/* Restore */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-400 flex items-center justify-center mb-4">
              <Upload className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              استعادة نسخة احتياطية سابقة
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              اختر ملف النسخة الاحتياطية (.json) لاستعادة جميع بيانات المستشفى فوراً وتحديث قاعدة
              البيانات المحلية.
            </p>

            {pendingRestore && (
              <div className="mt-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 space-y-2 text-xs">
                <div className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>تأكيد استعادة النسخة الاحتياطية</span>
                </div>
                <div className="text-amber-800 dark:text-amber-300 tabular-nums">
                  تحتوي النسخة على: {pendingRestore.beneficiaries.length} مستفيد ·{' '}
                  {pendingRestore.distributionRecords.length} عملية توزيع ·{' '}
                  {pendingRestore.incomingRecords.length} سند وارد.
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={confirmRestore}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer"
                  >
                    تأكيد الاستعادة
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingRestore(null)}
                    className="px-3 py-1.5 rounded-lg border border-amber-300 text-amber-900 dark:text-amber-200 font-semibold cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 space-y-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>اختيار ملف نسخة احتياطية (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="w-full py-2 px-4 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة تعيين البيانات التجريبية الافتراضية</span>
            </button>
          </div>
        </div>
      </div>

      {/* Confirm Demo Reset */}
      {confirmResetOpen && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-red-800 dark:text-red-200">
            <strong>تحذير:</strong> سيتم مسح الإضافات الحالية وإرجاع البيانات التجريبية الأولية. هل
            أنت متأكد؟
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                resetDemoDatabase();
                setConfirmResetOpen(false);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
            >
              نعم، إعادة التعيين
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(false)}
              className="px-3 py-1.5 rounded-lg border border-red-300 text-xs font-semibold text-red-700 dark:text-red-200 cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* Hospital Settings Form */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Building className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              إعدادات ترويسة المستشفى (تظهر في الإيصالات والتقارير)
            </h3>
          </div>
        </div>

        <form onSubmit={handleSaveSettings} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">اسم المستشفى</label>
            <input
              type="text"
              required
              value={settingsForm.hospitalName}
              onChange={(e) => setSettingsForm({ ...settingsForm, hospitalName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">اسم الوحدة / القسم</label>
            <input
              type="text"
              required
              value={settingsForm.departmentName}
              onChange={(e) => setSettingsForm({ ...settingsForm, departmentName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">العنوان الداخلي</label>
            <input
              type="text"
              value={settingsForm.address}
              onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">رقم الهاتف</label>
            <input
              type="text"
              value={settingsForm.phone}
              onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>حفظ الإعدادات</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
