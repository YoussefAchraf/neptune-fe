/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     Account (UI-DESIGN 6.8): tabs Profile | Security | Preferences | Your data (GDPR, task 013), synced with ?tab= so a tab can be
 *          linked and survives a reload. Other features add tabs through `extraTabs` (composed in routes/, since
 *          features never import each other): Health (009). Behind ProtectedRoute: the user is known.
 */
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import data from './AccountPage.data.json';
import styles from './AccountPage.module.css';
import { AccountDataPanel } from '../../components/AccountDataPanel/AccountDataPanel';
import { ChangePasswordForm } from '../../components/ChangePasswordForm/ChangePasswordForm';
import { ProfileForm } from '../../components/ProfileForm/ProfileForm';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import { Banner } from '@/shared/components/Banner/Banner';
import { SectionCard } from '@/shared/components/Card/Card';
import type { IconName } from '@/shared/components/Icon/Icon';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { LanguageSwitch, SunModeToggle, ThemeSwitch } from '@/shared/components/Preferences/Preferences';
import { Spinner } from '@/shared/components/Spinner/Spinner';
import { Tabs } from '@/shared/components/Tabs/Tabs';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

export interface IAccountExtraTab {
  id: string;
  label: string;
  icon: IconName;
  title: string;
  description?: string;
  content: ReactNode;
}

export default function AccountPage({ extraTabs = [] }: { extraTabs?: IAccountExtraTab[] }): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  const { data: user } = useCurrentUser();
  const [params, setParams] = useSearchParams();
  const tabs = [
    ...data.tabs.map((item) => ({ id: item.id, label: t(item.labelKey), icon: item.icon as IconName })),
    ...extraTabs.map(({ id, label, icon }) => ({ id, label, icon })),
  ];
  const requested = params.get('tab');
  const tab = requested && tabs.some((item) => item.id === requested) ? requested : 'profile';
  const extra = extraTabs.find((item) => item.id === tab);

  return (
    <div className={styles.page}>
      <PageHeader titleRef={titleRef} title={t(data.titleKey)} description={t(data.descriptionKey)} />
      {!user ? (
        <Spinner />
      ) : (
        <Tabs label={t(data.tabsLabelKey)} tabs={tabs} selected={tab} onSelect={(id) => setParams({ tab: id }, { replace: true })} orientation="responsive">
          {tab === 'profile' ? (
            <SectionCard title={t(data.profileTitleKey)} description={t(data.profileTextKey)}>
              <ProfileForm user={user} />
            </SectionCard>
          ) : null}
          {tab === 'security' ? (
            <SectionCard title={t(data.securityTitleKey)} description={t(data.securityTextKey)}>
              <ChangePasswordForm />
            </SectionCard>
          ) : null}
          {tab === 'preferences' ? (
            <div className={styles.stack}>
              <SectionCard title={t(data.prefsTitleKey)} description={t(data.prefsTextKey)}>
                <div className={styles.prefs}>
                  <ThemeSwitch />
                  <div className={styles.sun}>
                    <SunModeToggle />
                    <p className={styles.hint}>{t(data.sunHintKey)}</p>
                  </div>
                  <LanguageSwitch />
                </div>
              </SectionCard>
              <Banner tone="info" icon="lock" title={t(data.privacyTitleKey)}>
                {t(data.privacyTextKey)}
              </Banner>
            </div>
          ) : null}
          {tab === 'data' ? (
            <SectionCard title={t(data.dataTitleKey)} description={t(data.dataTextKey)}>
              <AccountDataPanel />
            </SectionCard>
          ) : null}
          {extra ? (
            <SectionCard title={extra.title} description={extra.description}>
              {extra.content}
            </SectionCard>
          ) : null}
        </Tabs>
      )}
    </div>
  );
}
