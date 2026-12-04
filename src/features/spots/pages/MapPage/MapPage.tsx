/**
 * LAYER    features/<name>/pages/<Thing>Page
 * ROLE     Spot map (UI-DESIGN 6.3), full-bleed: floating search pill, map / list toggle, clustered markers,
 *          selected spot preview (sheet / side panel), truncated and empty notices. Public page. Signed-in users
 *          suggest a missing spot (task 014): dialog, optional position pick on the map.
 * A11Y     The H1 is visually hidden (the map is the content); "View as list" is the keyboard / screen reader
 *          alternative to dragging the map (WCAG 2.5.7).
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import data from './MapPage.data.json';
import styles from './MapPage.module.css';
import { useMapPage } from './useMapPage';
import { SpotMap } from '../../components/SpotMap/SpotMap';
import { SpotPreview } from '../../components/SpotPreview/SpotPreview';
import { SuggestSpotDialog } from '../../components/SuggestSpotDialog/SuggestSpotDialog';
import { pathTo } from '@/routes/paths';
import { Badge } from '@/shared/components/Badge/Badge';
import { Button } from '@/shared/components/Button/Button';
import { Combobox } from '@/shared/components/Combobox/Combobox';
import { Icon } from '@/shared/components/Icon/Icon';
import { EmptyState } from '@/shared/components/States/States';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

export default function MapPage(): ReactElement {
  const { t } = useTranslation();
  const titleRef = usePageTitle(t(data.titleKey));
  const page = useMapPage();
  const options = (page.search.data?.items ?? []).map((spot) => ({ id: spot.id, label: spot.name, description: `${spot.city}, ${spot.countryCode}` }));
  const searchStatus = page.query.trim().length < 2 ? t(data.searchHintKey) : page.search.isFetching ? t(data.searchingKey) : options.length === 0 ? t(data.noMatchKey) : undefined;

  return (
    <div className={styles.page}>
      <h1 ref={titleRef} tabIndex={-1} className={styles.visuallyHidden}>
        {t(data.titleKey)}
      </h1>
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Combobox
            label={t(data.searchLabelKey)}
            hideLabel
            variant="floating"
            placeholder={t(data.searchPlaceholderKey)}
            value={page.query}
            onValueChange={page.setQuery}
            options={options}
            status={searchStatus}
            onSelect={(option) => {
              const spot = page.search.data?.items.find((item) => item.id === option.id);
              if (spot) page.select(spot);
              page.setQuery('');
            }}
          />
        </div>
        <Button variant="secondary" icon={page.view === 'list' ? 'map' : 'list'} className={styles.viewToggle} onClick={() => page.setView(page.view === 'list' ? 'map' : 'list')} aria-pressed={page.view === 'list'}>
          {t(page.view === 'list' ? data.mapToggleKey : data.listToggleKey)}
        </Button>
        {page.canSuggest ? (
          <Button variant="secondary" icon="plus" className={styles.viewToggle} onClick={page.suggest.start}>
            {t(data.suggestKey)}
          </Button>
        ) : null}
      </div>

      <div className={styles.notices} aria-live="polite">
        {page.suggest.picking ? (
          <p className={styles.notice}>
            <Icon name="locate" size="sm" />
            {t(data.pickHintKey)}
            <Button variant="ghost" size="sm" onClick={page.suggest.cancelPick}>
              {t(data.pickCancelKey)}
            </Button>
          </p>
        ) : page.area.data?.truncated ? (
          <p className={styles.notice}>
            <Icon name="info" size="sm" />
            {t(data.truncatedKey)}
          </p>
        ) : page.area.isSuccess && page.spots.length === 0 ? (
          <p className={styles.notice}>
            <Icon name="info" size="sm" />
            {t(data.emptyKey)}
          </p>
        ) : null}
      </div>

      <div className={styles.stage}>
        <SpotMap spots={page.spots} selectedId={page.selected?.id ?? null} focus={page.focus} onSelect={page.select} onBoundsChange={page.setBbox} onMapClick={page.onMapClick} reportedIds={page.reportedIds} reportedLabel={t(data.reportedKey)} loading={page.area.isFetching && !page.area.data} />
        {page.view === 'list' ? (
          <section className={styles.listPanel} aria-labelledby="spot-list-title">
            <h2 id="spot-list-title" className={styles.listTitle}>
              {t(data.listTitleKey)} <Badge tone="primary">{t(data.countKey, { count: page.spots.length })}</Badge>
            </h2>
            {page.spots.length === 0 ? (
              <EmptyState compact title={t(data.emptyKey)} />
            ) : (
              <ul role="list" className={styles.list}>
                {page.spots.map((spot) => (
                  <li key={spot.id}>
                    <Link to={pathTo.spot(spot.id)} className={styles.listItem}>
                      <Icon name="spot" className={styles.listIcon} />
                      <span className={styles.listText}>
                        <span className={styles.listName}>{spot.name}</span>
                        <span className={styles.listPlace}>
                          {spot.city}, {spot.countryCode}
                        </span>
                        {page.reportedIds.has(spot.id) ? (
                          <Badge tone="warning" icon="pollution" className={styles.listBadge}>
                            {t(data.reportedKey)}
                          </Badge>
                        ) : null}
                      </span>
                      <Icon name="chevronRight" size="sm" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}
        {page.selected && page.view === 'map' ? <SpotPreview spot={page.selected} onClose={() => page.select(null)} /> : null}
      </div>
      {page.canSuggest ? (
        <SuggestSpotDialog open={page.suggest.open} position={page.suggest.position} onClose={page.suggest.close} onPickOnMap={page.suggest.pick} />
      ) : null}
    </div>
  );
}
