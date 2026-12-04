/**
 * LAYER    features/<name>/components/<Thing>/<Thing>.tsx  (STRUCTURE)
 * ROLE     Pollution photos of a surf session (task 015, ADR 0010): lazy thumbnails, and for the owner a picker
 *          (JPEG / PNG / WebP up to 5 MB, compressed in the browser - location data never leaves the phone),
 *          progress, remove, and clear messages for 413 / 409 (limit, storage full) and bad files.
 * A11Y     The file input is a real <input type="file"> with a visible label styled as a button.
 */
import type { ReactElement } from 'react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import data from './SessionPhotos.data.json';
import styles from './SessionPhotos.module.css';
import { MAX_PHOTOS, useDeletePhoto, useSessionPhotos, useUploadPhoto } from '../../hooks/useSessionPhotos';
import { Banner } from '@/shared/components/Banner/Banner';
import { Icon } from '@/shared/components/Icon/Icon';
import { IconButton } from '@/shared/components/IconButton/IconButton';
import { Spinner } from '@/shared/components/Spinner/Spinner';
import { ApiError } from '@/shared/lib/apiError';
import { env } from '@/shared/lib/env';
import { PHOTO_INPUT_TYPES, PhotoInputError } from '@/shared/lib/imageCompression';

export interface ISessionPhotosProps {
  sessionId: string;
  /** Owner view: add and remove. */
  editable: boolean;
}

export function SessionPhotos({ sessionId, editable }: ISessionPhotosProps): ReactElement | null {
  const { t } = useTranslation();
  const inputId = useId();
  const photos = useSessionPhotos(sessionId);
  const upload = useUploadPhoto(sessionId);
  const remove = useDeletePhoto(sessionId);
  const items = photos.data ?? [];
  const error = upload.error ?? remove.error;
  const errorText = error instanceof PhotoInputError
    ? t(`${data.inputErrorKeyPrefix}${error.reason}`)
    : error instanceof ApiError
      ? t(`${data.apiErrorKeyPrefix}${error.code}`)
      : error
        ? t(`${data.apiErrorKeyPrefix}INTERNAL_ERROR`)
        : null;

  if (!editable && items.length === 0) return null;

  return (
    <div className={styles.photos}>
      <p className={styles.hint}>{t(data.hintKey)}</p>
      {photos.isPending ? <Spinner /> : null}
      {items.length > 0 ? (
        <ul role="list" className={styles.grid}>
          {items.map((photo, index) => (
            <li key={photo.id} className={styles.item}>
              <img className={styles.image} src={`${env.apiBaseUrl}${photo.url}`} alt={t(data.altKey, { index: index + 1 })} width={photo.width}
                height={photo.height} loading="lazy" decoding="async" />
              {editable ? (
                <IconButton className={styles.remove} icon="close" variant="filled" size="sm" label={t(data.removeKey, { index: index + 1 })}
                  disabled={remove.isPending} onClick={() => remove.mutate(photo.id)} />
              ) : null}
            </li>
          ))}
        </ul>
      ) : editable && !photos.isPending ? (
        <p className={styles.empty}>{t(data.emptyKey)}</p>
      ) : null}
      {editable ? (
        items.length < MAX_PHOTOS ? (
          <div className={styles.add}>
            <input
              id={inputId}
              className={styles.input}
              type="file"
              accept={PHOTO_INPUT_TYPES.join(',')}
              disabled={upload.isPending}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) upload.mutate(file);
              }}
            />
            <label htmlFor={inputId} className={styles.addButton} aria-disabled={upload.isPending}>
              <Icon name={upload.isPending ? 'refresh' : 'plus'} size="sm" />
              {upload.isPending ? t(data.uploadingKey) : t(data.addKey)}
            </label>
          </div>
        ) : (
          <p className={styles.empty}>{t(data.fullKey, { max: MAX_PHOTOS })}</p>
        )
      ) : null}
      {errorText ? <Banner tone="danger" role="alert">{errorText}</Banner> : null}
    </div>
  );
}
