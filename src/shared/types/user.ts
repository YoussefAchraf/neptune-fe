/**
 * LAYER    shared/types
 * ROLE     The signed-in user as the backend returns it (contracts/openapi/auth.yaml 2.0.0 `User`, inside
 *          `UserEnvelope` for login and whoami). Shared because several features read it (header, guards,
 *          later sessions and organizations).
 * RULES    Mirror the contract exactly; change only with a contract version bump.
 */
export const PLATFORM_ROLES = ['waterman', 'moderator', 'super_admin'] as const;
export type PlatformRole = (typeof PLATFORM_ROLES)[number];

export type OrgRole = 'analyst' | 'admin';

export type WaterSport = 'surf' | 'bodyboard' | 'kitesurf' | 'windsurf' | 'sup' | 'swim' | 'other';

export interface IOrganizationMembership {
  id: string;
  slug: string;
  name: string;
  orgRole: OrgRole;
}

export interface ICurrentUser {
  id: string;
  email: string;
  displayName: string;
  platformRole: PlatformRole;
  status: 'active' | 'disabled';
  emailVerified: boolean;
  healthConsent: boolean;
  preferredSport: WaterSport | null;
  homeRegion: string | null;
  organization: IOrganizationMembership | null;
  createdAt: string;
}

export interface IUserEnvelope {
  user: ICurrentUser;
}
