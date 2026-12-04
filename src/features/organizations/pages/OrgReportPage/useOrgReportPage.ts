/**
 * LAYER    features/<name>/pages/<Thing>Page/use<Thing>Page.ts  (page LOGIC)
 * ROLE     Advocacy report (task 023): the year (kept in ?year= so a link opens the same report, defaults to
 *          the current UTC year, 2020 at the earliest like the API), the selectable years and the report query.
 */
import type { UseQueryResult } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import type { IAdvocacyReport } from '../../api/analyticsApi';
import { useAdvocacyReport } from '../../hooks/useOrgAnalytics';
import type { ApiError } from '@/shared/lib/apiError';

export const FIRST_REPORT_YEAR = 2020;

export function reportYears(now: Date): number[] {
  const last = now.getUTCFullYear();
  return Array.from({ length: Math.max(1, last - FIRST_REPORT_YEAR + 1) }, (_, index) => last - index);
}

export function useOrgReportPage(orgSlug: string): { year: number; years: number[]; setYear: (year: number) => void; report: UseQueryResult<IAdvocacyReport, ApiError> } {
  const [params, setParams] = useSearchParams();
  const years = reportYears(new Date());
  const asked = Number(params.get('year'));
  const year = years.includes(asked) ? asked : (years[0] ?? FIRST_REPORT_YEAR);
  const report = useAdvocacyReport(orgSlug, year);
  return { year, years, setYear: (next) => setParams({ year: String(next) }, { replace: true }), report };
}
