/**
 * TEST     Assistant launcher: hidden when switched off, opens the modal, suggested question, typed-out answer
 *          with formatting, spot chip and page link, the context sent on follow-ups, error + retry, new chat.
 */
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AssistantLauncher } from './AssistantLauncher';
import { buildHistory } from '../../hooks/useAssistantChat';
import { toBlocks, toInlines } from '../AssistantMessage/useAssistantMessage';
import { assistantDb } from '@/test/handlers/assistantHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

const SPOT_ID = '10000000-0000-4000-8000-000000000001';

describe('AssistantLauncher', () => {
  it('renders nothing when the assistant is switched off', async () => {
    assistantDb.enabled = false;
    renderWithProviders(<AssistantLauncher />);
    await waitFor(() => expect(assistantDb.requests).toHaveLength(0));
    expect(screen.queryByRole('button', { name: 'Open the Neptune assistant' })).not.toBeInTheDocument();
  });

  it('answers a suggested question with formatting, a spot chip and a page link', async () => {
    const user = userEvent.setup();
    assistantDb.answers.push({ reply: 'Tomorrow at **Hossegor**:\n- Waves 1.1 m\n- Wind 8 km/h\n\nLog it at /sessions/new.', links: [{ type: 'spot', spotId: SPOT_ID, label: 'Hossegor' }], refused: false, signedIn: false });
    renderWithProviders(<AssistantLauncher />);

    await user.click(await screen.findByRole('button', { name: 'Open the Neptune assistant' }));
    const dialog = screen.getByRole('dialog', { name: 'Neptune Assistant' });
    expect(within(dialog).getByRole('heading', { name: 'Hi, how can I help?' })).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'What are the conditions at Hossegor tomorrow morning?' }));

    const log = within(dialog).getByRole('log');
    expect(await within(log).findByText('Waves 1.1 m')).toBeInTheDocument();
    expect(within(log).getByText('Hossegor', { selector: 'strong' })).toBeInTheDocument();
    expect(await within(log).findByRole('link', { name: 'Hossegor' })).toHaveAttribute('href', `/spots/${SPOT_ID}`);
    expect(within(log).getByRole('link', { name: '/sessions/new' })).toHaveAttribute('href', '/sessions/new');
    expect(assistantDb.requests[0]).toEqual({ messages: [{ role: 'user', text: 'What are the conditions at Hossegor tomorrow morning?' }], language: 'en' });
  });

  it('sends the conversation as context, shows errors with a retry and starts over', async () => {
    const user = userEvent.setup();
    assistantDb.answers.push(
      { reply: 'First answer.', links: [], refused: false, signedIn: false },
      { status: 503, code: 'ASSISTANT_UNAVAILABLE' },
      { reply: 'Second answer.', links: [], refused: false, signedIn: false },
    );
    renderWithProviders(<AssistantLauncher />);
    await user.click(await screen.findByRole('button', { name: 'Open the Neptune assistant' }));
    const input = screen.getByRole('textbox', { name: 'Your question' });

    await user.type(input, 'Is Neptune free?{Enter}');
    expect(await screen.findByText('First answer.')).toBeInTheDocument();
    await user.type(input, 'And the map?{Enter}');
    expect(await screen.findByText('The assistant is unavailable right now. Try again in a moment.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Second answer.')).toBeInTheDocument();
    expect(assistantDb.requests[2]?.messages).toEqual([
      { role: 'user', text: 'Is Neptune free?' },
      { role: 'assistant', text: 'First answer.' },
      { role: 'user', text: 'And the map?' },
    ]);

    await user.click(screen.getByRole('button', { name: 'Start a new conversation' }));
    expect(screen.queryByText('First answer.')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hi, how can I help?' })).toBeInTheDocument();
  });

  it('does not send empty messages', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AssistantLauncher />);
    await user.click(await screen.findByRole('button', { name: 'Open the Neptune assistant' }));
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    await user.type(screen.getByRole('textbox', { name: 'Your question' }), '   {Enter}');
    expect(assistantDb.requests).toHaveLength(0);
  });
});

describe('assistant text helpers', () => {
  it('splits paragraphs and bullet lists', () => {
    expect(toBlocks('Intro\n- a\n- b\n\nEnd')).toEqual([
      { kind: 'paragraph', text: 'Intro' },
      { kind: 'list', items: ['a', 'b'] },
      { kind: 'paragraph', text: 'End' },
    ]);
  });

  it('links only known pages and keeps the rest as text', () => {
    expect(toInlines('See /map, **now** or /admin.', { '/map': '/map' })).toEqual([
      { kind: 'text', text: 'See ' },
      { kind: 'page', text: '/map', to: '/map' },
      { kind: 'text', text: ', ' },
      { kind: 'bold', text: 'now' },
      { kind: 'text', text: ' or ' },
      { kind: 'text', text: '/admin' },
      { kind: 'text', text: '.' },
    ]);
  });

  it('builds the context from successful turns, starting with a user turn', () => {
    const entry = (id: number, role: 'user' | 'assistant', text: string, error: 'INTERNAL_ERROR' | null = null) => ({ id, role, text, links: [], error, animate: false });
    expect(buildHistory([entry(1, 'user', 'a'), entry(2, 'assistant', '', 'INTERNAL_ERROR'), entry(3, 'user', 'b')])).toEqual([
      { role: 'user', text: 'a' },
      { role: 'user', text: 'b' },
    ]);
  });
});
