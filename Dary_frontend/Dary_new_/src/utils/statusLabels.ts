const AR: Record<string, string> = {
  PENDING: 'قيد الانتظار',
  APPROVED: 'معتمد',
  REJECTED: 'مرفوض',
  SUSPENDED: 'معلّق',
  ARCHIVED: 'مؤرشف',
  AVAILABLE: 'متاح',
  FULL: 'مكتمل العدد',
  CONTACTED: 'تم التواصل',
  CONFIRMED: 'مؤكد',
  CLOSED: 'مكتمل',
  CANCELLED: 'ملغي',
  ACTIVE: 'نشط',
  INACTIVE: 'غير نشط',
  RESOLVED: 'تم الحل',
  OPEN: 'مفتوح',
  IN_PROGRESS: 'قيد المعالجة',
  HIGHPRIORITY: 'أولوية عالية',
  URGENT: 'عاجل',
  HIGH: 'عالية',
  MEDIUM: 'متوسطة',
  LOW: 'منخفضة',
  ADMINS: 'المشرفون',
  SUPERADMINS: 'المديرون العامون',
  OWNERS: 'الملاك',
  TENANTS: 'الطلاب',
};

const EN: Record<string, string> = {
  HIGHPRIORITY: 'High priority',
  SUPERADMINS: 'Super admins',
  IN_PROGRESS: 'In progress',
};

/** Human label for a backend status / priority / role-group code. */
export function statusLabel(code: string | null | undefined, locale: string): string {
  const key = String(code || '').trim().toUpperCase();
  if (!key) return '';
  if (locale === 'ar') return AR[key] || key;
  if (EN[key]) return EN[key];
  return key.charAt(0) + key.slice(1).toLowerCase().replace(/_/g, ' ');
}
