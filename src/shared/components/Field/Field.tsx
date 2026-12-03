/**
 * LAYER    shared/components
 * ROLE     Form fields (UI-DESIGN 5): TextField (text, email, password with show/hide, search), TextArea
 *          (character counter, warning at 90 %), SelectField (native select), Checkbox, Switch.
 *          Label above, hint below, error with icon; hint and error wired with aria-describedby.
 *          They forward `ref` (React 19 prop), so react-hook-form register() spreads straight onto them.
 * A11Y     16 px text (no iOS zoom), 44 px height, aria-invalid on error, errors announced by the form.
 */
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import data from './Field.data.json';
import styles from './Field.module.css';
import { Icon } from '../Icon/Icon';

interface IFieldFrame {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  /** Element rendered at the end of the label row (e.g. "Forgot password?"). */
  labelEnd?: ReactNode;
  className?: string;
}

function describedBy(id: string, hint: unknown, error: unknown): string | undefined {
  return [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;
}

function Frame({ id, label, hint, error, labelEnd, className, children }: IFieldFrame & { id: string; children: ReactNode }): ReactElement {
  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <div className={styles.labelRow}>
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
        {labelEnd}
      </div>
      {children}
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
    </div>
  );
}

export type ITextFieldProps = IFieldFrame & Omit<ComponentProps<'input'>, 'className'>;

export function TextField({ label, hint, error, labelEnd, className, id, type = 'text', ...input }: ITextFieldProps): ReactElement {
  const { t } = useTranslation();
  const autoId = useId();
  const fieldId = id ?? autoId;
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  return (
    <Frame id={fieldId} label={label} hint={hint} error={error} labelEnd={labelEnd} className={className}>
      <div className={styles.control}>
        <input
          {...input}
          id={fieldId}
          type={isPassword && revealed ? 'text' : type}
          className={[styles.input, isPassword ? styles.withAction : ''].filter(Boolean).join(' ')}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, hint, error)}
        />
        {isPassword ? (
          <button
            type="button"
            className={styles.action}
            onClick={() => setRevealed((value) => !value)}
            aria-pressed={revealed}
            aria-label={t(data.showPasswordKey)}
            title={t(data.showPasswordKey)}
          >
            <Icon name={revealed ? 'hide' : 'show'} size="sm" />
          </button>
        ) : null}
      </div>
    </Frame>
  );
}

export type ITextAreaProps = IFieldFrame & Omit<ComponentProps<'textarea'>, 'className'> & { valueLength?: number };

export function TextArea({ label, hint, error, labelEnd, className, id, maxLength, valueLength = 0, ...textarea }: ITextAreaProps): ReactElement {
  const { t } = useTranslation();
  const autoId = useId();
  const fieldId = id ?? autoId;
  const nearLimit = maxLength !== undefined && valueLength >= maxLength * 0.9;
  return (
    <Frame
      id={fieldId}
      label={label}
      hint={hint}
      error={error}
      className={className}
      labelEnd={
        maxLength !== undefined ? (
          <span className={nearLimit ? `${styles.counter} ${styles.counterWarn}` : styles.counter} aria-live="polite">
            {t(data.counterKey, { count: valueLength, max: maxLength })}
          </span>
        ) : (
          labelEnd
        )
      }
    >
      <textarea
        {...textarea}
        id={fieldId}
        maxLength={maxLength}
        className={`${styles.input} ${styles.textarea}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
      />
    </Frame>
  );
}

export type ISelectFieldProps = IFieldFrame & Omit<ComponentProps<'select'>, 'className'>;

export function SelectField({ label, hint, error, labelEnd, className, id, children, ...select }: ISelectFieldProps): ReactElement {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <Frame id={fieldId} label={label} hint={hint} error={error} labelEnd={labelEnd} className={className}>
      <div className={styles.control}>
        <select
          {...select}
          id={fieldId}
          className={`${styles.input} ${styles.select}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, hint, error)}
        >
          {children}
        </select>
        <span className={styles.chevron} aria-hidden="true">
          <Icon name="chevronDown" size="sm" />
        </span>
      </div>
    </Frame>
  );
}

export type ICheckboxProps = Omit<ComponentProps<'input'>, 'type' | 'className'> & { label: ReactNode; error?: string; className?: string };

export function Checkbox({ label, error, className, id, ...input }: ICheckboxProps): ReactElement {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <div className={[styles.check, className].filter(Boolean).join(' ')}>
      <div className={styles.checkRow}>
        <input {...input} id={fieldId} type="checkbox" className={styles.checkbox} aria-invalid={error ? true : undefined} aria-describedby={error ? `${fieldId}-error` : undefined} />
        <label htmlFor={fieldId} className={styles.checkLabel}>
          {label}
        </label>
      </div>
      {error ? (
        <p id={`${fieldId}-error`} className={styles.error}>
          <Icon name="error" size="sm" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export type ISwitchProps = Omit<ComponentProps<'input'>, 'type' | 'className' | 'role'> & { label: ReactNode; className?: string };

export function Switch({ label, className, id, ...input }: ISwitchProps): ReactElement {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <div className={[styles.switchRow, className].filter(Boolean).join(' ')}>
      <label htmlFor={fieldId} className={styles.switchLabel}>
        {label}
      </label>
      <input {...input} id={fieldId} type="checkbox" role="switch" className={styles.switch} />
    </div>
  );
}
