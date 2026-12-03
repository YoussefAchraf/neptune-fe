/**
 * LAYER    features/<name>/pages/<Thing>Page  (the ONLY default exports: routes lazy-load them)
 * ROLE     Neptune home: what the app does for watermen (forecasts, a fast session logbook) and why the
 *          data matters (year-round water-quality advocacy). Static content only - no server data, so it
 *          renders instantly once the ServerGate opens. Feature entry points are linked here as they ship.
 */
import type { ReactElement } from 'react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import data from './HomePage.data.json';
import styles from './HomePage.module.css';

export default function HomePage(): ReactElement {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = `${t(data.appNameKey)} - ${t(data.taglineKey)}`;
  }, [t]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t(data.titleKey)}</h1>
        <p className={styles.tagline}>{t(data.taglineKey)}</p>
        <p className={styles.intro}>{t(data.introKey)}</p>
      </header>
      <section aria-labelledby="home-pillars-title" className={styles.pillars}>
        <h2 id="home-pillars-title" className={styles.visuallyHidden}>
          {t(data.pillarsTitleKey)}
        </h2>
        <ul className={styles.pillarList}>
          {data.pillars.map((pillar) => (
            <li key={pillar.id} className={styles.card}>
              <h3 className={styles.cardTitle}>{t(pillar.titleKey)}</h3>
              <p className={styles.cardText}>{t(pillar.textKey)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
