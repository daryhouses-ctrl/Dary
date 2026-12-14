import { ApiClient } from './apiClient';
import { normalizeProperty } from './propertyService';
import type { Property } from '../types/property';

export type RecommendationReason =
  | 'near_your_university'
  | 'within_budget'
  | 'price_like_you_browse'
  | 'single_room'
  | 'shared_room'
  | 'within_distance'
  | 'has_your_amenities'
  | 'similar_to_viewed'
  | 'popular';

export interface RecommendationItem {
  property: Property;
  score: number;
  reasons: RecommendationReason[];
}

export interface RecommendationResult {
  personalised: boolean;
  basis: { preferences: boolean; behaviour: boolean; university: string | null };
  items: RecommendationItem[];
}

export const REASON_LABELS: Record<RecommendationReason, { ar: string; en: string }> = {
  near_your_university: { ar: 'قريب من جامعتك', en: 'Near your university' },
  within_budget: { ar: 'في حدود ميزانيتك', en: 'Within your budget' },
  price_like_you_browse: { ar: 'في نطاق الأسعار التي تتصفحها', en: 'In the price range you browse' },
  single_room: { ar: 'غرفة فردية كما تفضّل', en: 'A room to yourself, as you prefer' },
  shared_room: { ar: 'غرفة مشتركة كما تفضّل', en: 'A shared room, as you prefer' },
  within_distance: { ar: 'ضمن المسافة التي حددتها', en: 'Within your distance' },
  has_your_amenities: { ar: 'فيه المرافق التي طلبتها', en: 'Has what you asked for' },
  similar_to_viewed: { ar: 'يشبه ما تتصفحه', en: 'Like what you have been viewing' },
  popular: { ar: 'من الأكثر مشاهدة', en: 'Popular right now' },
};

export class RecommendationService {
  static async getForMe(limit = 6): Promise<RecommendationResult> {
    const res = await ApiClient.get<any>(`/recommendations?limit=${limit}`);
    const data = res?.data ?? res ?? {};
    const items: RecommendationItem[] = (Array.isArray(data.items) ? data.items : []).map((i: any) => ({
      property: normalizeProperty(i.property),
      score: Number(i.score) || 0,
      reasons: Array.isArray(i.reasons) ? i.reasons : [],
    }));
    return {
      personalised: Boolean(data.personalised),
      basis: {
        preferences: Boolean(data.basis?.preferences),
        behaviour: Boolean(data.basis?.behaviour),
        university: data.basis?.university || null,
      },
      items,
    };
  }
}
