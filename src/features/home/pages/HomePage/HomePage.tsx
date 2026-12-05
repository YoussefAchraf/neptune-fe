/**
 * LAYER    features/<name>/pages/<Thing>Page  (the ONLY default exports: routes lazy-load them)
 * ROLE     Landing for visitors (UI-DESIGN 6.1): hero with a map preview, key figures, features, audiences,
 *          "How it works" (#how), "Why it matters" band, "For organizations" (#organizations), trust, FAQ
 *          and a closing call to action. Static content only - no server
 *          data, so it renders as soon as the ServerGate opens. Claims come from PROJECT-BRIEF.md; the
 *          organization portal is labelled as launching soon until it ships.
 * MOTION   (task 025) Staggered hero entrance on load; sections, cards and previews reveal as they scroll
 *          into view (useScrollReveal, `data-reveal`, `data-reveal-index` for the stagger); key figures count up;
 *          the dashboard bars grow when shown. Everything is visible at once under prefers-reduced-motion.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './HomePage.data.json';
import styles from './HomePage.module.css';
import { useHomePage } from './useHomePage';
import { CountUp } from '../../components/CountUp/CountUp';
import { paths } from '@/routes/paths';
import { Badge } from '@/shared/components/Badge/Badge';
import { ButtonLink } from '@/shared/components/Button/Button';
import { Contours, Wave } from '@/shared/components/Decor/Wave';
import { Disclosure } from '@/shared/components/Disclosure/Disclosure';
import { Icon } from '@/shared/components/Icon/Icon';
import type { IconName } from '@/shared/components/Icon/Icon';
import { useScrollReveal } from '@/shared/hooks/useScrollReveal';

const CLUSTERS = [
  { id: 'uk', x: 118, y: 52, r: 13, n: 8 },
  { id: 'brittany', x: 150, y: 112, r: 9, n: 2 },
  { id: 'landes', x: 182, y: 190, r: 16, n: 15 },
  { id: 'cantabria', x: 120, y: 214, r: 11, n: 5 },
  { id: 'portugal', x: 62, y: 262, r: 13, n: 8 },
];

function MapPreview({ label }: { label: string }): ReactElement {
  return (
    <figure className={styles.preview}>
      <svg viewBox="0 0 320 320" role="img" aria-label={label} className={styles.previewSvg}>
        <rect className={styles.sea} width="320" height="320" rx="20" />
        <path
          className={styles.land}
          d="M100 0 L150 0 L160 30 L140 70 L175 95 L200 100 L205 140 L190 175 L200 200 L170 210 L140 205 L100 210 L75 230 L80 270 L70 320 L320 320 L320 0 Z"
        />
        <path className={styles.landSmall} d="M95 20 L130 18 L135 60 L110 75 L92 55 Z" />
        {CLUSTERS.map((cluster, index) => (
          <g key={cluster.id} className={styles.cluster} data-reveal-index={index}>
            <circle cx={cluster.x} cy={cluster.y} r={cluster.r + 6} className={styles.clusterHalo} />
            <circle cx={cluster.x} cy={cluster.y} r={cluster.r} className={styles.clusterDot} />
            <text x={cluster.x} y={cluster.y + 4} textAnchor="middle" className={styles.clusterText}>
              {cluster.n}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}

function DashboardPreview({ label }: { label: string }): ReactElement {
  const bars = [38, 52, 30, 64, 80, 96, 72, 58, 44, 50, 36, 28];
  return (
    <figure className={styles.dashboard} data-reveal="scale">
      <svg viewBox="0 0 320 200" role="img" aria-label={label} className={styles.previewSvg}>
        <rect className={styles.dashFrame} width="320" height="200" rx="16" />
        {[0, 1, 2].map((index) => (
          <g key={index}>
            <rect className={styles.dashKpi} x={16 + index * 100} y="16" width="88" height="40" rx="8" />
            <rect className={styles.dashKpiValue} x={26 + index * 100} y="28" width={36 + index * 8} height="8" rx="4" />
            <rect className={styles.dashKpiLabel} x={26 + index * 100} y="42" width="50" height="5" rx="2.5" />
          </g>
        ))}
        {bars.map((height, index) => (
          <rect key={index} data-reveal-index={index} className={index === 5 ? styles.dashBarHot : styles.dashBar} x={20 + index * 24} y={184 - height} width="16" height={height} rx="4" />
        ))}
      </svg>
    </figure>
  );
}

function IconItem({ icon, title, text }: { icon: string; title: string; text: string }): ReactElement {
  return (
    <>
      <span className={styles.itemIcon} aria-hidden="true">
        <Icon name={icon as IconName} />
      </span>
      <h3 className={styles.itemTitle}>{title}</h3>
      <p className={styles.itemText}>{text}</p>
    </>
  );
}

export default function HomePage(): ReactElement {
  const { t } = useTranslation();
  useHomePage(data.appNameKey, data.titleKey);
  const revealRoot = useScrollReveal<HTMLDivElement>();

  return (
    <div ref={revealRoot} className={styles.page}>
      <section className={styles.hero} aria-labelledby="home-title">
        <Contours className={styles.contours} />
        <div className={styles.heroText}>
          <p className={styles.overline}>{t(data.overlineKey)}</p>
          <h1 id="home-title" className={styles.title}>
            {t(data.titleKey)}
          </h1>
          <p className={styles.lead}>{t(data.leadKey)}</p>
          <div className={styles.actions}>
            <ButtonLink to={paths.register} size="lg" iconEnd="arrowRight">
              {t(data.getStartedKey)}
            </ButtonLink>
            <ButtonLink to={paths.map} size="lg" variant="secondary" icon="map">
              {t(data.openMapKey)}
            </ButtonLink>
          </div>
          <p className={styles.note}>
            <Icon name="check" size="sm" />
            {t(data.freeKey)}
          </p>
        </div>
        <MapPreview label={t(data.previewLabelKey)} />
        <Wave className={styles.wave} />
      </section>

      <section className={styles.stats} aria-label={t(data.stats.titleKey)}>
        <ul className={styles.statList} role="list">
          {data.stats.items.map((item, index) => (
            <li key={item.id} className={styles.stat} data-reveal data-reveal-index={index}>
              <CountUp className={styles.statValue} text={t(item.valueKey)} />
              <span className={styles.statLabel}>{t(item.labelKey)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="features" className={styles.section} aria-labelledby="features-title">
        <header className={styles.sectionHeader} data-reveal>
          <p className={styles.overline}>{t(data.features.overlineKey)}</p>
          <h2 id="features-title" className={styles.sectionTitle}>
            {t(data.features.titleKey)}
          </h2>
          <p className={styles.sectionLead}>{t(data.features.leadKey)}</p>
        </header>
        <ul className={styles.featureGrid} role="list">
          {data.features.items.map((feature, index) => (
            <li key={feature.id} className={styles.item} data-reveal data-reveal-index={index}>
              {feature.soon ? (
                <span className={styles.soon}>
                  <Badge tone="info">{t(data.features.soonKey)}</Badge>
                </span>
              ) : null}
              <IconItem icon={feature.icon} title={t(feature.titleKey)} text={t(feature.textKey)} />
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="audiences-title">
        <header className={styles.sectionHeader} data-reveal>
          <p className={styles.overline}>{t(data.audiences.overlineKey)}</p>
          <h2 id="audiences-title" className={styles.sectionTitle}>
            {t(data.audiences.titleKey)}
          </h2>
        </header>
        <ul className={styles.audiences} role="list">
          {data.audiences.items.map((audience, index) => (
            <li key={audience.id} className={styles.audience} data-reveal data-reveal-index={index}>
              <IconItem icon={audience.icon} title={t(audience.titleKey)} text={t(audience.textKey)} />
            </li>
          ))}
        </ul>
      </section>

      <section id="how" tabIndex={-1} className={styles.section} aria-labelledby="how-title">
        <header className={styles.sectionHeader} data-reveal>
          <p className={styles.overline}>{t(data.how.overlineKey)}</p>
          <h2 id="how-title" className={styles.sectionTitle}>
            {t(data.how.titleKey)}
          </h2>
          <p className={styles.sectionLead}>{t(data.how.leadKey)}</p>
        </header>
        <ol className={styles.steps} role="list">
          {data.how.steps.map((step, index) => (
            <li key={step.id} className={styles.step} data-reveal data-reveal-index={index}>
              <span className={styles.stepNumber} aria-hidden="true">
                {index + 1}
              </span>
              <IconItem icon={step.icon} title={t(step.titleKey)} text={t(step.textKey)} />
            </li>
          ))}
        </ol>
        <h3 className={styles.subTitle} data-reveal>{t(data.how.recordTitleKey)}</h3>
        <ul className={styles.grid} role="list">
          {data.how.records.map((record, index) => (
            <li key={record.id} className={styles.item} data-reveal data-reveal-index={index}>
              <IconItem icon={record.icon} title={t(record.titleKey)} text={t(record.textKey)} />
            </li>
          ))}
        </ul>
        <div className={styles.callout} data-reveal>
          <span className={styles.itemIcon} aria-hidden="true">
            <Icon name="lock" />
          </span>
          <div>
            <h3 className={styles.itemTitle}>{t(data.how.privacyTitleKey)}</h3>
            <p className={styles.itemText}>{t(data.how.privacyTextKey)}</p>
          </div>
          <ButtonLink to={paths.register} variant="highlight" className={styles.calloutAction}>
            {t(data.how.ctaKey)}
          </ButtonLink>
        </div>
      </section>

      <section className={styles.band} aria-labelledby="why-title" data-reveal="scale">
        <div className={styles.bandInner}>
          <h2 id="why-title" className={styles.bandTitle}>
            {t(data.why.titleKey)}
          </h2>
          <ul className={styles.facts} role="list">
            {data.why.facts.map((fact, index) => (
              <li key={fact.id} className={styles.fact} data-reveal data-reveal-index={index + 1}>
                <IconItem icon={fact.icon} title={t(fact.titleKey)} text={t(fact.textKey)} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="organizations" tabIndex={-1} className={styles.section} aria-labelledby="orgs-title">
        <div className={styles.orgsIntro}>
          <header className={styles.sectionHeader} data-reveal>
            <p className={styles.overline}>{t(data.orgs.overlineKey)}</p>
            <h2 id="orgs-title" className={styles.sectionTitle}>
              {t(data.orgs.titleKey)}
            </h2>
            <p className={styles.sectionLead}>{t(data.orgs.leadKey)}</p>
            <Badge tone="info" icon="info">
              {t(data.orgs.soonKey)}
            </Badge>
          </header>
          <DashboardPreview label={t(data.orgs.dashboardLabelKey)} />
        </div>
        <ul className={styles.grid} role="list">
          {data.orgs.features.map((feature, index) => (
            <li key={feature.id} className={styles.item} data-reveal data-reveal-index={index}>
              <IconItem icon={feature.icon} title={t(feature.titleKey)} text={t(feature.textKey)} />
            </li>
          ))}
        </ul>
        <h3 className={styles.subTitle} data-reveal>{t(data.orgs.plansTitleKey)}</h3>
        <ul className={styles.plans} role="list">
          {data.orgs.plans.map((plan, index) => (
            <li key={plan.id} className={plan.id === 'ngo' ? `${styles.plan} ${styles.planFeatured}` : styles.plan} data-reveal data-reveal-index={index}>
              <h4 className={styles.planName}>{t(plan.nameKey)}</h4>
              <p className={styles.planFor}>{t(plan.forKey)}</p>
              <p className={styles.itemText}>{t(plan.textKey)}</p>
            </li>
          ))}
        </ul>
        <div className={styles.callout} data-reveal>
          <span className={styles.itemIcon} aria-hidden="true">
            <Icon name="user" />
          </span>
          <p className={styles.itemText}>{t(data.orgs.watermenFreeKey)}</p>
          <div className={styles.calloutActions}>
            <ButtonLink to={paths.signIn} variant="secondary">
              {t(data.orgs.signInKey)}
            </ButtonLink>
            <ButtonLink to={paths.register}>{t(data.orgs.registerKey)}</ButtonLink>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="trust-title">
        <header className={styles.sectionHeader} data-reveal>
          <p className={styles.overline}>{t(data.trust.overlineKey)}</p>
          <h2 id="trust-title" className={styles.sectionTitle}>
            {t(data.trust.titleKey)}
          </h2>
        </header>
        <ul className={styles.grid} role="list">
          {data.trust.items.map((item, index) => (
            <li key={item.id} className={styles.item} data-reveal data-reveal-index={index}>
              <IconItem icon={item.icon} title={t(item.titleKey)} text={t(item.textKey)} />
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.faq} aria-labelledby="faq-title">
        <h2 id="faq-title" className={styles.sectionTitle} data-reveal>
          {t(data.faq.titleKey)}
        </h2>
        <div className={styles.faqList}>
          {data.faq.items.map((item, index) => (
            <div key={item.id} data-reveal data-reveal-index={index}>
              <Disclosure title={t(item.questionKey)}>
                <p className={styles.itemText}>{t(item.answerKey)}</p>
              </Disclosure>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.final} aria-labelledby="final-title" data-reveal="scale">
        <Contours className={styles.contours} />
        <h2 id="final-title" className={styles.bandTitle}>
          {t(data.final.titleKey)}
        </h2>
        <p className={styles.finalText}>{t(data.final.textKey)}</p>
        <div className={styles.actions}>
          <ButtonLink to={paths.register} size="lg" variant="highlight" iconEnd="arrowRight">
            {t(data.final.registerKey)}
          </ButtonLink>
          <ButtonLink to={paths.map} size="lg" variant="secondary" icon="map">
            {t(data.final.mapKey)}
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
