export type UserRole = 'admin' | 'data_entry' | 'inventory_manager' | 'reports_officer';

export type NavSection =
  | 'dashboard'
  | 'beneficiaries'
  | 'aid_types'
  | 'donors'
  | 'incoming'
  | 'distribute'
  | 'search'
  | 'reports'
  | 'audit_log'
  | 'users'
  | 'backup';

export interface User {
  id: string;
  username: string;
  password: string;
  fullName: string;
  role: UserRole;
  department: string;
  active: boolean;
  createdAt: string;
}

export interface Beneficiary {
  id: string;
  beneficiaryNumber: string; // رقم المستفيد
  fullName: string; // الاسم الرباعي
  nationalId: string; // رقم الهوية
  phone: string; // رقم الهاتف
  birthDate: string; // تاريخ الميلاد
  address: string; // مكان السكن
  maritalStatus: string; // الحالة الاجتماعية
  familyMembersCount: number; // عدد أفراد الأسرة والمعالين
  benefitDate: string; // تاريخ الاستفادة
  eligibilityReason: string; // سبب الاستحقاق
  receivedAidType: string; // نوع المساعدة المستلمة
  notes: string; // الملاحظات
  createdBy: string; // اسم موظف إدخال البيانات
  createdAt: string; // تاريخ ووقت التسجيل
}

export interface AidType {
  id: string;
  name: string;
  description: string;
  unit: string;
  minThreshold: number;
  createdAt: string;
}

export interface AidTypeWithStats extends AidType {
  totalIncoming: number;
  totalDistributed: number;
  remainingStock: number;
  isLowStock: boolean;
}

export interface Donor {
  id: string;
  name: string; // اسم الجهة
  contactPerson: string; // مسؤول التواصل
  phone: string; // رقم الهاتف
  email: string; // البريد الإلكتروني
  donorType: string; // نوع الجهة
  notes: string; // الملاحظات
  createdAt: string;
}

export interface IncomingRecord {
  id: string;
  receiptNumber: string; // رقم سند الاستلام
  donorId: string;
  donorName: string;
  aidTypeId: string;
  aidTypeName: string;
  quantity: number;
  receivedDate: string; // تاريخ الاستلام
  responsibleEmployee: string; // الموظف المسؤول
  notes: string;
  createdBy: string;
  createdAt: string;
}

export interface DistributionRecord {
  id: string;
  operationNumber: string; // رقم عملية فريد
  beneficiaryId: string;
  beneficiaryNumber: string;
  beneficiaryName: string;
  beneficiaryNationalId: string;
  aidTypeId: string;
  aidTypeName: string;
  quantity: number;
  distributionDate: string; // تاريخ التوزيع
  employeeName: string; // الموظف المسؤول عن التسليم
  notes: string;
  createdBy: string; // المستخدم المسجل دخولاً
  createdAt: string;
}

export type AuditActionType =
  | 'LOGIN'
  | 'LOGOUT'
  | 'ADD_BENEFICIARY'
  | 'UPDATE_BENEFICIARY'
  | 'ADD_AID_TYPE'
  | 'UPDATE_AID_TYPE'
  | 'ADD_DONOR'
  | 'UPDATE_DONOR'
  | 'ADD_INCOMING'
  | 'DISTRIBUTE_AID'
  | 'ADD_USER'
  | 'UPDATE_USER'
  | 'EXPORT_BACKUP'
  | 'RESTORE_BACKUP'
  | 'UPDATE_SETTINGS'
  | 'RESET_DEMO';

export interface AuditLogEntry {
  id: string;
  actionType: AuditActionType;
  actionLabel: string;
  targetType: string;
  targetName: string;
  details: string;
  performedBy: string;
  performedByRole: UserRole;
  timestamp: string;
}

export interface HospitalSettings {
  hospitalName: string;
  departmentName: string;
  systemName: string;
  address: string;
  phone: string;
}

export interface AppDatabase {
  version: string;
  settings: HospitalSettings;
  users: User[];
  beneficiaries: Beneficiary[];
  aidTypes: AidType[];
  donors: Donor[];
  incomingRecords: IncomingRecord[];
  distributionRecords: DistributionRecord[];
  auditLogs: AuditLogEntry[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message?: string;
}
