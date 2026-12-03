/**
 * LAYER    shared/components
 * ROLE     Integer stepper (UI-DESIGN 5): big -/+ buttons (44 px) around a typed field; empty means "not
 *          counted" (null). Used for the crowd counts of the session logger.
 */
import type { ReactElement } from 'react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import data from './NumberStepper.data.json';
import styles from './NumberStepper.module.css';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';

export interface INumberStepperProps {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  icon?: IconName;
  error?: string;
}

export function NumberStepper({ label, value, onChange, min = 0, max = 10000, icon, error }: INumberStepperProps): ReactElement {
  const { t } = useTranslation();
  const id = useId();
  const clamp = (next: number): number => Math.min(max, Math.max(min, next));
  return (
    <div className={styles.stepper}>
      <label htmlFor={id} className={styles.label}>
        {icon ? <Icon name={icon} size="sm" /> : null}
        <span>{label}</span>
      </label>
      <div className={styles.row}>
        <button type="button" className={styles.button} onClick={() => onChange(value === null || value <= min ? null : clamp(value - 1))} disabled={value === null} aria-label={t(data.decreaseKey, { label })}>
          <Icon name="minus" size="sm" />
        </button>
        <input
          id={id}
          className={styles.input}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={1}
          placeholder="-"
          value={value ?? ''}
          aria-invalid={error ? true : undefined}
          onChange={(event) => {
            const raw = event.target.value;
            onChange(raw === '' ? null : clamp(Math.trunc(Number(raw))));
          }}
        />
        <button type="button" className={styles.button} onClick={() => onChange(clamp((value ?? min - 1) + 1))} disabled={value !== null && value >= max} aria-label={t(data.increaseKey, { label })}>
          <Icon name="plus" size="sm" />
        </button>
      </div>
      {error ? <p className={styles.error}>{error}</p> : null}
    </div>
  );
}
