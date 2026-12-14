import { ApiClient } from './apiClient';

export interface RoomCompatibility {
  roomId: string;
  occupants: number;
  compared: number;
  score: number | null;
  dealbreaker: boolean;
}

export interface PropertyCompatibility {
  available: boolean;
  reason: 'no_answers' | 'not_allowed' | null;
  rooms: RoomCompatibility[];
}

export interface BookingCompatibilityPerson {
  name: string;
  score: number | null;
  dealbreaker: boolean;
  differences: string[];
  answered: boolean;
}

export interface BookingCompatibility {
  bookingId: string;
  roomId: string;
  occupants: number;
  available: boolean;
  reason: 'no_answers' | 'not_allowed' | null;
  score: number | null;
  dealbreaker?: boolean;
  people: BookingCompatibilityPerson[];
}

/** Habit keys returned by the API → labels (admin view only) */
export const HABIT_LABELS: Record<string, { ar: string; en: string }> = {
  cleanliness: { ar: 'النظافة والترتيب', en: 'Tidiness' },
  sleep: { ar: 'مواعيد النوم', en: 'Sleep times' },
  quiet: { ar: 'الهدوء', en: 'Quiet' },
  smoking: { ar: 'التدخين', en: 'Smoking' },
  guests: { ar: 'الزيارات', en: 'Visitors' },
  study: { ar: 'مكان المذاكرة', en: 'Where they study' },
  cooking: { ar: 'الطبخ', en: 'Cooking' },
};

export class CompatibilityService {
  static async forProperty(propertyId: string): Promise<PropertyCompatibility> {
    const res = await ApiClient.get<any>(`/recommendations/compatibility/property/${propertyId}`);
    const d = res?.data ?? res ?? {};
    return {
      available: Boolean(d.available),
      reason: d.reason ?? null,
      rooms: Array.isArray(d.rooms) ? d.rooms : [],
    };
  }

  static async forBooking(bookingId: string): Promise<BookingCompatibility> {
    const res = await ApiClient.get<any>(`/recommendations/compatibility/booking/${bookingId}`);
    return (res?.data ?? res) as BookingCompatibility;
  }
}

/** Band a score for display: high ≥ 75, medium ≥ 50, otherwise low. */
export function compatibilityBand(score: number | null, dealbreaker: boolean): 'high' | 'mid' | 'low' | null {
  if (dealbreaker) return 'low';
  if (score == null) return null;
  return score >= 75 ? 'high' : score >= 50 ? 'mid' : 'low';
}
