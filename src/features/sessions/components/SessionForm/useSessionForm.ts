/**
 * LAYER    features/<name>/components/<Thing>/use<Thing>.ts  (component LOGIC)
 * ROLE     Session form state: react-hook-form + zod, the spot combobox (search >= 2 chars, selected spot
 *          shown by name), live duration, crowd summary, and server 422 field errors mapped inline.
 *          onChange (optional) receives the values after every user change (logger draft, ADR 0009).
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { UseFormReturn } from 'react-hook-form';
import { COUNT_FIELDS } from '../../api/sessionsApi';
import { useSessionSpot, useSessionSpotSearch } from '../../hooks/useSessions';
import { durationMinutes, sessionSchema } from '../../sessionSchema';
import type { SessionFormValues } from '../../sessionSchema';
import type { IComboboxOption } from '@/shared/components/Combobox/Combobox';
import type { ApiError } from '@/shared/lib/apiError';

export interface ISessionFormState {
  form: UseFormReturn<SessionFormValues>;
  submit: () => Promise<void>;
  query: string;
  setQuery: (q: string) => void;
  options: IComboboxOption[];
  searching: boolean;
  pickSpot: (option: IComboboxOption) => void;
  spotName: string | null;
  duration: number | null;
  people: number;
  boats: number;
  counted: boolean;
  errorCount: number;
}

export function useSessionForm(initial: SessionFormValues, onValid: (values: SessionFormValues) => Promise<void>, serverError: ApiError | null, onChange?: (values: SessionFormValues) => void): ISessionFormState {
  const form = useForm<SessionFormValues>({ resolver: zodResolver(sessionSchema), defaultValues: initial, mode: 'onTouched' });
  const [query, setQuery] = useState('');
  const spotId = form.watch('spotId');
  const spot = useSessionSpot(spotId);
  const search = useSessionSpotSearch(query);
  const values = form.watch();

  useEffect(() => {
    if (!onChange) return undefined;
    const subscription = form.watch((_values, { name }) => {
      if (name) onChange(form.getValues());
    });
    return () => subscription.unsubscribe();
  }, [form, onChange]);

  useEffect(() => {
    if (spot.data && query === '') setQuery(spot.data.name);
  }, [spot.data, query]);

  useEffect(() => {
    for (const [field, key] of Object.entries(serverError?.fields ?? {})) {
      const name = field as keyof SessionFormValues;
      if (name in initial) form.setError(name, { type: 'server', message: `sessions:${key}` });
    }
  }, [serverError, form, initial]);

  const pickSpot = (option: IComboboxOption): void => {
    form.setValue('spotId', option.id, { shouldDirty: true, shouldValidate: true });
    setQuery(option.label);
  };

  const people = (values.swimmersCount ?? 0) + (values.watermenCount ?? 0);
  const boats = (values.fishingBoatsCount ?? 0) + (values.leisureBoatsCount ?? 0) + (values.sailingBoatsCount ?? 0);
  const counted = COUNT_FIELDS.some((field) => values[field] !== null);
  const showOptions = query.trim().length >= 2 && query !== spot.data?.name;

  return {
    form,
    submit: form.handleSubmit(onValid),
    query,
    setQuery: (q) => {
      setQuery(q);
      if (spot.data && q !== spot.data.name) form.setValue('spotId', '', { shouldDirty: true });
    },
    options: showOptions ? (search.data?.items ?? []).map((item) => ({ id: item.id, label: item.name, description: item.city })) : [],
    searching: showOptions && search.isFetching,
    pickSpot,
    spotName: spot.data?.name ?? null,
    duration: durationMinutes(values.startTime, values.endTime),
    people,
    boats,
    counted,
    errorCount: Object.keys(form.formState.errors).length,
  };
}
