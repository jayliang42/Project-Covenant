// Plain helpers for the daily review reminder, kept apart from the Capacitor plugin so they can be tested.
import type { LangMode } from './store';

/** "20:05" -> { hour: 20, minute: 5 }; anything else -> null. */
export function parseTime(v: string): { hour: number; minute: number } | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(v.trim());
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  return hour < 24 && minute < 60 ? { hour, minute } : null;
}

/** Title and text of the reminder in the reader's language. */
export function reminderText(lang: LangMode): [string, string] {
  if (lang === 'en') return ['Covenant Learn', 'Today’s review is ready. It takes a few minutes.'];
  if (lang === 'both') return ['圣约学堂 Covenant Learn', '今天的复习准备好了，几分钟就够。Today’s review is ready.'];
  return ['圣约学堂', '今天的复习准备好了，几分钟就够。'];
}
