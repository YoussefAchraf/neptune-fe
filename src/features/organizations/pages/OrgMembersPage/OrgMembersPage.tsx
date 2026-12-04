/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     /org/:orgSlug/members (task 010): every member reads the list; admins (and super admins) change roles,
 *          remove members, invite by email and revoke pending invites; any member can leave. The API keeps
 *          at least one admin (409) and enforces seats (SEAT_LIMIT_REACHED) - both shown as messages.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './OrgMembersPage.data.json';
import styles from './OrgMembersPage.module.css';
import { useOrgMembersPage } from './useOrgMembersPage';
import { ORG_ROLES } from '../../api/organizationsApi';
import { Banner } from '@/shared/components/Banner/Banner';
import { Button } from '@/shared/components/Button/Button';
import { SectionCard } from '@/shared/components/Card/Card';
import { Dialog } from '@/shared/components/Dialog/Dialog';
import { SelectField, TextField } from '@/shared/components/Field/Field';
import { Spinner } from '@/shared/components/Spinner/Spinner';
import { ErrorState } from '@/shared/components/States/States';
import { formatDate } from '@/shared/lib/format';
import { toast } from '@/shared/lib/toast';
import type { OrgRole } from '@/shared/types/user';

export default function OrgMembersPage(): ReactElement {
  const { t, i18n } = useTranslation();
  const page = useOrgMembersPage();
  const { members, organization, me } = page;
  if (members.isPending || !organization.data) return <Spinner />;
  if (members.error) return <ErrorState error={members.error} onRetry={() => void members.refetch()} />;
  const canManage = organization.data.canManage;
  const mutationError = page.changeRole.error ?? page.remove.error ?? page.revoke.error;
  const leaving = page.removing?.userId === me?.id;

  return (
    <div className={styles.page}>
      <SectionCard title={t(data.membersTitleKey)}>
        {mutationError ? <Banner tone="danger" role="alert">{t(`common:errors.${mutationError.code}`)}</Banner> : null}
        <ul className={styles.list} aria-label={t(data.listLabelKey)}>
          {members.data.members.map((member) => {
            const self = member.userId === me?.id;
            return (
              <li key={member.userId} className={styles.row}>
                <div className={styles.who}>
                  <span className={styles.name}>
                    {member.displayName}
                    {self ? ` (${t(data.youKey)})` : ''}
                  </span>
                  <span className={styles.meta}>
                    {member.email} - {t(data.joinedKey, { date: formatDate(member.createdAt, i18n.language) })}
                  </span>
                </div>
                <div className={styles.actions}>
                  {canManage ? (
                    <SelectField
                      label={t(data.roleLabelKey, { name: member.displayName })}
                      value={member.orgRole}
                      onChange={(event) =>
                        page.changeRole.mutate(
                          { userId: member.userId, orgRole: event.target.value as OrgRole },
                          { onSuccess: () => toast.success(t(data.roleChangedKey)) },
                        )
                      }
                    >
                      {ORG_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {t(`${data.roleKeyPrefix}${role}`)}
                        </option>
                      ))}
                    </SelectField>
                  ) : (
                    <span className={styles.meta}>{t(`${data.roleKeyPrefix}${member.orgRole}`)}</span>
                  )}
                  {canManage || self ? (
                    <Button variant="ghost" size="sm" onClick={() => page.setRemoving(member)}>
                      {self ? t(data.leaveKey) : t(data.removeKey)}
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </SectionCard>

      {canManage ? (
        <SectionCard title={t(data.inviteTitleKey)} description={t(data.inviteTextKey)}>
          <form
            className={styles.form}
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              page.setEmailTouched(true);
              if (!page.emailValid) return;
              const email = page.email.trim();
              page.invite.mutate(
                { email, orgRole: page.role, locale: page.locale },
                {
                  onSuccess: () => {
                    toast.success(t(data.sentKey, { email }));
                    page.setEmail('');
                    page.setEmailTouched(false);
                  },
                },
              );
            }}
          >
            <div className={styles.formRow}>
              <TextField
                type="email"
                autoComplete="off"
                label={t(data.emailKey)}
                value={page.email}
                onChange={(event) => page.setEmail(event.target.value)}
                onBlur={() => page.setEmailTouched(true)}
                error={page.emailTouched && !page.emailValid ? t(data.emailErrorKey) : undefined}
              />
              <SelectField label={t(data.roleKey)} value={page.role} onChange={(event) => page.setRole(event.target.value as OrgRole)}>
                {ORG_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {t(`${data.roleKeyPrefix}${role}`)}
                  </option>
                ))}
              </SelectField>
            </div>
            {page.invite.error ? <Banner tone="danger" role="alert">{t(`common:errors.${page.invite.error.code}`)}</Banner> : null}
            <div className={styles.actions}>
              <Button type="submit" variant="primary" icon="mail" loading={page.invite.isPending}>
                {t(data.submitKey)}
              </Button>
            </div>
          </form>
          <h3>{t(data.pendingTitleKey)}</h3>
          {members.data.invites.length === 0 ? (
            <p className={styles.meta}>{t(data.pendingEmptyKey)}</p>
          ) : (
            <ul className={styles.list} aria-label={t(data.pendingTitleKey)}>
              {members.data.invites.map((invite) => (
                <li key={invite.id} className={styles.row}>
                  <div className={styles.who}>
                    <span className={styles.name}>{invite.email}</span>
                    <span className={styles.meta}>
                      {t(`${data.roleKeyPrefix}${invite.orgRole}`)} - {t(data.expiresKey, { date: formatDate(invite.expiresAt, i18n.language) })}
                    </span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => page.revoke.mutate(invite.id, { onSuccess: () => toast.success(t(data.revokedKey)) })}>
                    {t(data.revokeKey)}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      ) : null}

      <Dialog
        open={page.removing !== null}
        onClose={() => page.setRemoving(null)}
        title={leaving ? t(data.leaveTitleKey) : t(data.removeTitleKey, { name: page.removing?.displayName ?? '' })}
        description={leaving ? t(data.leaveTextKey) : t(data.removeTextKey)}
        tone="danger"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => page.setRemoving(null)}>
              {t(data.cancelKey)}
            </Button>
            <Button
              variant="danger"
              loading={page.remove.isPending}
              onClick={() => {
                const target = page.removing;
                if (!target) return;
                page.remove.mutate(target.userId, {
                  onSuccess: () => {
                    page.setRemoving(null);
                    toast.success(t(data.removedKey));
                  },
                  onError: () => page.setRemoving(null),
                });
              }}
            >
              {leaving ? t(data.confirmLeaveKey) : t(data.confirmRemoveKey)}
            </Button>
          </>
        }
      />
    </div>
  );
}
