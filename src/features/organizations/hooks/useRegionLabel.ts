/**
 * LAYER    features/<name>/hooks
 * ROLE     Region text helpers: a translated label per region (FR - 64, ES (whole country)) and the parser of the
 *          admin's comma-separated input ("FR-64, ES-*").
 */
import { useTranslation } from 'react-i18next';
import type { IRegion } from '../api/organizationsApi';

export { parseRegions, regionsToText } from '@/shared/lib/regions';

export function useRegionLabel(): (regions: readonly IRegion[], plan: string) => string {
  const { t } = useTranslation();
  return (regions, plan) => {
    if (plan === 'ngo_free' || regions.length === 0) return t('organizations:regions.all');
    return regions
      .map((region) =>
        region.adminAreaCode === '*'
          ? t('organizations:regions.wholeCountry', { country: region.countryCode })
          : t('organizations:regions.area', { country: region.countryCode, area: region.adminAreaCode }),
      )
      .join(', ');
  };
}
