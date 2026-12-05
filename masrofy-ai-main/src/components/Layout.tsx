import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Package,
  Building2,
  PackagePlus,
  HandHeart,
  Search,
  FileBarChart2,
  ClipboardList,
  UserCog,
  HardDriveDownload,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  HeartHandshake,
  AlertTriangle,
  CheckCircle2,
  Info,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NavSection } from '../types';
import { getRoleLabel } from '../utils/storage';

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
}

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    db,
    currentUser,
    activeSection,
    setActiveSection,
    hasAccess,
    theme,
    toggleTheme,
    logout,
    lowStockAidTypes,
    toasts,
    removeToast,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const allNavItems: NavItem[] = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
    { id: 'beneficiaries', label: 'المستفيدون', icon: Users },
    { id: 'distribute', label: 'توزيع المساعدات', icon: HandHeart },
    {
      id: 'incoming',
      label: 'الوارد والمخزون',
      icon: PackagePlus,
      badge: lowStockAidTypes.length > 0 ? lowStockAidTypes.length : undefined,
    },
    { id: 'aid_types', label: 'أنواع المساعدات', icon: Package },
    { id: 'donors', label: 'الجهات المانحة', icon: Building2 },
    { id: 'search', label: 'البحث والاستعلام', icon: Search },
    { id: 'reports', label: 'التقارير', icon: FileBarChart2 },
    { id: 'audit_log', label: 'سجل العمليات', icon: ClipboardList },
    { id: 'users', label: 'المستخدمون والصلاحيات', icon: UserCog },
    { id: 'backup', label: 'النسخ الاحتياطي', icon: HardDriveDownload },
  ];
  const navItems = allNavItems.filter((item) => hasAccess(item.id));

  const currentNavLabel =
    navItems.find((n) => n.id === activeSection)?.label || 'لوحة التحكم';

  const handleSelectNav = (id: NavSection) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
              HumanAid Hospital
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              إدارة المساعدات الإنسانية
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="إغلاق القائمة"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    active ? 'text-teal-700 dark:text-teal-400' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className="text-xs font-bold tabular-nums text-red-600 dark:text-red-400">
                  {item.badge} تنبيه
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Current User & Offline Persistence Info */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
          <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
            {currentUser?.fullName}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            {currentUser ? getRoleLabel(currentUser.role) : ''} · تخزين محلي آمن
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract (Clean single row) */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="فتح القائمة"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                {currentNavLabel}
              </h1>
              <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 truncate">
                {db.settings.hospitalName} · {db.settings.departmentName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={theme === 'light' ? 'الوضع الليلي' : 'الوضع النهاري'}
              aria-label="تبديل المظهر"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {hasAccess('distribute') && activeSection !== 'distribute' && (
              <button
                type="button"
                onClick={() => handleSelectNav('distribute')}
                className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <HandHeart className="w-4 h-4" />
                <span>توزيع مساعدة</span>
              </button>
            )}
          </div>
        </header>

        {/* Low Stock Global Alert Strip (only if there are low-stock items and user has inventory/dashboard access) */}
        {lowStockAidTypes.length > 0 && activeSection === 'dashboard' && (
          <div className="mx-4 sm:mx-6 mt-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-2.5 text-red-800 dark:text-red-200">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
              <div className="text-sm">
                <span className="font-bold">تنبيه مخزون منخفض: </span>
                <span>
                  {lowStockAidTypes
                    .map((a) => `${a.name} (المتبقي ${a.remainingStock} ${a.unit})`)
                    .join(' · ')}
                </span>
              </div>
            </div>
            {hasAccess('incoming') && (
              <button
                type="button"
                onClick={() => setActiveSection('incoming')}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                تسجيل وارد جديد
              </button>
            )}
          </div>
        )}

        {/* Active View Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 left-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 no-print">
          {toasts.map((t) => {
            const styles =
              t.type === 'success'
                ? 'bg-white dark:bg-slate-900 border-teal-500 text-slate-900 dark:text-white'
                : t.type === 'warning'
                ? 'bg-amber-50 dark:bg-amber-950 border-amber-400 text-amber-950 dark:text-amber-100'
                : t.type === 'error'
                ? 'bg-red-50 dark:bg-red-950 border-red-400 text-red-950 dark:text-red-100'
                : 'bg-white dark:bg-slate-900 border-slate-300 text-slate-900 dark:text-white';
            const Icon =
              t.type === 'success'
                ? CheckCircle2
                : t.type === 'warning'
                ? AlertTriangle
                : t.type === 'error'
                ? XCircle
                : Info;
            const iconColor =
              t.type === 'success'
                ? 'text-teal-600'
                : t.type === 'warning'
                ? 'text-amber-600'
                : t.type === 'error'
                ? 'text-red-600'
                : 'text-slate-600';

            return (
              <div
                key={t.id}
                className={`p-3.5 rounded-xl border shadow-lg flex items-start justify-between gap-3 ${styles}`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
                  <div className="min-w-0">
                    <div className="text-sm font-bold">{t.title}</div>
                    {t.message && <div className="text-xs opacity-85 mt-0.5">{t.message}</div>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeToast(t.id)}
                  className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
                  aria-label="إغلاق التنبيه"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
