/**
 * LAYER    features/<name>/components
 * ROLE     One chat bubble. Assistant answers are typed out, rendered from plain text (paragraphs, bullets,
 *          **bold**, in-app page paths as links - never HTML), followed by spot chips; failures show the error
 *          and a retry button.
 * A11Y     The final text is announced once by the log region of the panel (aria-live there, not here); the
 *          typing caret is decorative.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import data from './AssistantMessage.data.json';
import styles from './AssistantMessage.module.css';
import { toInlines, useAssistantMessage } from './useAssistantMessage';
import type { IChatEntry } from '../../hooks/useAssistantChat';
import { paths, pathTo } from '@/routes/paths';
import { Icon } from '@/shared/components/Icon/Icon';

/** Page paths the assistant may mention (assistantInstructions.ts) -> app routes. */
const PAGES: Readonly<Record<string, string>> = {
  '/': paths.home,
  '/map': paths.map,
  '/sign-in': paths.signIn,
  '/register': paths.register,
  '/sessions': paths.sessions,
  '/sessions/new': paths.newSession,
  '/account': paths.account,
};

export interface IAssistantMessageProps {
  entry: IChatEntry;
  onAnimationEnd: (id: number) => void;
  onRetry: () => void;
  onNavigate: () => void;
}

function Inlines({ text, onNavigate }: { text: string; onNavigate: () => void }): ReactElement {
  return (
    <>
      {toInlines(text, PAGES).map((part, index) => {
        if (part.kind === 'bold') return <strong key={index}>{part.text}</strong>;
        if (part.kind === 'page') {
          return (
            <Link key={index} to={part.to} className={styles.pageLink} onClick={onNavigate}>
              {part.text}
            </Link>
          );
        }
        return <span key={index}>{part.text}</span>;
      })}
    </>
  );
}

export function AssistantMessage({ entry, onAnimationEnd, onRetry, onNavigate }: IAssistantMessageProps): ReactElement {
  const { t } = useTranslation();
  const { blocks, typing } = useAssistantMessage(entry.text, entry.animate, () => onAnimationEnd(entry.id));

  if (entry.role === 'user') {
    return (
      <li className={`${styles.row} ${styles.userRow}`}>
        <p className={`${styles.bubble} ${styles.user}`}>{entry.text}</p>
      </li>
    );
  }

  if (entry.error) {
    return (
      <li className={styles.row}>
        <div className={`${styles.bubble} ${styles.error}`} role="alert">
          <Icon name="warning" size="sm" />
          <span>{t(`common:errors.${entry.error}`)}</span>
          <button type="button" className={styles.retry} onClick={onRetry}>
            <Icon name="refresh" size="sm" />
            {t(data.retryKey)}
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className={styles.row}>
      <span className={styles.avatar} aria-hidden="true">
        <Icon name="sparkles" size="sm" />
      </span>
      <div className={`${styles.bubble} ${styles.assistant}`}>
        {blocks.map((block, index) =>
          block.kind === 'list' ? (
            <ul key={index} className={styles.list}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <Inlines text={item} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          ) : (
            <p key={index} className={styles.paragraph}>
              <Inlines text={block.text} onNavigate={onNavigate} />
            </p>
          ),
        )}
        {typing ? <span className={styles.caret} aria-hidden="true" /> : null}
        {!typing && entry.links.length > 0 ? (
          <div className={styles.links}>
            {entry.links.map((link) => (
              <Link key={link.spotId} to={pathTo.spot(link.spotId)} className={styles.chip} onClick={onNavigate}>
                <Icon name="spot" size="sm" />
                {link.label}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </li>
  );
}
