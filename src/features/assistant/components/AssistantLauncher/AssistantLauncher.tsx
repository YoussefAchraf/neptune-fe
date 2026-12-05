/**
 * LAYER    features/<name>/components
 * ROLE     The assistant: a floating bubble on every screen (when the server has it switched on) that opens a
 *          modal chat panel - welcome card with suggested questions, the conversation (typed-out answers, spot
 *          chips), a "thinking" indicator and the composer.
 * A11Y     Native <dialog> (focus trap, Esc). The conversation is a role="log" live region; the composer has a
 *          visible label for screen readers and a character counter near the limit.
 */
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import data from './AssistantLauncher.data.json';
import styles from './AssistantLauncher.module.css';
import { useAssistantLauncher } from './useAssistantLauncher';
import { AssistantMessage } from '../AssistantMessage/AssistantMessage';
import { Icon } from '@/shared/components/Icon/Icon';
import { IconButton } from '@/shared/components/IconButton/IconButton';

export function AssistantLauncher(): ReactElement | null {
  const { t } = useTranslation();
  const state = useAssistantLauncher();
  const { chat } = state;
  if (!state.enabled) return null;

  const suggestions = state.signedIn ? data.memberSuggestionKeys : data.guestSuggestionKeys;
  const close = (): void => state.setOpen(false);
  const remaining = state.maxChars - state.draft.length;

  return (
    <>
      <button
        type="button"
        className={[styles.launcher, state.signedIn ? styles.aboveNav : '', state.onMap ? styles.onMap : ''].filter(Boolean).join(' ')}
        onClick={() => state.setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={state.open}
        aria-label={t(data.openKey)}
        hidden={state.open}
        data-print="hide"
      >
        <span className={styles.launcherIcon}>
          <Icon name="assistant" size="lg" />
        </span>
        <span className={styles.launcherLabel}>{t(data.openShortKey)}</span>
      </button>

      <dialog
        ref={state.dialogRef}
        className={styles.dialog}
        aria-labelledby="assistant-title"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        {state.open ? (
          <div className={styles.panel}>
            <header className={styles.header}>
              <span className={styles.headerAvatar} aria-hidden="true">
                <Icon name="sparkles" />
              </span>
              <div className={styles.headerText}>
                <h2 id="assistant-title" className={styles.title}>
                  {t(data.titleKey)}
                </h2>
                <p className={styles.subtitle}>
                  <span className={styles.online} aria-hidden="true" />
                  {t(data.subtitleKey)}
                </p>
              </div>
              {chat.entries.length > 0 ? (
                <IconButton icon="refresh" label={t(data.newChatKey)} size="sm" onClick={chat.reset} disabled={chat.pending} />
              ) : null}
              <IconButton icon="close" label={t(data.closeKey)} size="sm" onClick={close} />
            </header>

            <div className={styles.body}>
              {chat.entries.length === 0 ? (
                <section className={styles.welcome} aria-labelledby="assistant-welcome">
                  <span className={styles.welcomeBadge} aria-hidden="true">
                    <Icon name="sessions" size="lg" />
                  </span>
                  <h3 id="assistant-welcome" className={styles.welcomeTitle}>
                    {t(data.welcomeTitleKey)}
                  </h3>
                  <p className={styles.welcomeText}>{t(state.signedIn ? data.welcomeTextKey : data.welcomeGuestKey)}</p>
                  <p className={styles.suggestionsLabel}>{t(data.suggestionsLabelKey)}</p>
                  <ul className={styles.suggestions}>
                    {suggestions.map((key) => (
                      <li key={key}>
                        <button type="button" className={styles.suggestion} onClick={() => state.ask(t(key))}>
                          <Icon name="sparkles" size="sm" />
                          {t(key)}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <ol className={styles.log} role="log" aria-live="polite" aria-label={t(data.logLabelKey)}>
                {chat.entries.map((entry) => (
                  <AssistantMessage key={entry.id} entry={entry} onAnimationEnd={chat.finishAnimation} onRetry={chat.retry} onNavigate={close} />
                ))}
                {chat.pending ? (
                  <li className={styles.thinkingRow}>
                    <span className={styles.thinkingAvatar} aria-hidden="true">
                      <Icon name="sparkles" size="sm" />
                    </span>
                    <span className={styles.thinking}>
                      <span className={styles.dot} />
                      <span className={styles.dot} />
                      <span className={styles.dot} />
                      <span className={styles.visuallyHidden}>{t(data.thinkingKey)}</span>
                    </span>
                  </li>
                ) : null}
              </ol>
              <div ref={state.endRef} />
            </div>

            <form className={styles.composer} onSubmit={state.submit}>
              <label htmlFor="assistant-input" className={styles.visuallyHidden}>
                {t(data.inputLabelKey)}
              </label>
              <div className={styles.inputRow}>
                <textarea
                  id="assistant-input"
                  ref={state.inputRef}
                  className={styles.input}
                  value={state.draft}
                  onChange={(event) => state.setDraft(event.target.value)}
                  onKeyDown={state.onKeyDown}
                  placeholder={t(data.placeholderKey)}
                  rows={1}
                  maxLength={state.maxChars}
                  aria-describedby="assistant-disclaimer"
                />
                <button type="submit" className={styles.send} disabled={chat.pending || state.draft.trim().length === 0} aria-label={t(data.sendKey)}>
                  <Icon name="send" />
                </button>
              </div>
              <div className={styles.meta}>
                <p id="assistant-disclaimer" className={styles.disclaimer}>
                  {t(data.disclaimerKey)}
                </p>
                {remaining <= 100 ? <span className={styles.counter}>{t(data.counterKey, { count: remaining })}</span> : null}
              </div>
            </form>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
