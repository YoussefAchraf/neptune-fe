/**
 * LAYER    features/<name>/components/<Thing>/use<Thing>.ts  (component LOGIC)
 * ROLE     Form state of "Suggest a spot" (task 014): fields, the position picked on the map (or typed), the
 *          browser's timezone as default, client checks that mirror the API (contracts/openapi/moderation.yaml).
 */
import { useState } from 'react';
import { useMySpotSubmissions, useSubmitSpot } from '../../hooks/useSuggestSpot';
import type { BreakType, ISpotSubmission, Seabed } from '@/shared/types/spot';

export const SEABEDS: readonly Seabed[] = ['sand', 'rock', 'reef', 'mixed', 'unknown'];
export const BREAK_TYPES: readonly BreakType[] = ['beach', 'reef', 'point', 'rivermouth', 'other'];

export function browserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

export function timeZones(current: string): string[] {
  const zones = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : [];
  return zones.includes(current) ? zones : [current, ...zones];
}

export interface IPosition {
  lat: number;
  lng: number;
}

export interface ISuggestSpotForm {
  name: string;
  city: string;
  countryCode: string;
  adminAreaCode: string;
  lat: string;
  lng: string;
  timezone: string;
  seabed: Seabed;
  breakType: BreakType;
}

export interface ISuggestSpotDialogState {
  form: ISuggestSpotForm;
  set: <TKey extends keyof ISuggestSpotForm>(key: TKey, value: ISuggestSpotForm[TKey]) => void;
  /** null while the form is incomplete or invalid. */
  submission: ISpotSubmission | null;
  invalid: Partial<Record<'countryCode' | 'adminAreaCode' | 'lat' | 'lng', true>>;
  submit: ReturnType<typeof useSubmitSpot>;
  mine: ReturnType<typeof useMySpotSubmissions>;
  reset: () => void;
}

const empty = (position: IPosition | null): ISuggestSpotForm => ({
  name: '', city: '', countryCode: '', adminAreaCode: '',
  lat: position ? position.lat.toFixed(5) : '', lng: position ? position.lng.toFixed(5) : '',
  timezone: browserTimeZone(), seabed: 'sand', breakType: 'beach',
});

function toNumber(value: string, limit: number): number | null {
  if (!/^-?\d{1,3}(\.\d+)?$/.test(value.trim())) return null;
  const number = Number(value);
  return Math.abs(number) <= limit ? number : null;
}

export function useSuggestSpotDialog(open: boolean, position: IPosition | null): ISuggestSpotDialogState {
  const submit = useSubmitSpot();
  const mine = useMySpotSubmissions(open);
  const [form, setForm] = useState<ISuggestSpotForm>(() => empty(position));
  const [placed, setPlaced] = useState<IPosition | null>(position);
  if (position && (position.lat !== placed?.lat || position.lng !== placed.lng)) {
    setPlaced(position);
    setForm((current) => ({ ...current, lat: position.lat.toFixed(5), lng: position.lng.toFixed(5) }));
  }

  const lat = toNumber(form.lat, 90);
  const lng = toNumber(form.lng, 180);
  const invalid: ISuggestSpotDialogState['invalid'] = {};
  if (form.countryCode && !/^[A-Za-z]{2}$/.test(form.countryCode)) invalid.countryCode = true;
  if (form.adminAreaCode && !/^[A-Za-z0-9-]{1,10}$/.test(form.adminAreaCode.trim())) invalid.adminAreaCode = true;
  if (form.lat && lat === null) invalid.lat = true;
  if (form.lng && lng === null) invalid.lng = true;
  const complete = form.name.trim() && form.city.trim() && form.countryCode && form.adminAreaCode.trim() && lat !== null && lng !== null;
  const submission: ISpotSubmission | null = complete && Object.keys(invalid).length === 0 && lat !== null && lng !== null
    ? { name: form.name.trim(), city: form.city.trim(), countryCode: form.countryCode.toUpperCase(), adminAreaCode: form.adminAreaCode.trim().toUpperCase(),
      lat, lng, timezone: form.timezone, seabed: form.seabed, breakType: form.breakType }
    : null;

  return {
    form,
    set: (key, value) => setForm((current) => ({ ...current, [key]: value })),
    submission,
    invalid,
    submit,
    mine,
    reset: () => {
      setForm(empty(null));
      submit.reset();
    },
  };
}
