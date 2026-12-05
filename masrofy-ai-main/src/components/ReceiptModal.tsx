import React from 'react';
import { Printer, X, HeartHandshake } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateArabic, formatDateTimeArabic } from '../utils/storage';

export const ReceiptModal: React.FC = () => {
  const { db, selectedReceipt, setSelectedReceipt } = useApp();

  if (!selectedReceipt) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-2xl w-full shadow-2xl print-container">
        {/* Action Bar (Hidden when printing) */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 no-print">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            معاينة إيصال تسليم مساعدة إنسانية
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة الإيصال</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedReceipt(null)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div className="p-6 sm:p-8 bg-white text-slate-900 rounded-b-2xl">
          {/* Official Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-2 border-teal-700">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
                <HeartHandshake className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{db.settings.hospitalName}</h2>
                <p className="text-xs font-medium text-teal-800">
                  {db.settings.systemName} · {db.settings.departmentName}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {db.settings.address} · هاتف: {db.settings.phone}
                </p>
              </div>
            </div>
            <div className="text-right sm:text-left bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
              <div className="text-[11px] text-slate-500">رقم العملية الفريد</div>
              <div className="text-base font-bold font-mono-nums text-teal-800">
                {selectedReceipt.operationNumber}
              </div>
            </div>
          </div>

          <div className="text-center my-5">
            <h3 className="text-xl font-bold text-slate-900">إيصال تسليم مساعدة إنسانية</h3>
            <p className="text-xs text-slate-500 mt-1">
              سند صرف عيني رسمي معتمد من وحدة الخدمة الاجتماعية بالمستشفى
            </p>
          </div>

          {/* Receipt Data Grid */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="bg-slate-50 px-4 py-2.5 font-semibold text-slate-600 w-1/3">
                    اسم المستفيد
                  </td>
                  <td className="px-4 py-2.5 font-bold text-slate-900">
                    {selectedReceipt.beneficiaryName}
                  </td>
                </tr>
                <tr>
                  <td className="bg-slate-50 px-4 py-2.5 font-semibold text-slate-600">
                    رقم المستفيد / رقم الهوية
                  </td>
                  <td className="px-4 py-2.5 font-mono-nums text-slate-900">
                    {selectedReceipt.beneficiaryNumber} · {selectedReceipt.beneficiaryNationalId}
                  </td>
                </tr>
                <tr>
                  <td className="bg-slate-50 px-4 py-2.5 font-semibold text-slate-600">
                    نوع المساعدة المستلمة
                  </td>
                  <td className="px-4 py-2.5 font-bold text-teal-800">
                    {selectedReceipt.aidTypeName}
                  </td>
                </tr>
                <tr>
                  <td className="bg-slate-50 px-4 py-2.5 font-semibold text-slate-600">
                    الكمية المصروفة
                  </td>
                  <td className="px-4 py-2.5 font-bold font-mono-nums text-slate-900">
                    {selectedReceipt.quantity} وحدة / طرد
                  </td>
                </tr>
                <tr>
                  <td className="bg-slate-50 px-4 py-2.5 font-semibold text-slate-600">
                    تاريخ التسليم
                  </td>
                  <td className="px-4 py-2.5 font-mono-nums text-slate-900">
                    {formatDateArabic(selectedReceipt.distributionDate)} (
                    {formatDateTimeArabic(selectedReceipt.createdAt)})
                  </td>
                </tr>
                <tr>
                  <td className="bg-slate-50 px-4 py-2.5 font-semibold text-slate-600">
                    الموظف المسؤول
                  </td>
                  <td className="px-4 py-2.5 text-slate-900">{selectedReceipt.employeeName}</td>
                </tr>
                <tr>
                  <td className="bg-slate-50 px-4 py-2.5 font-semibold text-slate-600">
                    الملاحظات
                  </td>
                  <td className="px-4 py-2.5 text-slate-700">
                    {selectedReceipt.notes || 'لا توجد ملاحظات إضافية'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Declaration & Signatures */}
          <p className="text-xs text-slate-600 mt-5 leading-relaxed">
            أقرّ أنا المستفيد المذكور أعلاه باستلام المساعدة الموضحة بياناتها في هذا الإيصال كاملةً
            وبحالة جيدة من وحدة المساعدات الإنسانية بالمستشفى.
          </p>

          <div className="grid grid-cols-3 gap-4 mt-8 pt-4">
            <div className="border border-dashed border-slate-300 rounded-xl p-4 text-center">
              <div className="text-xs font-semibold text-slate-700">توقيع المستفيد / المستلم</div>
              <div className="h-14" />
              <div className="text-[11px] text-slate-400 border-t border-slate-200 pt-1">
                الاسم والتوقيع
              </div>
            </div>
            <div className="border border-dashed border-slate-300 rounded-xl p-4 text-center">
              <div className="text-xs font-semibold text-slate-700">توقيع الموظف الموزع</div>
              <div className="h-14 flex items-center justify-center text-xs text-slate-500">
                {selectedReceipt.employeeName}
              </div>
              <div className="text-[11px] text-slate-400 border-t border-slate-200 pt-1">
                الاسم والتوقيع
              </div>
            </div>
            <div className="border border-dashed border-slate-300 rounded-xl p-4 text-center">
              <div className="text-xs font-semibold text-slate-700">ختم الوحدة / المستشفى</div>
              <div className="h-14" />
              <div className="text-[11px] text-slate-400 border-t border-slate-200 pt-1">
                الاعتماد الرسمي
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
