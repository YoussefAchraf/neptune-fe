import { act, render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useScrollReveal } from './useScrollReveal';

type Callback = (entries: { target: Element; isIntersecting: boolean }[]) => void;

function Page(): ReactElement {
  const root = useScrollReveal<HTMLDivElement>();
  return (
    <div ref={root} data-testid="root">
      <p data-reveal>First</p>
      <p data-reveal>Second</p>
    </div>
  );
}

describe('useScrollReveal', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('leaves everything visible when IntersectionObserver is missing', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    render(<Page />);
    expect(screen.getByTestId('root')).not.toHaveAttribute('data-reveal-ready');
  });

  it('marks the page ready, reveals each element once it intersects and stops watching it', () => {
    let callback: Callback = () => undefined;
    const unobserve = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      vi.fn(function observer(this: unknown, cb: Callback) {
        callback = cb;
        return { observe: vi.fn(), unobserve, disconnect: vi.fn() };
      }),
    );
    render(<Page />);
    expect(screen.getByTestId('root')).toHaveAttribute('data-reveal-ready');
    const first = screen.getByText('First');
    act(() => callback([{ target: first, isIntersecting: true }, { target: screen.getByText('Second'), isIntersecting: false }]));
    expect(first).toHaveAttribute('data-revealed');
    expect(screen.getByText('Second')).not.toHaveAttribute('data-revealed');
    expect(unobserve).toHaveBeenCalledWith(first);
  });
});
