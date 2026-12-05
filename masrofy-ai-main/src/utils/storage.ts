import { AppDatabase, UserRole } from '../types';
import { createSeedDatabase } from '../data/seedData';

const DB_STORAGE_KEY = 'humanaid_hospital_db_v1';
const SESSION_STORAGE_KEY = 'humanaid_hospital_session_user_id';
const THEME_STORAGE_KEY = 'humanaid_hospital_theme';

export function loadDatabase(): AppDatabase {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as AppDatabase;
    if (
      !parsed ||
      !Array.isArray(parsed.beneficiaries) ||
      !Array.isArray(parsed.aidTypes) ||
      !Array.isArray(parsed.donors) ||
      !Array.isArray(parsed.incomingRecords) ||
      !Array.isArray(parsed.distributionRecords) ||
      !Array.isArray(parsed.users)
    ) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    return parsed;
  } catch {
    const seed = createSeedDatabase();
    saveDatabase(seed);
    return seed;
  }
}

export function saveDatabase(db: AppDatabase): void {
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Failed to persist database to localStorage:', err);
  }
}

export function loadSessionUserId(): string | null {
  try {
    return localStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveSessionUserId(userId: string | null): void {
  try {
    if (userId) {
      localStorage.setItem(SESSION_STORAGE_KEY, userId);
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}

export function loadThemePreference(): 'light' | 'dark' {
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY);
    return val === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore
  }
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function generateNextCode(
  prefix: string,
  existingCodes: string[],
  padLength = 4
): string {
  const year = new Date().getFullYear();
  const pattern = new RegExp(`^${prefix}-${year}-(\\d+)$`);
  let maxNum = 0;
  for (const code of existingCodes) {
    const match = code.match(pattern);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  const next = String(maxNum + 1).padStart(padLength, '0');
  return `${prefix}-${year}-${next}`;
}

export function formatDateArabic(dateStr: string): string {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(d);
  } catch {
    return dateStr;
  }
}

export function formatDateTimeArabic(isoStr: string): string {
  if (!isoStr) return '—';
  try {
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return isoStr;
  }
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'admin':
      return 'مدير النظام';
    case 'data_entry':
      return 'موظف إدخال البيانات';
    case 'inventory_manager':
      return 'مسؤول المخزون';
    case 'reports_officer':
      return 'مسؤول التقارير';
  }
}

export function exportToCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function validateBackupObject(data: unknown): data is AppDatabase {
  if (!data || typeof data !== 'object') return false;
  const obj = data as Partial<AppDatabase>;
  return Boolean(
    obj.settings &&
      typeof obj.settings.hospitalName === 'string' &&
      Array.isArray(obj.users) &&
      Array.isArray(obj.beneficiaries) &&
      Array.isArray(obj.aidTypes) &&
      Array.isArray(obj.donors) &&
      Array.isArray(obj.incomingRecords) &&
      Array.isArray(obj.distributionRecords) &&
      Array.isArray(obj.auditLogs)
  );
}
