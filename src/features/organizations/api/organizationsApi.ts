/**
 * LAYER    features/<name>/api
 * ROLE     Organizations endpoints (et-be docs/features/organizations.md, contracts/openapi/organizations.yaml):
 *          super admin management, the organization shell, members, invites and invite acceptance.
 */
import { apiClient } from '@/shared/lib/apiClient';
import type { ICurrentUser, IUserEnvelope, OrgRole } from '@/shared/types/user';

export const PLANS = ['ngo_free', 'pro', 'enterprise'] as const;
export type Plan = (typeof PLANS)[number];
export type SubscriptionStatus = 'none' | 'trialing' | 'active' | 'past_due' | 'canceled';
export const ORG_ROLES: readonly OrgRole[] = ['analyst', 'admin'];

export interface IRegion {
  countryCode: string;
  adminAreaCode: string;
}

export interface IOrganization {
  id: string;
  name: string;
  slug: string;
  plan: Plan;
  subscriptionStatus: SubscriptionStatus;
  createdAt: string;
}

export interface ISeats {
  used: number;
  limit: number;
}

export interface IOrganizationSummary extends IOrganization {
  regions: IRegion[];
  seats: ISeats;
}

export interface IOrganizationDetails extends IOrganizationSummary {
  myRole: OrgRole | null;
  canManage: boolean;
}

export interface IMember {
  userId: string;
  displayName: string;
  email: string;
  orgRole: OrgRole;
  createdAt: string;
}

export interface IInvite {
  id: string;
  email: string;
  orgRole: OrgRole;
  expiresAt: string;
  createdAt: string;
}

export interface IMembers {
  members: IMember[];
  invites: IInvite[];
}

export interface ICreateOrganization {
  name: string;
  slug: string;
  plan: Plan;
  regions: IRegion[];
}

const base = (slug: string): string => `/v1/orgs/${encodeURIComponent(slug)}`;

export const organizationsApi = {
  async list(): Promise<IOrganizationSummary[]> {
    const { data } = await apiClient.get<{ items: IOrganizationSummary[] }>('/v1/admin/organizations');
    return data.items;
  },

  async create(body: ICreateOrganization): Promise<IOrganization> {
    const { data } = await apiClient.post<{ organization: IOrganization }>('/v1/admin/organizations', body);
    return data.organization;
  },

  async setRegions(slug: string, regions: IRegion[]): Promise<IRegion[]> {
    const { data } = await apiClient.put<{ regions: IRegion[] }>(`/v1/admin/organizations/${encodeURIComponent(slug)}/regions`, { regions });
    return data.regions;
  },

  async get(slug: string): Promise<IOrganizationDetails> {
    const { data } = await apiClient.get<{ organization: IOrganizationDetails }>(base(slug));
    return data.organization;
  },

  async members(slug: string): Promise<IMembers> {
    const { data } = await apiClient.get<IMembers>(`${base(slug)}/members`);
    return data;
  },

  async changeRole(slug: string, userId: string, orgRole: OrgRole): Promise<IMember> {
    const { data } = await apiClient.patch<{ member: IMember }>(`${base(slug)}/members/${encodeURIComponent(userId)}`, { orgRole });
    return data.member;
  },

  async removeMember(slug: string, userId: string): Promise<void> {
    await apiClient.delete(`${base(slug)}/members/${encodeURIComponent(userId)}`);
  },

  async invite(slug: string, body: { email: string; orgRole: OrgRole; locale: 'fr' | 'en' }): Promise<IInvite> {
    const { data } = await apiClient.post<{ invite: IInvite }>(`${base(slug)}/invites`, body);
    return data.invite;
  },

  async revokeInvite(slug: string, inviteId: string): Promise<void> {
    await apiClient.delete(`${base(slug)}/invites/${encodeURIComponent(inviteId)}`);
  },

  async acceptInvite(token: string): Promise<ICurrentUser> {
    const { data } = await apiClient.post<IUserEnvelope>('/v1/org-invites/accept', { token });
    return data.user;
  },
};
