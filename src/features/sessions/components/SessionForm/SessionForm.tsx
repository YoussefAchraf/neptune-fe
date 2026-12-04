/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE)
 * ROLE     The session form (UI-DESIGN 6.5), shared by "log" and "edit": Where & when (spot combobox, date
 *          chips, times, live duration pill), Spot crowd (collapsed steppers), Products (chips + "other"),
 *          Visible pollution (scale + types), Notes. Sticky save bar; 422 field errors inline + summary.
 */
import type { ReactElement, ReactNode } from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import data from './SessionForm.data.json';
import styles from './SessionForm.module.css';
import { useSessionForm } from './useSessionForm';
import { POLLUTION_LEVELS, POLLUTION_TYPES, PRODUCTS } from '../../api/sessionsApi';
import type { CountField, PollutionLevel, PollutionType, Product } from '../../api/sessionsApi';
import { localDate } from '../../sessionSchema';
import type { SessionFormValues } from '../../sessionSchema';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { Card } from '@/shared/components/Card/Card';
import { ChipGroup, SegmentedControl } from '@/shared/components/ChoiceGroup/ChoiceGroup';
import { Combobox } from '@/shared/components/Combobox/Combobox';
import { Disclosure } from '@/shared/components/Disclosure/Disclosure';
import { TextArea, TextField } from '@/shared/components/Field/Field';
import { Icon } from '@/shared/components/Icon/Icon';
import type { IconName } from '@/shared/components/Icon/Icon';
import { NumberStepper } from '@/shared/components/NumberStepper/NumberStepper';
import type { ApiError } from '@/shared/lib/apiError';
import { formatDuration } from '@/shared/lib/format';

export interface ISessionFormProps {
  initial: SessionFormValues;
  onValid: (values: SessionFormValues) => Promise<void>;
  serverError: ApiError | null;
  /** Called after every user change (logger draft). */
  onChange?: (values: SessionFormValues) => void;
  submitLabel: string;
  secondary?: ReactNode;
}

export function SessionForm({ initial, onValid, serverError, submitLabel, secondary, onChange }: ISessionFormProps): ReactElement {
  const { t } = useTranslation();
  const state = useSessionForm(initial, onValid, serverError, onChange);
  const { form } = state;
  const errors = form.formState.errors;
  const err = (key: string | undefined): string | undefined => (key ? t(key) : undefined);
  const date = form.watch('date');
  const level = form.watch('pollutionLevel');
  const products = form.watch('productsUsed');
  const notes = form.watch('notes');
  const today = localDate(0);
  const yesterday = localDate(-1);

  return (
    <form className={styles.form} onSubmit={state.submit} noValidate>
      {serverError || state.errorCount > 0 ? (
        <Banner tone="danger" role="alert">
          {serverError && serverError.code !== 'VALIDATION_FAILED' ? t(`common:errors.${serverError.code}`) : t(data.errorsKey, { count: Math.max(state.errorCount, 1) })}
        </Banner>
      ) : null}

      <Card as="section" padding="lg" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          <Icon name="spot" />
          {t(data.whereWhenKey)}
        </h2>
        <Combobox
          label={t(data.spotKey)}
          value={state.query}
          onValueChange={state.setQuery}
          options={state.options}
          onSelect={state.pickSpot}
          placeholder={t(data.spotPlaceholderKey)}
          status={state.searching ? t(data.spotSearchingKey) : state.query.trim().length >= 2 && state.options.length === 0 && !state.spotName ? t(data.spotNoneKey) : undefined}
          error={err(errors.spotId?.message)}
          id="session-spot"
        />
        <fieldset className={styles.dateSet}>
          <legend className={styles.legend}>{t(data.dateKey)}</legend>
          <div className={styles.dateRow}>
            {[
              { value: today, label: t(data.todayKey) },
              { value: yesterday, label: t(data.yesterdayKey) },
            ].map((chip) => (
              <button
                key={chip.value}
                type="button"
                className={date === chip.value ? `${styles.dateChip} ${styles.dateChipOn}` : styles.dateChip}
                aria-pressed={date === chip.value}
                onClick={() => form.setValue('date', chip.value, { shouldDirty: true, shouldValidate: true })}
              >
                {chip.label}
              </button>
            ))}
            <TextField {...form.register('date')} type="date" label={t(data.dateKey)} className={styles.datePicker} max={today} error={err(errors.date?.message)} />
          </div>
        </fieldset>
        <div className={styles.times}>
          <TextField {...form.register('startTime')} type="time" step={300} label={t(data.startKey)} error={err(errors.startTime?.message)} />
          <TextField {...form.register('endTime')} type="time" step={300} label={t(data.endKey)} error={err(errors.endTime?.message)} />
          <p className={styles.duration} aria-live="polite">
            <Icon name="duration" size="sm" />
            <span className={styles.durationLabel}>{t(data.durationKey)}</span>
            <span key={state.duration ?? 'none'} className={styles.durationValue}>
              {state.duration !== null && state.duration > 0 ? formatDuration(state.duration) : '-'}
            </span>
          </p>
        </div>
      </Card>

      <Disclosure
        title={t(data.crowdKey)}
        icon="crowd"
        summary={state.counted ? t(data.crowdSummaryKey, { people: state.people, boats: state.boats }) : t(data.crowdNoneKey)}
        forceOpen={hasCountError(errors)}
      >
        <p className={styles.hint}>{t(data.crowdHintKey)}</p>
        <div className={styles.counts}>
          {data.counts.map((item) => (
            <Controller
              key={item.field}
              control={form.control}
              name={item.field as CountField}
              render={({ field, fieldState }) => (
                <NumberStepper label={t(item.labelKey)} icon={item.icon as IconName} value={field.value} onChange={field.onChange} error={err(fieldState.error?.message)} />
              )}
            />
          ))}
        </div>
      </Disclosure>

      <Disclosure title={t(data.productsKey)} icon="products" defaultOpen forceOpen={Boolean(errors.productsOther)}>
        <ChipGroup<Product>
          legend={t(data.productsKey)}
          hideLegend
          hint={t(data.productsHintKey)}
          name="productsUsed"
          values={products}
          options={PRODUCTS.map((value) => ({ value, label: t(`sessions:products.${value}`) }))}
          onChange={(next) => form.setValue('productsUsed', next, { shouldDirty: true, shouldValidate: form.formState.isSubmitted })}
        />
        <div className={products.includes('other') ? `${styles.reveal} ${styles.revealOpen}` : styles.reveal} inert={!products.includes('other')}>
          <div className={styles.revealInner}>
            <TextField {...form.register('productsOther')} label={t(data.productsOtherKey)} maxLength={100} error={err(errors.productsOther?.message)} />
          </div>
        </div>
      </Disclosure>

      <Card as="section" padding="lg" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          <Icon name="pollution" />
          {t(data.pollutionKey)}
        </h2>
        <SegmentedControl<PollutionLevel>
          legend={t(data.pollutionKey)}
          hideLegend
          hint={t(data.pollutionHintKey)}
          name="pollutionLevel"
          value={level}
          options={POLLUTION_LEVELS.map((value) => ({ value, label: t(`sessions:pollution.${value}`), tone: value }))}
          onChange={(next) => form.setValue('pollutionLevel', next, { shouldDirty: true, shouldValidate: form.formState.isSubmitted })}
        />
        <div className={level !== 'none' ? `${styles.reveal} ${styles.revealOpen}` : styles.reveal} inert={level === 'none'}>
          <div className={styles.revealInner}>
            <ChipGroup<PollutionType>
              legend={t(data.pollutionTypesKey)}
              name="pollutionTypes"
              values={form.watch('pollutionTypes')}
              options={POLLUTION_TYPES.map((value) => ({ value, label: t(`sessions:pollutionTypes.${value}`) }))}
              onChange={(next) => form.setValue('pollutionTypes', next, { shouldDirty: true, shouldValidate: form.formState.isSubmitted })}
              error={err(errors.pollutionTypes?.message)}
            />
          </div>
        </div>
      </Card>

      <Disclosure title={t(data.notesKey)} icon="edit" defaultOpen={initial.notes.length > 0} forceOpen={Boolean(errors.notes)}>
        <TextArea {...form.register('notes')} label={t(data.notesKey)} hint={t(data.notesHintKey)} maxLength={500} valueLength={notes.length} rows={4} error={err(errors.notes?.message)} />
      </Disclosure>

      <div className={styles.saveBar}>
        {secondary}
        <Button type="submit" variant="highlight" size="lg" icon="check" loading={form.formState.isSubmitting} className={styles.submit}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

function hasCountError(errors: Partial<Record<keyof SessionFormValues, unknown>>): boolean {
  return ['swimmersCount', 'watermenCount', 'fishingBoatsCount', 'leisureBoatsCount', 'sailingBoatsCount'].some((field) => field in errors);
}
