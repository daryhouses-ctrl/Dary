/**
 * Lightweight behaviour tracking for smart suggestions.
 * Events are queued in memory and sent in small batches; failures are dropped
 * silently so tracking can never break a page.
 */
import { API_BASE_URL, ApiClient } from './apiClient';

export type TrackEventType =
  | 'property_view'
  | 'property_click'
  | 'search'
  | 'filter_apply'
  | 'favorite_add'
  | 'favorite_remove'
  | 'booking_request'
  | 'gallery_open'
  | 'questionnaire_start'
  | 'questionnaire_complete'
  | 'questionnaire_skip'
  | 'recommendation_impression'
  | 'recommendation_click';

interface QueuedEvent {
  type: TrackEventType;
  propertyId?: string | null;
  source?: string | null;
  metadata?: Record<string, unknown> | null;
  at: string;
}

const ANON_KEY = 'dary_anon_id';
const FLUSH_DELAY_MS = 4000;
const MAX_BATCH = 50;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let queue: QueuedEvent[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;

function anonymousId(): string | null {
  try {
    let id = localStorage.getItem(ANON_KEY);
    if (!id) {
      id = (crypto as any)?.randomUUID?.() || `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(ANON_KEY, id!);
    }
    return id;
  } catch {
    return null;
  }
}

function send(batch: QueuedEvent[], keepalive = false) {
  if (!batch.length) return;
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = ApiClient.getAccessToken();
    if (token && !ApiClient.isAccessTokenExpired(token, 0)) headers.Authorization = `Bearer ${token}`;
    void fetch(`${API_BASE_URL}/events`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ anonymousId: anonymousId(), events: batch }),
      keepalive,
      credentials: 'include',
    }).catch(() => {});
  } catch {
    /* never throw from tracking */
  }
}

export function flush(keepalive = false) {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  while (queue.length) send(queue.splice(0, MAX_BATCH), keepalive);
}

export function track(
  type: TrackEventType,
  opts: { propertyId?: string | null; source?: string | null; metadata?: Record<string, unknown> | null } = {},
) {
  if (typeof window === 'undefined') return;
  const propertyId = opts.propertyId && UUID_RE.test(String(opts.propertyId)) ? String(opts.propertyId) : null;
  queue.push({
    type,
    propertyId,
    source: opts.source ? String(opts.source).slice(0, 60) : null,
    metadata: opts.metadata ?? null,
    at: new Date().toISOString(),
  });
  if (queue.length >= MAX_BATCH) flush();
  else if (!timer) timer = setTimeout(() => flush(), FLUSH_DELAY_MS);
}

if (typeof window !== 'undefined') {
  // Send what's left when the tab is hidden or closed
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush(true);
  });
  window.addEventListener('pagehide', () => flush(true));
}
