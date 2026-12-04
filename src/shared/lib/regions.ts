/**
 * LAYER    shared/lib
 * ROLE     Region text helpers shared by organizations (task 010) and moderators (task 014): the parser of the
 *          comma-separated input ("FR-64, ES-*") and its inverse. `*` = the whole country.
 */
export interface IRegion {
  countryCode: string;
  adminAreaCode: string;
}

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
