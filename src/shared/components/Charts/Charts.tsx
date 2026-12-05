/**
 * LAYER    shared/components
 * ROLE     Small hand-written SVG charts (task 011, keeps the bundle free of a chart library):
 *          - BarChart: horizontal bars, one per category (products, pollution, spots).
 *          - ColumnChart: vertical columns over an ordered axis (months).
 * A11Y     Each chart is a <figure>: the SVG has role="img" with a <title> and <desc>, and a "Show data" toggle
 *          reveals the same numbers as a real <table> (screen readers, copy-paste, color-blind users).
 * RULES    Colors come from the --color-chart-* tokens (CSS classes), sizes from SVG attributes - no inline
 *          style. Values must be >= 0.
 */
import type { ReactElement } from 'react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './Charts.module.css';

export interface IChartDatum {
  id: string;
  label: string;
  value: number;
  /** Text shown next to the bar and in the table (defaults to the number). */
  valueLabel?: string;
}

export interface IChartProps {
  title: string;
  description?: string;
  data: readonly IChartDatum[];
  /** Header of the table's value column. */
  valueHeader: string;
  /** Header of the table's category column. */
  labelHeader: string;
  /** 1-8: which --color-chart-N token paints the marks. */
  tone?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
}

function DataTable({ data, labelHeader, valueHeader, caption }: { data: readonly IChartDatum[]; labelHeader: string; valueHeader: string; caption: string }): ReactElement {
  return (
    <table className={styles.table}>
      <caption className={styles.caption}>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{labelHeader}</th>
          <th scope="col">{valueHeader}</th>
        </tr>
      </thead>
      <tbody>
        {data.map((datum) => (
          <tr key={datum.id}>
            <th scope="row">{datum.label}</th>
            <td>{datum.valueLabel ?? datum.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Frame({ title, description, data, labelHeader, valueHeader, children }: Omit<IChartProps, 'tone'> & { children: (ids: { title: string; desc: string }) => ReactElement }): ReactElement {
  const { t } = useTranslation();
  const base = useId();
  const [showTable, setShowTable] = useState(false);
  const ids = { title: `${base}-title`, desc: `${base}-desc` };
  return (
    <figure className={styles.figure}>
      <figcaption className={styles.head}>
        <span className={styles.title}>{title}</span>
        <button type="button" className={styles.toggle} aria-expanded={showTable} onClick={() => setShowTable((value) => !value)}>
          {showTable ? t('common:charts.hideTable') : t('common:charts.showTable')}
        </button>
      </figcaption>
      {data.length === 0 ? <p className={styles.empty}>{t('common:charts.empty')}</p> : children(ids)}
      {description ? <p className={styles.description}>{description}</p> : null}
      {showTable && data.length > 0 ? <DataTable data={data} labelHeader={labelHeader} valueHeader={valueHeader} caption={title} /> : null}
    </figure>
  );
}

const BAR_HEIGHT = 22;
const BAR_GAP = 10;
const LABEL_WIDTH = 150;
const VALUE_WIDTH = 64;
const WIDTH = 520;

export function BarChart(props: IChartProps): ReactElement {
  const { data, title, description, tone = 1 } = props;
  const max = Math.max(1, ...data.map((datum) => datum.value));
  const height = data.length * (BAR_HEIGHT + BAR_GAP);
  const track = WIDTH - LABEL_WIDTH - VALUE_WIDTH;
  return (
    <Frame {...props}>
      {(ids) => (
        <svg className={styles.svg} viewBox={`0 0 ${WIDTH} ${height}`} role="img" aria-labelledby={`${ids.title} ${ids.desc}`}>
          <title id={ids.title}>{title}</title>
          <desc id={ids.desc}>{description ?? data.map((datum) => `${datum.label}: ${datum.valueLabel ?? datum.value}`).join(', ')}</desc>
          {data.map((datum, index) => {
            const y = index * (BAR_HEIGHT + BAR_GAP);
            const width = Math.max(datum.value > 0 ? 2 : 0, (datum.value / max) * track);
            return (
              <g key={datum.id}>
                <text className={styles.label} x={LABEL_WIDTH - 8} y={y + BAR_HEIGHT / 2} textAnchor="end" dominantBaseline="middle">
                  {datum.label}
                </text>
                <rect className={styles[`tone${tone}`]} x={LABEL_WIDTH} y={y} width={width} height={BAR_HEIGHT} rx={4} />
                <text className={styles.value} x={LABEL_WIDTH + width + 6} y={y + BAR_HEIGHT / 2} dominantBaseline="middle">
                  {datum.valueLabel ?? datum.value}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </Frame>
  );
}

const COLUMN_AREA = 160;
const AXIS = 22;

export function ColumnChart(props: IChartProps): ReactElement {
  const { data, title, description, tone = 1 } = props;
  const max = Math.max(1, ...data.map((datum) => datum.value));
  const slot = WIDTH / Math.max(1, data.length);
  const columnWidth = Math.max(4, slot * 0.7);
  const labelEvery = Math.ceil(data.length / 12);
  return (
    <Frame {...props}>
      {(ids) => (
        <svg className={styles.svg} viewBox={`0 0 ${WIDTH} ${COLUMN_AREA + AXIS}`} role="img" aria-labelledby={`${ids.title} ${ids.desc}`}>
          <title id={ids.title}>{title}</title>
          <desc id={ids.desc}>{description ?? data.map((datum) => `${datum.label}: ${datum.valueLabel ?? datum.value}`).join(', ')}</desc>
          <line className={styles.axis} x1={0} x2={WIDTH} y1={COLUMN_AREA} y2={COLUMN_AREA} />
          {data.map((datum, index) => {
            const height = (datum.value / max) * (COLUMN_AREA - 8);
            const x = index * slot + (slot - columnWidth) / 2;
            return (
              <g key={datum.id}>
                <rect className={styles[`tone${tone}`]} x={x} y={COLUMN_AREA - height} width={columnWidth} height={height} rx={2}>
                  <title>{`${datum.label}: ${datum.valueLabel ?? datum.value}`}</title>
                </rect>
                {index % labelEvery === 0 ? (
                  <text className={styles.tick} x={x + columnWidth / 2} y={COLUMN_AREA + 15} textAnchor="middle">
                    {datum.label}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      )}
    </Frame>
  );
}
