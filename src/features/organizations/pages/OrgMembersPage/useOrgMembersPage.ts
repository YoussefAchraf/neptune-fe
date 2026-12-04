/**
 * LAYER    features/<name>/pages/<Thing>Page/use<Thing>Page.ts  (BEHAVIOR)
 * ROLE     State of /org/:orgSlug/members: data, the invite form, and the member pending removal (dialog).
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import type { IMember } from '../../api/organizationsApi';
import { useChangeRole, useInvite, useMembers, useOrganization, useRemoveMember, useRevokeInvite } from '../../hooks/useOrganizations';
import { useSessionUser } from '@/shared/hooks/useSessionUser';
import type { ICurrentUser, OrgRole } from '@/shared/types/user';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface IOrgMembersPage {
  organization: ReturnType<typeof useOrganization>;
  members: ReturnType<typeof useMembers>;
  me: ICurrentUser | null;
  changeRole: ReturnType<typeof useChangeRole>;
  remove: ReturnType<typeof useRemoveMember>;
  invite: ReturnType<typeof useInvite>;
  revoke: ReturnType<typeof useRevokeInvite>;
  email: string;
  setEmail: (value: string) => void;
  role: OrgRole;
  setRole: (value: OrgRole) => void;
  emailValid: boolean;
  emailTouched: boolean;
  setEmailTouched: (value: boolean) => void;
  removing: IMember | null;
  setRemoving: (member: IMember | null) => void;
  locale: 'fr' | 'en';
}

export function useOrgMembersPage(): IOrgMembersPage {
  const { i18n } = useTranslation();
  const { orgSlug = '' } = useParams();
  const organization = useOrganization(orgSlug);
  const members = useMembers(orgSlug);
  const me = useSessionUser();
  const changeRole = useChangeRole(orgSlug);
  const remove = useRemoveMember(orgSlug);
  const invite = useInvite(orgSlug);
  const revoke = useRevokeInvite(orgSlug);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<OrgRole>('analyst');
  const [emailTouched, setEmailTouched] = useState(false);
  const [removing, setRemoving] = useState<IMember | null>(null);
  const emailValid = EMAIL_PATTERN.test(email.trim());

  return {
    organization,
    members,
    me,
    changeRole,
    remove,
    invite,
    revoke,
    email,
    setEmail,
    role,
    setRole,
    emailValid,
    emailTouched,
    setEmailTouched,
    removing,
    setRemoving,
    locale: (i18n.language.startsWith('fr') ? 'fr' : 'en') as 'fr' | 'en',
  };
}
