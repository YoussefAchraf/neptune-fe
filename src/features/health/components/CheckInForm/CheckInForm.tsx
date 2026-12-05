/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE)
 * ROLE     One health check-in (task 009): "How did you feel after your session at <spot> on <date>?" with
 *          symptom chips; "No symptoms" is exclusive (selecting it clears the others and vice versa).
 * A11Y     The chips are a fieldset with a legend (ChipGroup); errors are announced (role=alert).
 */
import type { ReactElement } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import data from './CheckInForm.data.json';
import styles from './CheckInForm.module.css';
import { SYMPTOMS } from '../../api/healthApi';
import type { IPendingCheckIn, Symptom } from '../../api/healthApi';
import { useSubmitCheckIn } from '../../hooks/useHealth';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { ChipGroup } from '@/shared/components/ChoiceGroup/ChoiceGroup';
import { formatDate } from '@/shared/lib/format';
import { toast } from '@/shared/lib/toast';

/** `none` excludes every other symptom: the last click wins. */
export function nextSymptoms(previous: readonly Symptom[], next: Symptom[]): Symptom[] {
  const added = next.find((symptom) => !previous.includes(symptom));
  if (added === 'none') return ['none'];
  return next.filter((symptom) => symptom !== 'none');
}

export function CheckInForm({ item }: { item: IPendingCheckIn }): ReactElement {
  const { t, i18n } = useTranslation();
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const submit = useSubmitCheckIn();
  const options = SYMPTOMS.map((value) => ({ value, label: t(`${data.symptomKeyPrefix}${value}`) }));

  const send = (): void => {
    submit.mutate({ surfSessionId: item.surfSessionId, symptoms }, { onSuccess: () => toast.success(t(data.thanksKey)) });
  };

  return (
    <form className={styles.form} onSubmit={(event) => { event.preventDefault(); send(); }}>
      <ChipGroup
        name={`symptoms-${item.surfSessionId}`}
        legend={t(data.questionKey, { spot: item.spotName, date: formatDate(item.endedAt, i18n.language) })}
        hint={t(data.hintKey)}
        values={symptoms}
        options={options}
        onChange={(next) => setSymptoms(nextSymptoms(symptoms, next))}
      />
      {submit.error ? (
        <Banner tone="danger" role="alert">
          {t(`common:errors.${submit.error.code}`)}
        </Banner>
      ) : null}
      <div className={styles.actions}>
        <Button type="submit" variant="primary" disabled={symptoms.length === 0} loading={submit.isPending}>
          {t(data.submitKey)}
        </Button>
      </div>
    </form>
  );
}
