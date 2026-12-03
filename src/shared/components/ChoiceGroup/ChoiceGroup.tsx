/**
 * LAYER    shared/components
 * ROLE     Choice controls built on native inputs (UI-DESIGN 5):
 *          - SegmentedControl: one of 2-5 options (radio group) with a selected pill, optional tone per
 *            option (pollution scale) and icon;
 *          - ChipGroup: multi-select toggle chips (checkboxes) with a check icon when selected.
 *          Both are fieldsets with a legend, so screen readers announce the question.
 */
import type { ReactElement, ReactNode } from 'react';
import { useId } from 'react';
import styles from './ChoiceGroup.module.css';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';

export interface IChoiceOption<TValue extends string> {
  value: TValue;
  label: string;
  icon?: IconName;
  tone?: 'none' | 'low' | 'moderate' | 'high';
}

interface IGroupFrame {
  legend: ReactNode;
  hint?: ReactNode;
  error?: string;
  hideLegend?: boolean;
  className?: string;
}

function Legend({ legend, hideLegend }: Pick<IGroupFrame, 'legend' | 'hideLegend'>): ReactElement {
  return <legend className={hideLegend ? styles.visuallyHidden : styles.legend}>{legend}</legend>;
}

function Messages({ id, hint, error }: { id: string; hint?: ReactNode; error?: string }): ReactElement {
  return (
    <>
      {hint ? (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className={styles.error}>
          <Icon name="error" size="sm" />
          <span>{error}</span>
        </p>
      ) : null}
    </>
  );
}

export interface ISegmentedControlProps<TValue extends string> extends IGroupFrame {
  name: string;
  value: TValue | undefined;
  options: readonly IChoiceOption<TValue>[];
  onChange: (value: TValue) => void;
}

export function SegmentedControl<TValue extends string>({ legend, hint, error, hideLegend, className, name, value, options, onChange }: ISegmentedControlProps<TValue>): ReactElement {
  const id = useId();
  return (
    <fieldset className={[styles.group, className].filter(Boolean).join(' ')} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}>
      <Legend legend={legend} hideLegend={hideLegend} />
      <div className={styles.segmented}>
        {options.map((option) => (
          <label key={option.value} className={[styles.segment, option.tone ? styles[option.tone] : ''].filter(Boolean).join(' ')}>
            <input
              type="radio"
              className={styles.input}
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span className={styles.segmentFace}>
              {option.icon ? <Icon name={option.icon} size="sm" /> : null}
              {option.label}
            </span>
          </label>
        ))}
      </div>
      <Messages id={id} hint={hint} error={error} />
    </fieldset>
  );
}

export interface IChipGroupProps<TValue extends string> extends IGroupFrame {
  name: string;
  values: readonly TValue[];
  options: readonly IChoiceOption<TValue>[];
  onChange: (values: TValue[]) => void;
}

export function ChipGroup<TValue extends string>({ legend, hint, error, hideLegend, className, name, values, options, onChange }: IChipGroupProps<TValue>): ReactElement {
  const id = useId();
  const toggle = (value: TValue): void => {
    onChange(values.includes(value) ? values.filter((item) => item !== value) : [...values, value]);
  };
  return (
    <fieldset className={[styles.group, className].filter(Boolean).join(' ')} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}>
      <Legend legend={legend} hideLegend={hideLegend} />
      <div className={styles.chips}>
        {options.map((option) => {
          const selected = values.includes(option.value);
          return (
            <label key={option.value} className={styles.chip}>
              <input type="checkbox" className={styles.input} name={name} value={option.value} checked={selected} onChange={() => toggle(option.value)} />
              <span className={styles.chipFace}>
                {selected ? <Icon name="check" size="sm" className={styles.chipCheck} /> : option.icon ? <Icon name={option.icon} size="sm" /> : null}
                {option.label}
              </span>
            </label>
          );
        })}
      </div>
      <Messages id={id} hint={hint} error={error} />
    </fieldset>
  );
}
