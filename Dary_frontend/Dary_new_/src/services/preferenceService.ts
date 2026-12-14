import { ApiClient } from './apiClient';
import type { StudentPreference } from '../features/preferences/questions';

function unwrap(res: any): StudentPreference | null {
  return res?.data?.preference ?? res?.preference ?? null;
}

export class PreferenceService {
  static async getMine(): Promise<StudentPreference | null> {
    const res = await ApiClient.get<any>('/preferences/me');
    return unwrap(res);
  }

  static async save(data: StudentPreference): Promise<StudentPreference | null> {
    const res = await ApiClient.put<any>('/preferences/me', data);
    return unwrap(res);
  }

  static async skip(): Promise<StudentPreference | null> {
    const res = await ApiClient.post<any>('/preferences/me/skip');
    return unwrap(res);
  }

  static async remove(): Promise<void> {
    await ApiClient.delete('/preferences/me');
  }
}
