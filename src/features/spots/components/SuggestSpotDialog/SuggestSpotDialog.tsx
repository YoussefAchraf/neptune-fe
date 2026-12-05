/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE)
 * ROLE     "Suggest a spot" dialog (task 014, Q-010 b): name, town, country, admin area, position (picked on the
 *          map or typed), timezone, seabed and break type; the suggestion waits for a moderator of its region.
 *          Lists the user's previous suggestions with their status (pending / on the map / not accepted).
 * A11Y     Typing the coordinates is the keyboard alternative to picking on the map (WCAG 2.5.7).
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './SuggestSpotDialog.data.json';
import styles from './SuggestSpotDialog.module.css';
import { BREAK_TYPES, SEABEDS, timeZones, useSuggestSpotDialog } from './useSuggestSpotDialog';
import type { IPosition } from './useSuggestSpotDialog';
import { Badge } from '@/shared/components/Badge/Badge';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { Dialog } from '@/shared/components/Dialog/Dialog';
import { SelectField, TextField } from '@/shared/components/Field/Field';
import { toast } from '@/shared/lib/toast';
import type { Seabed, BreakType, SpotStatus } from '@/shared/types/spot';

export interface ISuggestSpotDialogProps {
  open: boolean;
  position: IPosition | null;
  onClose: () => void;
  /** Close the dialog and let the user click the map; it reopens with the clicked position. */
  onPickOnMap: () => void;
}

const STATUS_TONE: Record<SpotStatus, 'warning' | 'success' | 'danger'> = { pending: 'warning', verified: 'success', rejected: 'danger' };

export function SuggestSpotDialog({ open, position, onClose, onPickOnMap }: ISuggestSpotDialogProps): ReactElement {
  const { t } = useTranslation();
  const state = useSuggestSpotDialog(open, position);
  const { form, set, invalid, submit, mine } = state;
  const zones = timeZones(form.timezone);
  const invalidText = t(data.invalidKey);

  const send = (): void => {
    if (!state.submission) return;
    const name = state.submission.name;
    submit.mutate(state.submission, {
      onSuccess: () => {
        toast.success(t(data.sentKey, { name }));
        state.reset();
        onClose();
      },
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t(data.titleKey)}
      description={t(data.descriptionKey)}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t(data.cancelKey)}
          </Button>
          <Button variant="primary" icon="send" disabled={!state.submission} loading={submit.isPending} onClick={send}>
            {t(data.submitKey)}
          </Button>
        </>
      }
    >
      <form
        className={styles.form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <div className={styles.row}>
          <TextField label={t(data.nameKey)} value={form.name} maxLength={100} required onChange={(event) => set('name', event.target.value)} />
          <TextField label={t(data.cityKey)} value={form.city} maxLength={100} required onChange={(event) => set('city', event.target.value)} />
        </div>
        <div className={styles.row}>
          <TextField label={t(data.countryKey)} hint={t(data.countryHintKey)} value={form.countryCode} maxLength={2} required
            error={invalid.countryCode ? invalidText : undefined} onChange={(event) => set('countryCode', event.target.value)} />
          <TextField label={t(data.areaKey)} hint={t(data.areaHintKey)} value={form.adminAreaCode} maxLength={10} required
            error={invalid.adminAreaCode ? invalidText : undefined} onChange={(event) => set('adminAreaCode', event.target.value)} />
        </div>
        <div className={styles.row}>
          <TextField label={t(data.latKey)} inputMode="decimal" value={form.lat} required error={invalid.lat ? invalidText : undefined}
            onChange={(event) => set('lat', event.target.value)} />
          <TextField label={t(data.lngKey)} inputMode="decimal" value={form.lng} required error={invalid.lng ? invalidText : undefined}
            onChange={(event) => set('lng', event.target.value)} />
        </div>
        <div className={styles.pick}>
          <span className={styles.hint}>{t(data.positionHintKey)}</span>
          <Button variant="secondary" size="sm" icon="map" onClick={onPickOnMap}>
            {t(data.pickKey)}
          </Button>
        </div>
        <div className={styles.row}>
          <SelectField label={t(data.seabedKey)} value={form.seabed} onChange={(event) => set('seabed', event.target.value as Seabed)}>
            {SEABEDS.map((value) => (
              <option key={value} value={value}>
                {t(`${data.seabedKeyPrefix}${value}`)}
              </option>
            ))}
          </SelectField>
          <SelectField label={t(data.breakKey)} value={form.breakType} onChange={(event) => set('breakType', event.target.value as BreakType)}>
            {BREAK_TYPES.map((value) => (
              <option key={value} value={value}>
                {t(`${data.breakKeyPrefix}${value}`)}
              </option>
            ))}
          </SelectField>
        </div>
        <SelectField label={t(data.timezoneKey)} value={form.timezone} onChange={(event) => set('timezone', event.target.value)}>
          {zones.map((zone) => (
            <option key={zone} value={zone}>
              {zone}
            </option>
          ))}
        </SelectField>
        {submit.error ? <Banner tone="danger" role="alert">{t(`common:errors.${submit.error.code}`)}</Banner> : null}
      </form>
      {mine.data && mine.data.length > 0 ? (
        <section className={styles.mine} aria-labelledby="my-spot-suggestions">
          <h3 id="my-spot-suggestions" className={styles.mineTitle}>
            {t(data.mineTitleKey)}
          </h3>
          <ul role="list" className={styles.mineList}>
            {mine.data.map((spot) => (
              <li key={spot.id} className={styles.mineItem}>
                <span>
                  {spot.name}, {spot.city}
                </span>
                <Badge tone={STATUS_TONE[spot.status]}>{t(`${data.statusKeyPrefix}${spot.status}`)}</Badge>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </Dialog>
  );
}
