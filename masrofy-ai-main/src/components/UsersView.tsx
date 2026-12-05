import React, { useState } from 'react';
import { UserCog, Plus, Shield, X, CheckCircle2, Ban } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { User, UserRole } from '../types';
import { getRoleLabel } from '../utils/storage';

const ROLES: { value: UserRole; label: string; desc: string }[] = [
  { value: 'admin', label: 'مدير النظام', desc: 'جميع الصلاحيات وإدارة المستخدمين والنسخ الاحتياطي' },
  { value: 'data_entry', label: 'موظف إدخال البيانات', desc: 'تسجيل المستفيدين وتوزيع المساعدات وطباعة الإيصال' },
  { value: 'inventory_manager', label: 'مسؤول المخزون', desc: 'إدارة الوارد والمخزون وأنواع المساعدات والمانحين' },
  { value: 'reports_officer', label: 'مسؤول التقارير', desc: 'عرض وطباعة جميع التقارير والبحث والاستعلام' },
];

export const UsersView: React.FC = () => {
  const { db, currentUser, addUser, updateUser } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    username: '',
    password: '',
    fullName: '',
    role: 'data_entry' as UserRole,
    department: '',
  });

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = addUser({
      ...form,
      active: true,
    });
    if (!res.ok && res.error) {
      setError(res.error);
      return;
    }
    setModalOpen(false);
    setForm({
      username: '',
      password: '',
      fullName: '',
      role: 'data_entry',
      department: '',
    });
  };

  const toggleActive = (user: User) => {
    if (user.id === currentUser?.id) return;
    updateUser(user.id, { active: !user.active });
  };

  const changeRole = (user: User, newRole: UserRole) => {
    updateUser(user.id, { role: newRole });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            إدارة المستخدمين والصلاحيات
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            تحديد أدوار الموظفين وصلاحيات الوصول داخل النظام
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مستخدم جديد</span>
        </button>
      </div>

      {/* Role Reference Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {ROLES.map((r) => (
          <div
            key={r.value}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-teal-700 dark:text-teal-400">
              <Shield className="w-4 h-4" />
              <span>{r.label}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              {r.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 font-semibold">الاسم الكامل</th>
                <th className="py-3 px-4 font-semibold">اسم المستخدم</th>
                <th className="py-3 px-4 font-semibold">القسم</th>
                <th className="py-3 px-4 font-semibold">الصلاحية (الدور)</th>
                <th className="py-3 px-4 font-semibold">الحالة</th>
                <th className="py-3 px-4 font-semibold text-center">التحكم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {db.users.map((u) => {
                const isSelf = u.id === currentUser?.id;
                return (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {u.fullName} {isSelf && <span className="text-xs text-teal-600">(أنت)</span>}
                    </td>
                    <td className="py-3 px-4 font-mono-nums text-xs text-slate-600 dark:text-slate-300">
                      {u.username}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                      {u.department}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={u.role}
                        disabled={isSelf}
                        onChange={(e) => changeRole(u, e.target.value as UserRole)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium disabled:opacity-60"
                      >
                        {ROLES.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      {u.active ? (
                        <span className="text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          نشط
                        </span>
                      ) : (
                        <span className="text-red-600 dark:text-red-400 flex items-center gap-1">
                          <Ban className="w-3.5 h-3.5" />
                          معطل
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => toggleActive(u)}
                        className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                      >
                        {u.active ? 'تعطيل' : 'تفعيل'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <UserCog className="w-5 h-5 text-teal-700" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  إضافة حساب موظف جديد
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold mb-1">الاسم الكامل *</label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">اسم المستخدم *</label>
                  <input
                    type="text"
                    required
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">كلمة المرور *</label>
                  <input
                    type="password"
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">الصلاحية *</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {getRoleLabel(r.value)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">القسم *</label>
                <input
                  type="text"
                  required
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  placeholder="قسم الأمومة / المستودع / التقارير"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
                >
                  حفظ المستخدم
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
