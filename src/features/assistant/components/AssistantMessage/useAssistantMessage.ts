/**
 * LAYER    features/<name>/components  (component LOGIC)
 * ROLE     Typewriter reveal of an assistant answer: grows the visible length on animation frames (about 1.2 s
 *          for any length), shows the whole text at once under prefers-reduced-motion, then reports done.
 */
import { useEffect, useState } from 'react';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';

const TARGET_MS = 1200;
const MIN_CHARS_PER_MS = 0.06;

function useTypewriter(text: string, animate: boolean, onDone: () => void): { shown: string; typing: boolean } {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const typing = animate && !reduced;
  const [visible, setVisible] = useState(typing ? 0 : text.length);

  useEffect(() => {
    if (!typing) {
      if (animate) onDone();
      return undefined;
    }
    const speed = Math.max(MIN_CHARS_PER_MS, text.length / TARGET_MS);
    const start = performance.now();
    let frame = 0;
    const tick = (): void => {
      // One clock for start and progress (the rAF timestamp can use another origin in some environments).
      const next = Math.min(text.length, Math.max(1, Math.ceil((performance.now() - start) * speed)));
      setVisible(next);
      if (next < text.length) frame = requestAnimationFrame(tick);
      else onDone();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // The answer text never changes for a given bubble; onDone is stable per entry.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per bubble, not on every parent render
  }, [typing, text]);

  return { shown: typing ? text.slice(0, visible) : text, typing: typing && visible < text.length };
}

/** The blocks to render right now (grows while typing) and whether the caret is shown. */
export function useAssistantMessage(text: string, animate: boolean, onDone: () => void): { blocks: Block[]; typing: boolean } {
  const { shown, typing } = useTypewriter(text, animate, onDone);
  return { blocks: toBlocks(shown), typing };
}

export type Block = { kind: 'paragraph'; text: string } | { kind: 'list'; items: string[] };

/** Splits plain answer text into paragraphs and "- " / "* " bullet lists. */
export function toBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  for (const line of text.split('\n')) {
    const bullet = /^\s*[-*\u2022]\s+(.*)$/.exec(line);
    const last = blocks.at(-1);
    if (bullet) {
      if (last?.kind === 'list') last.items.push(bullet[1] ?? '');
      else blocks.push({ kind: 'list', items: [bullet[1] ?? ''] });
    } else if (line.trim().length === 0) {
      blocks.push({ kind: 'paragraph', text: '' });
    } else if (last?.kind === 'paragraph' && last.text.length > 0) {
      last.text = `${last.text}\n${line}`;
    } else {
      blocks.push({ kind: 'paragraph', text: line });
    }
  }
  return blocks.filter((block) => block.kind === 'list' || block.text.length > 0);
}

export type Inline = { kind: 'text' | 'bold'; text: string } | { kind: 'page'; text: string; to: string };

/** Splits a line into text, **bold** runs and in-app page paths (only the ones listed in `pages`). */
export function toInlines(text: string, pages: Readonly<Record<string, string>>): Inline[] {
  const out: Inline[] = [];
  const pattern = /\*\*([^*]+)\*\*|(\/[a-z][a-z/-]*)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index;
    if (index > last) out.push({ kind: 'text', text: text.slice(last, index) });
    if (match[1] !== undefined) {
      out.push({ kind: 'bold', text: match[1] });
    } else {
      const path = (match[2] ?? '').replace(/[-/]+$/, '');
      const to = pages[path];
      out.push(to ? { kind: 'page', text: path, to } : { kind: 'text', text: match[0] });
      if (to && path.length < match[0].length) out.push({ kind: 'text', text: match[0].slice(path.length) });
    }
    last = index + match[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}
