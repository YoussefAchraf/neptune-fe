/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE)
 * ROLE     Account > Profile (UI-DESIGN 6.8): avatar, display name, preferred sport chips, home region;
 *          a save bar slides up while there are unsaved changes.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './ProfileForm.data.json';
import styles from './ProfileForm.module.css';
import { useProfileForm } from './useProfileForm';
import { Avatar } from '@/shared/components/Avatar/Avatar';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { SegmentedControl } from '@/shared/components/ChoiceGroup/ChoiceGroup';
import type { IChoiceOption } from '@/shared/components/ChoiceGroup/ChoiceGroup';
import { TextField } from '@/shared/components/Field/Field';
import type { ICurrentUser } from '@/shared/types/user';

type SportValue = 'surf' | 'bodyboard' | 'kitesurf' | 'windsurf' | 'sup' | 'swim' | 'other' | '';

export function ProfileForm({ user }: { user: ICurrentUser }): ReactElement {
  const { t } = useTranslation();
  const { form, onSubmit, serverErrorKey, dirty, discard } = useProfileForm(user, data.savedKey);
  const err = (key: string | undefined): string | undefined => (key ? t(key) : undefined);
  const sportOptions: IChoiceOption<SportValue>[] = data.sports.map((sport) => ({ value: sport.value as SportValue, label: t(sport.labelKey) }));
  const sport = form.watch('preferredSport');

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <div className={styles.identity}>
        <Avatar name={form.watch('displayName') || user.displayName} seed={user.id} size="lg" />
        <div className={styles.identityText}>
          <p className={styles.name}>{user.displayName}</p>
          <p className={styles.email}>{user.email}</p>
        </div>
      </div>
      {serverErrorKey ? (
        <Banner tone="danger" role="alert">
          {t(serverErrorKey)}
        </Banner>
      ) : null}
      <TextField {...form.register('displayName')} label={t(data.nameKey)} autoComplete="nickname" maxLength={50} error={err(form.formState.errors.displayName?.message)} />
      <TextField label={t(data.emailKey)} value={user.email} readOnly hint={t(data.emailHintKey)} />
      <div className={styles.sports}>
        <SegmentedControl
          legend={t(data.sportKey)}
          name="preferredSport"
          value={sport}
          options={sportOptions}
          onChange={(value) => form.setValue('preferredSport', value, { shouldDirty: true })}
          className={styles.sportControl}
        />
      </div>
      <TextField {...form.register('homeRegion')} label={t(data.regionKey)} hint={t(data.regionHintKey)} maxLength={100} autoComplete="address-level1" error={err(form.formState.errors.homeRegion?.message)} />
      <div className={dirty ? `${styles.saveBar} ${styles.saveBarVisible}` : styles.saveBar} inert={!dirty}>
        <p className={styles.unsaved}>{t(data.unsavedKey)}</p>
        <div className={styles.saveActions}>
          <Button variant="ghost" onClick={discard}>
            {t(data.resetKey)}
          </Button>
          <Button type="submit" loading={form.formState.isSubmitting}>
            {t(data.saveKey)}
          </Button>
        </div>
      </div>
    </form>
  );
}
