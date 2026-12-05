/**
 * LAYER    features/<name>/api
 * ROLE     Query keys and options of the organizations feature.
 */
import { queryOptions } from '@tanstack/react-query';
import { organizationsApi } from './organizationsApi';

export const organizationKeys = {
  all: () => ['organizations'] as const,
  adminList: () => ['organizations', 'admin'] as const,
  detail: (slug: string) => ['organizations', slug] as const,
  members: (slug: string) => ['organizations', slug, 'members'] as const,
  analytics: (slug: string) => ['organizations', slug, 'analytics'] as const,
  billing: (slug: string) => ['organizations', slug, 'billing'] as const,
};

export const organizationQueries = {
  adminList: () => queryOptions({ queryKey: organizationKeys.adminList(), queryFn: () => organizationsApi.list(), staleTime: 30_000 }),
  detail: (slug: string) => queryOptions({ queryKey: organizationKeys.detail(slug), queryFn: () => organizationsApi.get(slug), staleTime: 60_000 }),
  members: (slug: string) => queryOptions({ queryKey: organizationKeys.members(slug), queryFn: () => organizationsApi.members(slug), staleTime: 30_000 }),
};
