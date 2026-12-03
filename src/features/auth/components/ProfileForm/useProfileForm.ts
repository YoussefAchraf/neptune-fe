/**
 * LAYER    features/<name>/components/<Thing>/use<Thing>.ts  (component LOGIC)
 * ROLE     Profile form: only changed fields are sent (PATCH /v1/account); the saved user refreshes the
 *          session cache and resets the form, so the save bar disappears.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { profileSchema } from '../../accountSchemas';
import type { ProfileFormValues } from '../../accountSchemas';
import type { IUpdateProfileRequest } from '../../api/accountApi';
import { errorKey } from '../../authErrors';
import { useUpdateProfile } from '../../hooks/useAccount';
import { toast } from '@/shared/lib/toast';
import type { ICurrentUser, WaterSport } from '@/shared/types/user';

export interface IProfileFormState {
  form: UseFormReturn<ProfileFormValues>;
  onSubmit: () => Promise<void>;
  serverErrorKey: string | undefined;
  dirty: boolean;
  discard: () => void;
}

function valuesOf(user: ICurrentUser): ProfileFormValues {
  return { displayName: user.displayName, preferredSport: user.preferredSport ?? '', homeRegion: user.homeRegion ?? '' };
}

export function useProfileForm(user: ICurrentUser, savedMessageKey: string): IProfileFormState {
  const { t } = useTranslation();
  const form = useForm<ProfileFormValues>({ resolver: zodResolver(profileSchema), defaultValues: valuesOf(user) });
  const update = useUpdateProfile();

  const onSubmit = form.handleSubmit(async (values) => {
    const body: IUpdateProfileRequest = {};
    const dirty = form.formState.dirtyFields;
    if (dirty.displayName) body.displayName = values.displayName.trim();
    if (dirty.preferredSport) body.preferredSport = values.preferredSport === '' ? null : (values.preferredSport as WaterSport);
    if (dirty.homeRegion) body.homeRegion = values.homeRegion.trim() === '' ? null : values.homeRegion.trim();
    if (!Object.keys(body).length) return;
    try {
      const saved = await update.mutateAsync(body);
      form.reset(valuesOf(saved));
      toast.success(t(savedMessageKey));
    } catch {
      // banner
    }
  });

  return {
    form,
    onSubmit,
    serverErrorKey: errorKey(update.error),
    dirty: form.formState.isDirty,
    discard: () => form.reset(valuesOf(user)),
  };
}
