/**
 * LAYER    features/<name>/hooks
 * ROLE     Runs the export and hands the file to the browser (object URL + temporary anchor).
 */
import { useMutation } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import { exportsApi } from '../api/exportsApi';
import type { ApiError } from '@/shared/lib/apiError';

export interface IExportRange {
  from: string;
  to: string;
}

export function useExportSessions(): UseMutationResult<void, ApiError, IExportRange> {
  return useMutation<void, ApiError, IExportRange>({
    mutationFn: async ({ from, to }) => {
      const blob = await exportsApi.surfSessionsCsv(from, to);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `neptune-surf-sessions_${from}_${to}.csv`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    },
  });
}
