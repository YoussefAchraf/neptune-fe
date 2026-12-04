/**
 * LAYER    features/<name>/components  (component LOGIC)
 * ROLE     Assistant launcher state: shown only when the server has the assistant switched on, the modal open
 *          state (native <dialog>), the draft, keyboard handling (Enter sends, Shift+Enter breaks the line),
 *          auto-scroll to the newest message and focus management.
 */
import { useQuery } from '@tanstack/react-query';
import type { FormEvent, KeyboardEvent, RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ASSISTANT_LIMITS } from '../../api/assistantApi';
import { assistantQueries } from '../../api/assistantQueries';
import { useAssistantChat } from '../../hooks/useAssistantChat';
import type { IAssistantChat } from '../../hooks/useAssistantChat';
import { paths } from '@/routes/paths';
import { useSessionUser } from '@/shared/hooks/useSessionUser';

export interface IAssistantLauncherState {
  enabled: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  chat: IAssistantChat;
  draft: string;
  setDraft: (value: string) => void;
  submit: (event?: FormEvent) => void;
  ask: (question: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  signedIn: boolean;
  onMap: boolean;
  maxChars: number;
  dialogRef: RefObject<HTMLDialogElement | null>;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  endRef: RefObject<HTMLDivElement | null>;
}

export function useAssistantLauncher(): IAssistantLauncherState {
  const status = useQuery(assistantQueries.status());
  const chat = useAssistantChat();
  const user = useSessionUser();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
  }, [open]);

  const lastEntry = chat.entries.at(-1);
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end', behavior: 'smooth' });
  }, [chat.entries.length, chat.pending, lastEntry?.animate]);

  const ask = (question: string): void => {
    if (chat.pending) return;
    chat.send(question);
    setDraft('');
    inputRef.current?.focus();
  };

  return {
    enabled: status.data?.enabled === true,
    open,
    setOpen,
    chat,
    draft,
    setDraft: (value) => setDraft(value.slice(0, ASSISTANT_LIMITS.userChars)),
    submit: (event) => {
      event?.preventDefault();
      ask(draft);
    },
    ask,
    onKeyDown: (event) => {
      if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
        event.preventDefault();
        ask(draft);
      }
    },
    signedIn: user !== null,
    onMap: location.pathname === paths.map,
    maxChars: ASSISTANT_LIMITS.userChars,
    dialogRef,
    inputRef,
    endRef,
  };
}
