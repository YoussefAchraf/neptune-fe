/**
 * LAYER    features/<name>/hooks
 * ROLE     Region text helpers: a translated label per region (FR - 64, ES (whole country)) and the parser of the
 *          admin's comma-separated input ("FR-64, ES-*").
 */
import { useTranslation } from 'react-i18next';
import type { IRegion } from '../api/organizationsApi';

const REGION_PATTERN = /^([A-Za-z]{2})-(\*|[A-Za-z0-9-]{1,10})$/;

/** null when any item is malformed; [] for an empty input. */
export function parseRegions(text: string): IRegion[] | null {
  const items = text.split(',').map((item) => item.trim()).filter(Boolean);
  const regions: IRegion[] = [];
  for (const item of items) {
    const match = REGION_PATTERN.exec(item);
    if (!match?.[1] || !match[2]) return null;
    regions.push({ countryCode: match[1].toUpperCase(), adminAreaCode: match[2].toUpperCase() });
  }
  return regions;
}

export function regionsToText(regions: readonly IRegion[]): string {
  return regions.map((region) => `${region.countryCode}-${region.adminAreaCode}`).join(', ');
}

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
