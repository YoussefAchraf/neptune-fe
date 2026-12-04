/**
 * LAYER    features/<name>/hooks
 * ROLE     Organization dashboard data (task 011): one query per block, keyed by organization + range + spot
 *          (blocks load and fail independently), and the export download (object URL + temporary anchor); the
 *          yearly advocacy report (task 023).
 */
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { analyticsApi } from '../api/analyticsApi';
import type { ExportFormat, IAdvocacyReport, IAnalyticsRange, IAnalyticsSummary, ICountByKey, IHealthAnalytics, IMonthAggregate, ISpotAggregate } from '../api/analyticsApi';
import { organizationKeys } from '../api/organizationsQueries';
import type { ApiError } from '@/shared/lib/apiError';

function useSection<T>(slug: string, name: string, range: IAnalyticsRange, fetcher: (slug: string, range: IAnalyticsRange) => Promise<T>, enabled: boolean): UseQueryResult<T, ApiError> {
  return useQuery({
    queryKey: [...organizationKeys.analytics(slug), name, range.from, range.to, range.spotId ?? null],
    queryFn: () => fetcher(slug, range),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
    enabled,
  }) as UseQueryResult<T, ApiError>;
}

export interface IOrgAnalytics {
  summary: UseQueryResult<IAnalyticsSummary, ApiError>;
  spots: UseQueryResult<ISpotAggregate[], ApiError>;
  months: UseQueryResult<IMonthAggregate[], ApiError>;
  products: UseQueryResult<ICountByKey[], ApiError>;
  pollution: UseQueryResult<{ levels: ICountByKey[]; types: ICountByKey[] }, ApiError>;
  health: UseQueryResult<IHealthAnalytics, ApiError>;
}

export function useOrgAnalytics(slug: string, range: IAnalyticsRange, enabled = true): IOrgAnalytics {
  return {
    summary: useSection(slug, 'summary', range, analyticsApi.summary, enabled),
    spots: useSection(slug, 'spots', range, analyticsApi.spots, enabled),
    months: useSection(slug, 'exposure-by-month', range, analyticsApi.exposureByMonth, enabled),
    products: useSection(slug, 'products', range, analyticsApi.products, enabled),
    pollution: useSection(slug, 'pollution', range, analyticsApi.pollution, enabled),
    health: useSection(slug, 'health', range, analyticsApi.health, enabled),
  };
}

export function useAdvocacyReport(slug: string, year: number): UseQueryResult<IAdvocacyReport, ApiError> {
  return useQuery({ queryKey: [...organizationKeys.analytics(slug), 'advocacy', year], queryFn: () => analyticsApi.advocacy(slug, year), staleTime: 300_000, placeholderData: keepPreviousData }) as UseQueryResult<IAdvocacyReport, ApiError>;
}

export interface IExportRequest {
  format: ExportFormat;
  range: IAnalyticsRange;
}

export function useOrgExport(slug: string): UseMutationResult<void, ApiError, IExportRequest> {
  return useMutation<void, ApiError, IExportRequest>({
    mutationFn: async ({ format, range }) => {
      const blob = await analyticsApi.exportSessions(slug, format, range);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${slug}-surf-sessions_${range.from}_${range.to}.${format}`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    },
  });
}

/** The spots block without the spot filter (same cache entry as the unfiltered dashboard): the spot picker. */
export function useOrgSpotOptions(slug: string, range: IAnalyticsRange, enabled: boolean): UseQueryResult<ISpotAggregate[], ApiError> {
  return useSection(slug, 'spots', { from: range.from, to: range.to }, analyticsApi.spots, enabled);
}
