import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CountUp, splitFigure } from './CountUp';

describe('splitFigure', () => {
  it('splits the leading number from its unit', () => {
    expect(splitFigure('7 days')).toEqual({ prefix: '', value: 7, suffix: ' days' });
    expect(splitFigure('45 s')).toEqual({ prefix: '', value: 45, suffix: ' s' });
    expect(splitFigure('Free')).toBeNull();
  });
});

describe('CountUp', () => {
  it('shows the final figure at once without IntersectionObserver, and gives it to screen readers', () => {
    render(<CountUp text="7 jours" />);
    expect(screen.getAllByText('7 jours')).toHaveLength(2);
  });
});
