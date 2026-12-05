import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  AppDatabase,
  AidType,
  AidTypeWithStats,
  AuditActionType,
  AuditLogEntry,
  Beneficiary,
  DistributionRecord,
  Donor,
  HospitalSettings,
  IncomingRecord,
  NavSection,
  ToastMessage,
  User,
  UserRole,
} from '../types';
import {
  generateId,
  generateNextCode,
  loadDatabase,
  loadSessionUserId,
  loadThemePreference,
  saveDatabase,
  saveSessionUserId,
  saveThemePreference,
} from '../utils/storage';
import { createSeedDatabase, getTodayISO } from '../data/seedData';

const ROLE_PERMISSIONS: Record<UserRole, NavSection[]> = {
  admin: [
    'dashboard',
    'beneficiaries',
    'aid_types',
    'donors',
    'incoming',
    'distribute',
    'search',
    'reports',
    'audit_log',
    'users',
    'backup',
  ],
  data_entry: ['dashboard', 'beneficiaries', 'distribute', 'search'],
  inventory_manager: ['dashboard', 'aid_types', 'donors', 'incoming', 'search'],
  reports_officer: ['dashboard', 'search', 'reports'],
};

interface AppContextValue {
  db: AppDatabase;
  currentUser: User | null;
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  hasAccess: (section: NavSection) => boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  aidTypesWithStats: AidTypeWithStats[];
  lowStockAidTypes: AidTypeWithStats[];
  selectedReceipt: DistributionRecord | null;
  setSelectedReceipt: (record: DistributionRecord | null) => void;
  preselectedBeneficiaryIdForDistribute: string | null;
  setPreselectedBeneficiaryIdForDistribute: (id: string | null) => void;

  // Auth
  login: (username: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;

  // Beneficiaries
  addBeneficiary: (
    data: Omit<Beneficiary, 'id' | 'beneficiaryNumber' | 'createdBy' | 'createdAt'>
  ) => Beneficiary;
  updateBeneficiary: (id: string, data: Partial<Beneficiary>) => void;
  findBeneficiaryByNationalId: (nationalId: string, excludeId?: string) => Beneficiary | undefined;

  // Aid Types
  addAidType: (data: Omit<AidType, 'id' | 'createdAt'>) => AidType;
  updateAidType: (id: string, data: Partial<AidType>) => void;

  // Donors
  addDonor: (data: Omit<Donor, 'id' | 'createdAt'>) => Donor;
  updateDonor: (id: string, data: Partial<Donor>) => void;

  // Incoming
  addIncoming: (data: {
    donorId: string;
    aidTypeId: string;
    quantity: number;
    receivedDate: string;
    receiptNumber: string;
    responsibleEmployee: string;
    notes: string;
  }) => { ok: boolean; record?: IncomingRecord; error?: string };

  // Distribute
  distributeAid: (data: {
    beneficiaryId: string;
    aidTypeId: string;
    quantity: number;
    distributionDate: string;
    employeeName: string;
    notes: string;
  }) => { ok: boolean; record?: DistributionRecord; error?: string };

  // Users
  addUser: (data: Omit<User, 'id' | 'createdAt'>) => { ok: boolean; error?: string };
  updateUser: (id: string, data: Partial<User>) => void;

  // Settings & Backup
  updateSettings: (settings: HospitalSettings) => void;
  logExportBackup: () => void;
  restoreDatabase: (newDb: AppDatabase) => void;
  resetDemoDatabase: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<AppDatabase>(() => loadDatabase());
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => loadSessionUserId());
  const [activeSection, setActiveSectionState] = useState<NavSection>('dashboard');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadThemePreference());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<DistributionRecord | null>(null);
  const [preselectedBeneficiaryIdForDistribute, setPreselectedBeneficiaryIdForDistribute] =
    useState<string | null>(null);

  useEffect(() => {
    saveDatabase(db);
  }, [db]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  const currentUser = useMemo(() => {
    if (!currentUserId) return null;
    const found = db.users.find((u) => u.id === currentUserId && u.active);
    return found || null;
  }, [db.users, currentUserId]);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const hasAccess = useCallback(
    (section: NavSection): boolean => {
      if (!currentUser) return false;
      return ROLE_PERMISSIONS[currentUser.role].includes(section);
    },
    [currentUser]
  );

  const setActiveSection = useCallback(
    (section: NavSection) => {
      if (!currentUser) return;
      if (ROLE_PERMISSIONS[currentUser.role].includes(section)) {
        setActiveSectionState(section);
      } else {
        addToast({
          type: 'error',
          title: 'صلاحية غير متوفرة',
          message: 'ليس لديك صلاحية للوصول إلى هذا القسم.',
        });
      }
    },
    [currentUser, addToast]
  );

  const createAuditEntry = useCallback(
    (
      actionType: AuditActionType,
      actionLabel: string,
      targetType: string,
      targetName: string,
      details: string,
      actor?: User | null
    ): AuditLogEntry => {
      const user = actor ?? currentUser;
      return {
        id: generateId('log'),
        actionType,
        actionLabel,
        targetType,
        targetName,
        details,
        performedBy: user ? user.fullName : 'النظام',
        performedByRole: user ? user.role : 'admin',
        timestamp: new Date().toISOString(),
      };
    },
    [currentUser]
  );

  // Derived inventory stats: الرصيد المتبقي = إجمالي الوارد - إجمالي المصروف
  const aidTypesWithStats = useMemo<AidTypeWithStats[]>(() => {
    return db.aidTypes.map((aid) => {
      const totalIncoming = db.incomingRecords
        .filter((r) => r.aidTypeId === aid.id)
        .reduce((sum, r) => sum + r.quantity, 0);
      const totalDistributed = db.distributionRecords
        .filter((r) => r.aidTypeId === aid.id)
        .reduce((sum, r) => sum + r.quantity, 0);
      const remainingStock = totalIncoming - totalDistributed;
      const isLowStock = remainingStock <= aid.minThreshold;
      return {
        ...aid,
        totalIncoming,
        totalDistributed,
        remainingStock,
        isLowStock,
      };
    });
  }, [db.aidTypes, db.incomingRecords, db.distributionRecords]);

  const lowStockAidTypes = useMemo(
    () => aidTypesWithStats.filter((a) => a.isLowStock),
    [aidTypesWithStats]
  );

  const login = useCallback(
    (username: string, password: string) => {
      const normalized = username.trim().toLowerCase();
      const user = db.users.find(
        (u) => u.username.toLowerCase() === normalized && u.password === password
      );
      if (!user) {
        return { ok: false, error: 'اسم المستخدم أو كلمة المرور غير صحيحة.' };
      }
      if (!user.active) {
        return { ok: false, error: 'هذا الحساب معطل حاليًا، يرجى مراجعة مدير النظام.' };
      }
      setCurrentUserId(user.id);
      saveSessionUserId(user.id);
      setActiveSectionState('dashboard');

      const log = createAuditEntry(
        'LOGIN',
        'تسجيل دخول',
        'جلسة مستخدم',
        user.fullName,
        `دخول المستخدم (${user.username})`,
        user
      );
      setDb((prev) => ({
        ...prev,
        auditLogs: [log, ...prev.auditLogs],
      }));
      addToast({
        type: 'success',
        title: `مرحباً بك، ${user.fullName}`,
        message: 'تم تسجيل الدخول بنجاح في وضع العمل المحلي.',
      });
      return { ok: true };
    },
    [db.users, createAuditEntry, addToast]
  );

  const logout = useCallback(() => {
    if (currentUser) {
      const log = createAuditEntry(
        'LOGOUT',
        'تسجيل خروج',
        'جلسة مستخدم',
        currentUser.fullName,
        `خروج المستخدم (${currentUser.username})`,
        currentUser
      );
      setDb((prev) => ({
        ...prev,
        auditLogs: [log, ...prev.auditLogs],
      }));
    }
    setCurrentUserId(null);
    saveSessionUserId(null);
    setActiveSectionState('dashboard');
  }, [currentUser, createAuditEntry]);

  const findBeneficiaryByNationalId = useCallback(
    (nationalId: string, excludeId?: string) => {
      const cleaned = nationalId.trim();
      if (!cleaned) return undefined;
      return db.beneficiaries.find(
        (b) => b.nationalId.trim() === cleaned && b.id !== excludeId
      );
    },
    [db.beneficiaries]
  );

  const addBeneficiary = useCallback(
    (data: Omit<Beneficiary, 'id' | 'beneficiaryNumber' | 'createdBy' | 'createdAt'>) => {
      const beneficiaryNumber = generateNextCode(
        'BEN',
        db.beneficiaries.map((b) => b.beneficiaryNumber)
      );
      const record: Beneficiary = {
        ...data,
        id: generateId('ben'),
        beneficiaryNumber,
        createdBy: currentUser?.fullName || 'موظف النظام',
        createdAt: new Date().toISOString(),
      };
      const log = createAuditEntry(
        'ADD_BENEFICIARY',
        'إضافة مستفيد جديد',
        'مستفيد',
        record.fullName,
        `رقم المستفيد ${record.beneficiaryNumber} · رقم الهوية ${record.nationalId}`
      );
      setDb((prev) => ({
        ...prev,
        beneficiaries: [record, ...prev.beneficiaries],
        auditLogs: [log, ...prev.auditLogs],
      }));
      addToast({
        type: 'success',
        title: 'تم تسجيل المستفيد بنجاح',
        message: `${record.fullName} (${record.beneficiaryNumber})`,
      });
      return record;
    },
    [db.beneficiaries, currentUser, createAuditEntry, addToast]
  );

  const updateBeneficiary = useCallback(
    (id: string, data: Partial<Beneficiary>) => {
      const existing = db.beneficiaries.find((b) => b.id === id);
      if (!existing) return;
      const updated = { ...existing, ...data };
      const log = createAuditEntry(
        'UPDATE_BENEFICIARY',
        'تعديل بيانات مستفيد',
        'مستفيد',
        updated.fullName,
        `تحديث ملف المستفيد ${updated.beneficiaryNumber}`
      );
      setDb((prev) => ({
        ...prev,
        beneficiaries: prev.beneficiaries.map((b) => (b.id === id ? updated : b)),
        auditLogs: [log, ...prev.auditLogs],
      }));
      addToast({
        type: 'success',
        title: 'تم تحديث بيانات المستفيد',
        message: updated.fullName,
      });
    },
    [db.beneficiaries, createAuditEntry, addToast]
  );

  const addAidType = useCallback(
    (data: Omit<AidType, 'id' | 'createdAt'>) => {
      const record: AidType = {
        ...data,
        id: generateId('aid'),
        createdAt: new Date().toISOString(),
      };
      const log = createAuditEntry(
        'ADD_AID_TYPE',
        'إضافة نوع مساعدة',
        'نوع طرد',
        record.name,
        `الوحدة: ${record.unit} · الحد الأدنى للمخزون: ${record.minThreshold}`
      );
      setDb((prev) => ({
        ...prev,
        aidTypes: [...prev.aidTypes, record],
        auditLogs: [log, ...prev.auditLogs],
      }));
      addToast({
        type: 'success',
        title: 'تمت إضافة نوع المساعدة',
        message: record.name,
      });
      return record;
    },
    [createAuditEntry, addToast]
  );

  const updateAidType = useCallback(
    (id: string, data: Partial<AidType>) => {
      const existing = db.aidTypes.find((a) => a.id === id);
      if (!existing) return;
      const updated = { ...existing, ...data };
      const log = createAuditEntry(
        'UPDATE_AID_TYPE',
        'تعديل إعدادات نوع مساعدة',
        'نوع طرد',
        updated.name,
        `الحد الأدنى للمخزون: ${updated.minThreshold} · الوحدة: ${updated.unit}`
      );
      setDb((prev) => ({
        ...prev,
        aidTypes: prev.aidTypes.map((a) => (a.id === id ? updated : a)),
        auditLogs: [log, ...prev.auditLogs],
      }));
      addToast({
        type: 'success',
        title: 'تم تحديث نوع المساعدة',
        message: updated.name,
      });
    },
    [db.aidTypes, createAuditEntry, addToast]
  );

  const addDonor = useCallback(
    (data: Omit<Donor, 'id' | 'createdAt'>) => {
      const record: Donor = {
        ...data,
        id: generateId('don'),
        createdAt: new Date().toISOString(),
      };
      const log = createAuditEntry(
        'ADD_DONOR',
        'إضافة جهة مانحة',
        'جهة مانحة',
        record.name,
        `مسؤول التواصل: ${record.contactPerson} · النوع: ${record.donorType}`
      );
      setDb((prev) => ({
        ...prev,
        donors: [record, ...prev.donors],
        auditLogs: [log, ...prev.auditLogs],
      }));
      addToast({
        type: 'success',
        title: 'تمت إضافة الجهة المانحة',
        message: record.name,
      });
      return record;
    },
    [createAuditEntry, addToast]
  );

  const updateDonor = useCallback(
    (id: string, data: Partial<Donor>) => {
      const existing = db.donors.find((d) => d.id === id);
      if (!existing) return;
      const updated = { ...existing, ...data };
      const log = createAuditEntry(
        'UPDATE_DONOR',
        'تعديل بيانات جهة مانحة',
        'جهة مانحة',
        updated.name,
        `تحديث بيانات التواصل والنوع (${updated.donorType})`
      );
      setDb((prev) => ({
        ...prev,
        donors: prev.donors.map((d) => (d.id === id ? updated : d)),
        auditLogs: [log, ...prev.auditLogs],
      }));
      addToast({
        type: 'success',
        title: 'تم تحديث بيانات الجهة المانحة',
        message: updated.name,
      });
    },
    [db.donors, createAuditEntry, addToast]
  );

  const addIncoming = useCallback(
    (data: {
      donorId: string;
      aidTypeId: string;
      quantity: number;
      receivedDate: string;
      receiptNumber: string;
      responsibleEmployee: string;
      notes: string;
    }) => {
      const donor = db.donors.find((d) => d.id === data.donorId);
      const aidType = db.aidTypes.find((a) => a.id === data.aidTypeId);
      if (!donor || !aidType) {
        return { ok: false, error: 'يرجى اختيار الجهة المانحة ونوع الطرد بشكل صحيح.' };
      }
      if (!Number.isFinite(data.quantity) || data.quantity <= 0) {
        return { ok: false, error: 'يجب أن تكون الكمية الواردة أكبر من صفر.' };
      }
      const receiptNumber =
        data.receiptNumber.trim() ||
        generateNextCode(
          'RCV',
          db.incomingRecords.map((i) => i.receiptNumber)
        );

      const record: IncomingRecord = {
        id: generateId('inc'),
        receiptNumber,
        donorId: donor.id,
        donorName: donor.name,
        aidTypeId: aidType.id,
        aidTypeName: aidType.name,
        quantity: Math.floor(data.quantity),
        receivedDate: data.receivedDate || getTodayISO(),
        responsibleEmployee: data.responsibleEmployee || currentUser?.fullName || '',
        notes: data.notes,
        createdBy: currentUser?.fullName || 'النظام',
        createdAt: new Date().toISOString(),
      };

      const log = createAuditEntry(
        'ADD_INCOMING',
        'استلام وارد للمخزون',
        'وارد',
        `${aidType.name} (+${record.quantity})`,
        `سند ${record.receiptNumber} من ${donor.name}`
      );

      setDb((prev) => ({
        ...prev,
        incomingRecords: [record, ...prev.incomingRecords],
        auditLogs: [log, ...prev.auditLogs],
      }));

      addToast({
        type: 'success',
        title: 'تم تسجيل الوارد وتحديث المخزون',
        message: `+${record.quantity} ${aidType.unit} من ${aidType.name}`,
      });
      return { ok: true, record };
    },
    [db.donors, db.aidTypes, db.incomingRecords, currentUser, createAuditEntry, addToast]
  );

  const distributeAid = useCallback(
    (data: {
      beneficiaryId: string;
      aidTypeId: string;
      quantity: number;
      distributionDate: string;
      employeeName: string;
      notes: string;
    }) => {
      const beneficiary = db.beneficiaries.find((b) => b.id === data.beneficiaryId);
      const aidStat = aidTypesWithStats.find((a) => a.id === data.aidTypeId);
      if (!beneficiary) {
        return { ok: false, error: 'يرجى اختيار المستفيد أولاً.' };
      }
      if (!aidStat) {
        return { ok: false, error: 'يرجى اختيار نوع المساعدة.' };
      }
      const qty = Math.floor(data.quantity);
      if (!Number.isFinite(qty) || qty <= 0) {
        return { ok: false, error: 'يجب أن تكون الكمية الموزعة أكبر من صفر.' };
      }
      if (qty > aidStat.remainingStock) {
        return {
          ok: false,
          error: `الكمية المطلوبة (${qty}) تتجاوز الرصيد المتوفر في المخزون (${aidStat.remainingStock} ${aidStat.unit}).`,
        };
      }

      const operationNumber = generateNextCode(
        'DIST',
        db.distributionRecords.map((d) => d.operationNumber)
      );

      const record: DistributionRecord = {
        id: generateId('dist'),
        operationNumber,
        beneficiaryId: beneficiary.id,
        beneficiaryNumber: beneficiary.beneficiaryNumber,
        beneficiaryName: beneficiary.fullName,
        beneficiaryNationalId: beneficiary.nationalId,
        aidTypeId: aidStat.id,
        aidTypeName: aidStat.name,
        quantity: qty,
        distributionDate: data.distributionDate || getTodayISO(),
        employeeName: data.employeeName || currentUser?.fullName || '',
        notes: data.notes,
        createdBy: currentUser?.fullName || 'النظام',
        createdAt: new Date().toISOString(),
      };

      const remainingAfter = aidStat.remainingStock - qty;
      const log = createAuditEntry(
        'DISTRIBUTE_AID',
        'توزيع مساعدة',
        'عملية توزيع',
        record.operationNumber,
        `صرف ${qty} ${aidStat.unit} (${aidStat.name}) للمستفيد ${beneficiary.fullName} · المتبقي: ${remainingAfter}`
      );

      setDb((prev) => ({
        ...prev,
        distributionRecords: [record, ...prev.distributionRecords],
        beneficiaries: prev.beneficiaries.map((b) =>
          b.id === beneficiary.id
            ? {
                ...b,
                receivedAidType: aidStat.name,
                benefitDate: record.distributionDate,
              }
            : b
        ),
        auditLogs: [log, ...prev.auditLogs],
      }));

      if (remainingAfter <= aidStat.minThreshold) {
        addToast({
          type: 'warning',
          title: 'تنبيه انخفاض المخزون',
          message: `تم التسليم بنجاح، ولكن رصيد (${aidStat.name}) انخفض إلى ${remainingAfter} ${aidStat.unit}.`,
        });
      } else {
        addToast({
          type: 'success',
          title: 'تم تأكيد التسليم بنجاح',
          message: `عملية رقم ${record.operationNumber} · جاهز لطباعة الإيصال`,
        });
      }

      return { ok: true, record };
    },
    [
      db.beneficiaries,
      db.distributionRecords,
      aidTypesWithStats,
      currentUser,
      createAuditEntry,
      addToast,
    ]
  );

  const addUser = useCallback(
    (data: Omit<User, 'id' | 'createdAt'>) => {
      const exists = db.users.some(
        (u) => u.username.toLowerCase() === data.username.trim().toLowerCase()
      );
      if (exists) {
        return { ok: false, error: 'اسم المستخدم مستخدم مسبقاً.' };
      }
      const user: User = {
        ...data,
        username: data.username.trim(),
        id: generateId('usr'),
        createdAt: new Date().toISOString(),
      };
      const log = createAuditEntry(
        'ADD_USER',
        'إضافة مستخدم جديد',
        'مستخدم',
        user.fullName,
        `اسم المستخدم: ${user.username} · الصلاحية: ${user.role}`
      );
      setDb((prev) => ({
        ...prev,
        users: [...prev.users, user],
        auditLogs: [log, ...prev.auditLogs],
      }));
      addToast({
        type: 'success',
        title: 'تمت إضافة المستخدم',
        message: user.fullName,
      });
      return { ok: true };
    },
    [db.users, createAuditEntry, addToast]
  );

  const updateUser = useCallback(
    (id: string, data: Partial<User>) => {
      const existing = db.users.find((u) => u.id === id);
      if (!existing) return;
      const updated = { ...existing, ...data };
      const log = createAuditEntry(
        'UPDATE_USER',
        'تحديث صلاحيات أو حالة مستخدم',
        'مستخدم',
        updated.fullName,
        `الدور: ${updated.role} · الحالة: ${updated.active ? 'نشط' : 'معطل'}`
      );
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === id ? updated : u)),
        auditLogs: [log, ...prev.auditLogs],
      }));
      addToast({
        type: 'success',
        title: 'تم تحديث بيانات المستخدم',
        message: updated.fullName,
      });
    },
    [db.users, createAuditEntry, addToast]
  );

  const updateSettings = useCallback(
    (settings: HospitalSettings) => {
      const log = createAuditEntry(
        'UPDATE_SETTINGS',
        'تحديث بيانات المستشفى',
        'إعدادات النظام',
        settings.hospitalName,
        'تم تحديث الاسم والعنوان والهاتف الرسمي'
      );
      setDb((prev) => ({
        ...prev,
        settings,
        auditLogs: [log, ...prev.auditLogs],
      }));
      addToast({
        type: 'success',
        title: 'تم حفظ إعدادات المستشفى',
      });
    },
    [createAuditEntry, addToast]
  );

  const logExportBackup = useCallback(() => {
    const log = createAuditEntry(
      'EXPORT_BACKUP',
      'تصدير نسخة احتياطية',
      'قاعدة البيانات المحلية',
      `نسخة بتاريخ ${getTodayISO()}`,
      `شملت ${db.beneficiaries.length} مستفيد و ${db.distributionRecords.length} عملية توزيع`
    );
    setDb((prev) => ({
      ...prev,
      auditLogs: [log, ...prev.auditLogs],
    }));
    addToast({
      type: 'success',
      title: 'تم تصدير النسخة الاحتياطية',
      message: 'حُفظ ملف JSON الكامل على جهازك.',
    });
  }, [db.beneficiaries.length, db.distributionRecords.length, createAuditEntry, addToast]);

  const restoreDatabase = useCallback(
    (newDb: AppDatabase) => {
      const log = createAuditEntry(
        'RESTORE_BACKUP',
        'استعادة نسخة احتياطية',
        'قاعدة البيانات المحلية',
        'استعادة شاملة',
        `تم استرجاع ${newDb.beneficiaries.length} مستفيد و ${newDb.distributionRecords.length} عملية توزيع`
      );
      setDb({
        ...newDb,
        auditLogs: [log, ...(newDb.auditLogs || [])],
      });
      addToast({
        type: 'success',
        title: 'تمت استعادة النسخة الاحتياطية بنجاح',
        message: 'تم تحديث كافة السجلات والمخزون.',
      });
    },
    [createAuditEntry, addToast]
  );

  const resetDemoDatabase = useCallback(() => {
    const fresh = createSeedDatabase();
    const log = createAuditEntry(
      'RESET_DEMO',
      'إعادة تعيين البيانات التجريبية',
      'قاعدة البيانات المحلية',
      'الوضع الافتراضي',
      'تمت استعادة البيانات التجريبية الأولية للنظام'
    );
    setDb({
      ...fresh,
      auditLogs: [log, ...fresh.auditLogs],
    });
    addToast({
      type: 'info',
      title: 'تمت استعادة البيانات التجريبية',
    });
  }, [createAuditEntry, addToast]);

  const value: AppContextValue = {
    db,
    currentUser,
    activeSection,
    setActiveSection,
    hasAccess,
    theme,
    toggleTheme,
    toasts,
    addToast,
    removeToast,
    aidTypesWithStats,
    lowStockAidTypes,
    selectedReceipt,
    setSelectedReceipt,
    preselectedBeneficiaryIdForDistribute,
    setPreselectedBeneficiaryIdForDistribute,
    login,
    logout,
    addBeneficiary,
    updateBeneficiary,
    findBeneficiaryByNationalId,
    addAidType,
    updateAidType,
    addDonor,
    updateDonor,
    addIncoming,
    distributeAid,
    addUser,
    updateUser,
    updateSettings,
    logExportBackup,
    restoreDatabase,
    resetDemoDatabase,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
