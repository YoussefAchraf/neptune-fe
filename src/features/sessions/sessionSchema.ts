/**
 * LAYER    features/<name>  (feature-root schemas)
 * ROLE     Client-side validation of the session form, same rules as surf-sessions.yaml 1.0.0 and the
 *          SurfSession entity: duration 1-720 min on one local date, start >= now - 30 days, end <= now + 5 min,
 *          pollution types iff level != none, "other" text iff the product "other" is ticked, notes <= 500.
 *          Times are local to the spot; the browser clock approximates "now" (the backend decides).
 *          Messages are i18n KEYS.
 */
import { z } from 'zod';
import { POLLUTION_LEVELS, POLLUTION_TYPES, PRODUCTS } from './api/sessionsApi';
import type { ISession, ISessionContent } from './api/sessionsApi';
import { zonedParts } from '@/shared/lib/format';

const TIME = /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/;
const count = z.number().int().min(0).max(10000).nullable();

export const sessionSchema = z
  .object({
    spotId: z.string().min(1, 'sessions:validation.spotRequired'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'sessions:validation.dateRequired'),
    startTime: z.string().regex(TIME, 'sessions:validation.timeRequired'),
    endTime: z.string().regex(TIME, 'sessions:validation.timeRequired'),
    swimmersCount: count,
    watermenCount: count,
    fishingBoatsCount: count,
    leisureBoatsCount: count,
    sailingBoatsCount: count,
    productsUsed: z.array(z.enum(PRODUCTS)),
    productsOther: z.string().trim().max(100, 'sessions:validation.productsOtherTooLong'),
    pollutionLevel: z.enum(POLLUTION_LEVELS),
    pollutionTypes: z.array(z.enum(POLLUTION_TYPES)),
    notes: z.string().max(500, 'sessions:validation.notesTooLong'),
  })
  .superRefine((values, ctx) => {
    const minutes = durationMinutes(values.startTime, values.endTime);
    if (minutes !== null && (minutes < 1 || minutes > 720)) ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'sessions:validation.endTime' });
    if (TIME.test(values.startTime) && /^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
      const start = new Date(`${values.date}T${values.startTime}:00`).getTime();
      if (start < Date.now() - 30 * 86_400_000) ctx.addIssue({ code: 'custom', path: ['date'], message: 'sessions:validation.tooOld' });
      if (TIME.test(values.endTime) && new Date(`${values.date}T${values.endTime}:00`).getTime() > Date.now() + 5 * 60_000) {
        ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'sessions:validation.inFuture' });
      }
    }
    if (values.pollutionLevel !== 'none' && values.pollutionTypes.length === 0) ctx.addIssue({ code: 'custom', path: ['pollutionTypes'], message: 'sessions:validation.pollutionTypes' });
    if (values.productsUsed.includes('other') && values.productsOther.length === 0) ctx.addIssue({ code: 'custom', path: ['productsOther'], message: 'sessions:validation.productsOther' });
  });

export type SessionFormValues = z.infer<typeof sessionSchema>;

/** Minutes between two HH:MM times of one day, or null while either is incomplete. */
export function durationMinutes(startTime: string, endTime: string): number | null {
  if (!TIME.test(startTime) || !TIME.test(endTime)) return null;
  const toMinutes = (time: string): number => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  return toMinutes(endTime) - toMinutes(startTime);
}

/** YYYY-MM-DD of the browser's local day, `offset` days from today. */
export function localDate(offset = 0, now = new Date()): string {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
}

function roundedTime(date: Date): string {
  const minutes = Math.floor((date.getHours() * 60 + date.getMinutes()) / 5) * 5;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/** Fresh form: today, the last 90 minutes (rounded down to 5 min), nothing counted, no pollution. */
export function emptySession(spotId = '', now = new Date()): SessionFormValues {
  const end = roundedTime(now);
  const startDate = new Date(now.getTime() - 90 * 60_000);
  const sameDay = startDate.getDate() === now.getDate();
  return {
    spotId,
    date: localDate(0, now),
    startTime: sameDay ? roundedTime(startDate) : '00:00',
    endTime: end === '00:00' ? '00:05' : end,
    swimmersCount: null,
    watermenCount: null,
    fishingBoatsCount: null,
    leisureBoatsCount: null,
    sailingBoatsCount: null,
    productsUsed: [],
    productsOther: '',
    pollutionLevel: 'none',
    pollutionTypes: [],
    notes: '',
  };
}

/** Form values from a saved session, in the spot's time zone. */
export function valuesFromSession(session: ISession, timeZone: string): SessionFormValues {
  const start = zonedParts(session.startedAt, timeZone);
  const end = zonedParts(session.endedAt, timeZone);
  return {
    spotId: session.spotId,
    date: start.date,
    startTime: start.time,
    endTime: end.time,
    swimmersCount: session.swimmersCount,
    watermenCount: session.watermenCount,
    fishingBoatsCount: session.fishingBoatsCount,
    leisureBoatsCount: session.leisureBoatsCount,
    sailingBoatsCount: session.sailingBoatsCount,
    productsUsed: session.productsUsed,
    productsOther: session.productsOther ?? '',
    pollutionLevel: session.pollutionLevel,
    pollutionTypes: session.pollutionTypes,
    notes: session.notes ?? '',
  };
}

/** API body: empty texts become null, dependent fields are cleared when their trigger is off. */
export function toContent(values: SessionFormValues): ISessionContent {
  const other = values.productsUsed.includes('other');
  return {
    ...values,
    productsOther: other && values.productsOther.trim() ? values.productsOther.trim() : null,
    pollutionTypes: values.pollutionLevel === 'none' ? [] : values.pollutionTypes,
    notes: values.notes.trim() ? values.notes.trim() : null,
  };
}
