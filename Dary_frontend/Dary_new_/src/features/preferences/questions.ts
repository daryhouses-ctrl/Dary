/**
 * Housing & lifestyle questionnaire (version 1).
 * Edit wording here; keep option `value`s in sync with the backend
 * (src/validation/preferenceValidation.js). Bump QUESTIONNAIRE_VERSION
 * when questions change meaning.
 */
export const QUESTIONNAIRE_VERSION = 1;

type L = { ar: string; en: string };

export interface ChoiceOption<V = string> {
  value: V;
  label: L;
  hint?: L;
}

// Values must match the university filter on the properties page.
export const UNIVERSITY_OPTIONS: ChoiceOption[] = [
  { value: 'جامعة القاهرة', label: { ar: 'جامعة القاهرة', en: 'Cairo University' } },
  { value: 'جامعة عين شمس', label: { ar: 'جامعة عين شمس', en: 'Ain Shams University' } },
  { value: 'جامعة حلوان', label: { ar: 'جامعة حلوان', en: 'Helwan University' } },
  { value: 'جامعة الأزهر', label: { ar: 'جامعة الأزهر', en: 'Al-Azhar University' } },
  { value: 'جامعة الإسكندرية', label: { ar: 'جامعة الإسكندرية', en: 'Alexandria University' } },
  { value: 'جامعة المنصورة', label: { ar: 'جامعة المنصورة', en: 'Mansoura University' } },
  { value: 'جامعة طنطا', label: { ar: 'جامعة طنطا', en: 'Tanta University' } },
  { value: 'جامعة الزقازيق', label: { ar: 'جامعة الزقازيق', en: 'Zagazig University' } },
  { value: 'جامعة أسيوط', label: { ar: 'جامعة أسيوط', en: 'Assiut University' } },
  { value: 'جامعة 6 أكتوبر', label: { ar: 'جامعة 6 أكتوبر', en: 'October 6 University' } },
];

export const STUDY_YEAR_OPTIONS: ChoiceOption<number>[] = [
  { value: 1, label: { ar: 'الأولى', en: '1st' } },
  { value: 2, label: { ar: 'الثانية', en: '2nd' } },
  { value: 3, label: { ar: 'الثالثة', en: '3rd' } },
  { value: 4, label: { ar: 'الرابعة', en: '4th' } },
  { value: 5, label: { ar: 'الخامسة أو أكثر', en: '5th or later' } },
  { value: 7, label: { ar: 'دراسات عليا', en: 'Postgraduate' } },
];

// Monthly budget per bed/room, stored as [min, max] (max null = no upper limit)
export const BUDGET_OPTIONS: ChoiceOption<[number, number | null]>[] = [
  { value: [0, 1500], label: { ar: 'أقل من 1,500', en: 'Under 1,500' } },
  { value: [1500, 2500], label: { ar: '1,500 – 2,500', en: '1,500 – 2,500' } },
  { value: [2500, 4000], label: { ar: '2,500 – 4,000', en: '2,500 – 4,000' } },
  { value: [4000, null], label: { ar: 'أكثر من 4,000', en: 'Over 4,000' } },
];

export const ROOM_OPTIONS: ChoiceOption[] = [
  { value: 'SINGLE', label: { ar: 'غرفة لوحدي', en: 'A room to myself' } },
  { value: 'SHARED', label: { ar: 'غرفة مشتركة', en: 'A shared room' }, hint: { ar: 'مع زميل أو اثنين', en: 'With one or two others' } },
  { value: 'ANY', label: { ar: 'لا يهم', en: 'Either is fine' } },
];

// null = no limit
export const DISTANCE_OPTIONS: ChoiceOption<number | null>[] = [
  { value: 1, label: { ar: 'أقل من 1 كم', en: 'Under 1 km' }, hint: { ar: 'مشيًا', en: 'Walking' } },
  { value: 3, label: { ar: 'حتى 3 كم', en: 'Up to 3 km' } },
  { value: 5, label: { ar: 'حتى 5 كم', en: 'Up to 5 km' } },
  { value: null, label: { ar: 'لا يهم', en: "Doesn't matter" } },
];

// Labels match the amenity strings stored on properties
export const AMENITY_OPTIONS: ChoiceOption[] = [
  { value: 'واي فاي (WiFi)', label: { ar: 'إنترنت', en: 'Wi-Fi' } },
  { value: 'تكييف هواء (AC)', label: { ar: 'تكييف', en: 'Air conditioning' } },
  { value: 'مكتب للدراسة', label: { ar: 'مكتب للمذاكرة', en: 'Study desk' } },
  { value: 'غسالة ملابس', label: { ar: 'غسالة', en: 'Washing machine' } },
  { value: 'مطبخ مجهز بالكامل', label: { ar: 'مطبخ مجهز', en: 'Equipped kitchen' } },
  { value: 'مصعد (Elevator)', label: { ar: 'مصعد', en: 'Elevator' } },
  { value: 'أمن وحراسة 24/7', label: { ar: 'أمن وحراسة', en: 'Security' } },
];
export const MAX_AMENITIES = 3;

export const DURATION_OPTIONS: ChoiceOption[] = [
  { value: 'TERM', label: { ar: 'ترم واحد', en: 'One term' } },
  { value: 'YEAR', label: { ar: 'سنة دراسية', en: 'Academic year' } },
  { value: 'SUMMER', label: { ar: 'الصيف فقط', en: 'Summer only' } },
];

// ── Lifestyle ───────────────────────────────────────────────────────────────
export const SLEEP_OPTIONS: ChoiceOption[] = [
  { value: 'early', label: { ar: 'بدري', en: 'Early' }, hint: { ar: 'قبل 12 بالليل', en: 'Before midnight' } },
  { value: 'late', label: { ar: 'متأخر', en: 'Late' }, hint: { ar: 'بعد 2 بالليل', en: 'After 2 am' } },
  { value: 'flexible', label: { ar: 'حسب اليوم', en: 'It varies' } },
];

export const STUDY_OPTIONS: ChoiceOption[] = [
  { value: 'home', label: { ar: 'في السكن غالبًا', en: 'Mostly at home' } },
  { value: 'outside', label: { ar: 'خارج السكن غالبًا', en: 'Mostly outside' }, hint: { ar: 'مكتبة أو كلية', en: 'Library or campus' } },
  { value: 'mixed', label: { ar: 'الاثنين', en: 'Both' } },
];

export const SMOKING_OPTIONS: ChoiceOption[] = [
  { value: 'no_strict', label: { ar: 'لا أدخن، ولا أقبل التدخين في السكن', en: "I don't smoke and don't accept smoking at home" } },
  { value: 'no_ok', label: { ar: 'لا أدخن، ولا مانع عندي', en: "I don't smoke, but I don't mind" } },
  { value: 'yes', label: { ar: 'أدخن', en: 'I smoke' } },
];

export const GUESTS_OPTIONS: ChoiceOption[] = [
  { value: 'rarely', label: { ar: 'نادرًا', en: 'Rarely' } },
  { value: 'sometimes', label: { ar: 'أحيانًا', en: 'Sometimes' } },
  { value: 'often', label: { ar: 'كثيرًا', en: 'Often' } },
];

export const COOKING_OPTIONS: ChoiceOption[] = [
  { value: 'daily', label: { ar: 'يوميًا', en: 'Every day' } },
  { value: 'sometimes', label: { ar: 'أحيانًا', en: 'Sometimes' } },
  { value: 'rarely', label: { ar: 'نادرًا', en: 'Rarely' } },
];

export const QUIET_SCALE: { low: L; high: L } = {
  low: { ar: 'لا يهمني', en: "Don't mind noise" },
  high: { ar: 'هدوء تام', en: 'Need full quiet' },
};

export const CLEAN_SCALE: { low: L; high: L } = {
  low: { ar: 'لا يهمني كثيرًا', en: 'Relaxed' },
  high: { ar: 'مهم جدًا', en: 'Very important' },
};

export interface Lifestyle {
  sleep?: string;
  study?: string;
  quiet?: number;
  cleanliness?: number;
  smoking?: string;
  guests?: string;
  cooking?: string;
}

export interface StudentPreference {
  university?: string | null;
  studyYear?: number | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  roomPreference?: string | null;
  maxDistanceKm?: number | null;
  mustHaveAmenities?: string[];
  stayDuration?: string | null;
  lifestyle?: Lifestyle | null;
  allowMatching?: boolean;
  questionnaireVersion?: number;
  completedAt?: string | null;
  skippedAt?: string | null;
}
