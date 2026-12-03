/**
 * LAYER    shared/components
 * ROLE     Search combobox (UI-DESIGN 5, ARIA 1.2 pattern): the caller owns the text and the (async) options;
 *          arrows move the active option, Enter picks it, Esc closes. The matched part of each option is
 *          highlighted. Used by the map search and the logger spot picker.
 */
import type { KeyboardEvent, ReactElement, ReactNode } from 'react';
import { useId, useState } from 'react';
import styles from './Combobox.module.css';
import { Icon } from '../Icon/Icon';

export interface IComboboxOption {
  id: string;
  label: string;
  description?: string;
}

export interface IComboboxProps {
  label: string;
  hideLabel?: boolean;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly IComboboxOption[];
  onSelect: (option: IComboboxOption) => void;
  placeholder?: string;
  /** Text shown in the list while loading, when empty, or a hint (e.g. "type 2 letters"). */
  status?: ReactNode;
  error?: string;
  variant?: 'field' | 'floating';
  id?: string;
}

function Highlight({ text, query }: { text: string; query: string }): ReactElement {
  const index = query.trim() ? text.toLocaleLowerCase().indexOf(query.trim().toLocaleLowerCase()) : -1;
  if (index < 0) return <>{text}</>;
  const end = index + query.trim().length;
  return (
    <>
      {text.slice(0, index)}
      <mark className={styles.mark}>{text.slice(index, end)}</mark>
      {text.slice(end)}
    </>
  );
}

export function Combobox({ label, hideLabel = false, value, onValueChange, options, onSelect, placeholder, status, error, variant = 'field', id }: IComboboxProps): ReactElement {
  const autoId = useId();
  const inputId = id ?? autoId;
  const listId = `${inputId}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const showList = open && (options.length > 0 || status !== undefined);

  const choose = (option: IComboboxOption): void => {
    onSelect(option);
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(options.length - 1, index + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => Math.max(0, index - 1));
    } else if (event.key === 'Enter' && open && active >= 0) {
      event.preventDefault();
      const option = options[active];
      if (option) choose(option);
    } else if (event.key === 'Escape') {
      if (open) {
        event.preventDefault();
        setOpen(false);
      } else onValueChange('');
    }
  };

  return (
    <div className={[styles.combobox, styles[variant]].join(' ')}>
      <label htmlFor={inputId} className={hideLabel ? styles.visuallyHidden : styles.label}>
        {label}
      </label>
      <div className={styles.control}>
        <Icon name="search" size="sm" className={styles.searchIcon} />
        <input
          id={inputId}
          className={styles.input}
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          aria-autocomplete="list"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : undefined}
          placeholder={placeholder}
          value={value}
          onChange={(event) => {
            onValueChange(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
        />
      </div>
      <ul id={listId} role="listbox" aria-label={label} className={styles.list} hidden={!showList}>
        {options.map((option, index) => (
          <li
            key={option.id}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={index === active}
            className={styles.option}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => choose(option)}
          >
            <Icon name="spot" size="sm" className={styles.optionIcon} />
            <span className={styles.optionText}>
              <span className={styles.optionLabel}>
                <Highlight text={option.label} query={value} />
              </span>
              {option.description ? <span className={styles.optionDescription}>{option.description}</span> : null}
            </span>
          </li>
        ))}
        {options.length === 0 && status !== undefined ? (
          <li className={styles.status} role="presentation">
            {status}
          </li>
        ) : null}
      </ul>
      {error ? (
        <p id={`${inputId}-error`} className={styles.error}>
          <Icon name="error" size="sm" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
