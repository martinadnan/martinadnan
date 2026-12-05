import React, { useState } from 'react';
import {
  HeartHandshake,
  Lock,
  User as UserIcon,
  ShieldCheck,
  Database,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getRoleLabel } from '../utils/storage';

export const LoginView: React.FC = () => {
  const { db, login } = useApp();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(username, password);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  const quickLogin = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setError('');
    const res = login(u, p);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col lg:flex-row">
      {/* Right Panel (RTL First): Branding & Clinical Overview */}
      <div className="lg:w-5/12 bg-teal-800 dark:bg-teal-950 text-white p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
              <HeartHandshake className="w-6 h-6 text-teal-100" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">HumanAid Hospital</h1>
              <p className="text-xs text-teal-100/80">نظام إدارة وتوزيع المساعدات الإنسانية</p>
            </div>
          </div>

          <div className="mt-10 lg:mt-16 max-w-md">
            <h2 className="text-2xl lg:text-3xl font-bold leading-snug text-white">
              إدارة دقيقة للمساعدات الإنسانية داخل المستشفى
            </h2>
            <p className="mt-4 text-sm lg:text-base text-teal-50/85 leading-relaxed">
              منصة طبية إنسانية متكاملة لتسجيل المستفيدين والأمهات بعد الولادة، متابعة المخزون
              والطرود والجهات المانحة، وتوثيق عمليات الصرف بإيصالات رسمية قابلة للطباعة.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-start gap-2.5">
            <Database className="w-5 h-5 text-teal-200 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">تخزين محلي بدون إنترنت</p>
              <p className="text-xs text-teal-100/75 mt-0.5">
                تُحفظ كافة السجلات والعمليات محلياً بأمان واستمرارية تامة.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-teal-200 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">صلاحيات وسجل تدقيق</p>
              <p className="text-xs text-teal-100/75 mt-0.5">
                تتبع كامل لكل عملية صرف أو استلام باسم الموظف والتوقيت.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Left Panel (RTL Second): Login Form & Role Quick-Access */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="mb-6">
              <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
                {db.settings.hospitalName}
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                تسجيل دخول الموظفين
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                أدخل بيانات الحساب أو اختر أحد الأدوار التجريبية للدخول المباشر.
              </p>
            </div>

            {error && (
              <div className="mb-5 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-center gap-2.5 text-sm text-red-700 dark:text-red-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  اسم المستخدم
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="w-full pr-10 pl-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white dark:focus:bg-slate-900 transition-colors"
                    placeholder="مثال: admin"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  كلمة المرور
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pr-10 pl-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white dark:focus:bg-slate-900 transition-colors"
                    placeholder="••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>دخول إلى النظام</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Role Login Section */}
            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                دخول سريع حسب الصلاحية (كلمة المرور الافتراضية: 123)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {db.users
                  .filter((u) => u.active)
                  .slice(0, 4)
                  .map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => quickLogin(user.username, user.password)}
                      className="text-right p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-teal-500 hover:bg-teal-50/50 dark:hover:bg-teal-950/30 transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {getRoleLabel(user.role)}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {user.fullName} · <span className="font-mono-nums">{user.username}</span>
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
