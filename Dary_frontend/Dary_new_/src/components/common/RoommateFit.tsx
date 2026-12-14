import { useEffect, useState } from 'react';
import { useLocale } from '../../utils/LocaleContext';
import DIcon from './DIcon';
import { CompatibilityService, HABIT_LABELS, compatibilityBand } from '../../services/compatibilityService';
import type { BookingCompatibility } from '../../services/compatibilityService';

const BAND_STYLE = {
  high: { background: 'var(--success-bg)', color: 'var(--success)' },
  mid: { background: 'var(--sand-100)', color: 'var(--sand-700)' },
  low: { background: 'var(--danger-bg)', color: 'var(--danger)' },
} as const;

/**
 * Admin-only panel in the booking details: how well the requesting student fits with
 * the people already living in that room, and the habits where they clearly differ.
 */
export default function RoommateFit({ bookingId }: { bookingId: string }) {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  const [data, setData] = useState<BookingCompatibility | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    CompatibilityService.forBooking(bookingId)
      .then((d) => alive && setData(d))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [bookingId]);

  if (failed || !data) return null;

  const body = (() => {
    if (data.occupants === 0) {
      return <p style={{ margin: 0 }}>{ar ? 'لا يوجد أحد في هذه الغرفة حاليًا.' : 'Nobody is living in this room right now.'}</p>;
    }
    if (!data.available) {
      return (
        <p style={{ margin: 0 }}>
          {data.reason === 'not_allowed'
            ? ar
              ? 'الطالب لم يسمح بمقارنة إجاباته مع زملاء السكن.'
              : 'The student did not allow comparing their answers with roommates.'
            : ar
            ? 'الطالب لم يجب عن أسئلة أسلوب الحياة بعد.'
            : 'The student has not answered the lifestyle questions yet.'}
        </p>
      );
    }
    return (
      <>
        {data.people.map((p, i) => {
          const band = compatibilityBand(p.score, p.dealbreaker);
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '0.5rem 0.75rem',
                padding: '0.6rem 0',
                borderTop: i ? '1px solid var(--navy-100)' : 'none',
              }}
            >
              <strong style={{ color: 'var(--navy-900)', minWidth: '7rem' }}>{p.name}</strong>
              {band ? (
                <span style={{ ...BAND_STYLE[band], padding: '0.15rem 0.55rem', borderRadius: '6px', fontWeight: 800 }}>
                  {p.dealbreaker ? (ar ? 'غير متوافق' : 'Not compatible') : `${p.score}%`}
                </span>
              ) : (
                <span style={{ color: 'var(--ink-muted)' }}>
                  {p.answered
                    ? ar
                      ? 'إجابات غير كافية للمقارنة'
                      : 'Not enough answers to compare'
                    : ar
                    ? 'لم يجب أو لم يسمح بالمقارنة'
                    : 'No answers, or did not allow comparison'}
                </span>
              )}
              {p.differences.length > 0 && (
                <span style={{ color: 'var(--ink-muted)' }}>
                  {ar ? 'يختلفان في: ' : 'Differ on: '}
                  {p.differences.map((d) => (ar ? HABIT_LABELS[d]?.ar : HABIT_LABELS[d]?.en) || d).join(ar ? '، ' : ', ')}
                </span>
              )}
            </div>
          );
        })}
      </>
    );
  })();

  return (
    <div style={{ border: '1px solid var(--navy-100)', borderRadius: '14px', padding: '1.25rem' }}>
      <h4
        style={{
          margin: '0 0 0.85rem',
          fontSize: '0.95rem',
          fontWeight: 800,
          color: 'var(--navy-900)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
        }}
      >
        <span>
          <DIcon name="users" />
        </span>
        <span>{ar ? 'التوافق مع زملاء الغرفة' : 'Fit with roommates'}</span>
        {data.available && data.score != null && (
          <span style={{ marginInlineStart: 'auto', fontSize: '0.85rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
            {ar ? `أقل توافق: ${data.score}%` : `Lowest fit: ${data.score}%`}
          </span>
        )}
      </h4>
      <div style={{ fontSize: '0.85rem', color: 'var(--ink)' }}>{body}</div>
    </div>
  );
}
