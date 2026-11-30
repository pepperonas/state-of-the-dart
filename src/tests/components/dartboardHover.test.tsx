import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import Dartboard from '../../components/dartboard/Dartboard';

/** 0.52.0: the bed under a mouse gets a white rim with a halo — fast in, slow out. */
describe('Dartboard hover light', () => {
  const bed = (c: HTMLElement, key: string) => c.querySelector(`[data-bed="${key}"]`)!;
  const glow = (c: HTMLElement, key: string) => c.querySelector(`[data-glow="${key}"]`)!;

  it('every bed has its own light in one layer above all beds', () => {
    const { container } = render(<Dartboard />);
    const beds = container.querySelectorAll('[data-bed]');
    expect(beds).toHaveLength(20 * 4 + 2);
    const layer = container.querySelector('[data-glow]')!.parentElement!;
    expect(layer.getAttribute('pointer-events')).toBe('none');
    expect(layer.querySelectorAll('[data-glow]')).toHaveLength(beds.length);
    // above the beds: the layer comes after the last bed in paint order
    const lastBed = beds[beds.length - 1];
    expect(lastBed.compareDocumentPosition(layer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('a hovered bed lights up with its number; leaving turns it off', () => {
    const { container } = render(<Dartboard />);
    fireEvent.pointerEnter(bed(container, '20-triple'), { pointerType: 'mouse' });
    expect(glow(container, '20-triple').classList.contains('is-on')).toBe(true);
    expect(container.querySelectorAll('.sotd-bed-glow.is-on')).toHaveLength(1);
    const twenty = [...container.querySelectorAll('text')].find(t => t.textContent === '20')!;
    expect(twenty.classList.contains('is-on')).toBe(true);
    fireEvent.pointerLeave(bed(container, '20-triple'));
    expect(container.querySelectorAll('.is-on')).toHaveLength(0);
  });

  it('a touch does not light anything (it would stick after the tap)', () => {
    const { container } = render(<Dartboard />);
    const e = new Event('pointerover', { bubbles: true });
    Object.defineProperty(e, 'pointerType', { value: 'touch' });
    fireEvent(bed(container, '20-double'), e);
    expect(container.querySelectorAll('.is-on')).toHaveLength(0);
  });

  it('a board that takes no input has no light', () => {
    const { container } = render(<Dartboard interactive={false} />);
    expect(container.querySelectorAll('.sotd-bed-glow')).toHaveLength(0);
  });

  it('fades in on the fast effects spring and out over 700 ms accelerate', () => {
    const css = readFileSync(resolve(__dirname, '../../styles/motion.css'), 'utf8');
    const base = css.match(/\.sotd-bed-glow \{[^}]*\}/)?.[0] ?? '';
    expect(base).toMatch(/opacity: 0;/);
    expect(base).toMatch(/transition: opacity var\(--m3-dur-xlong-1\) var\(--m3-ease-standard-accelerate\)/);
    const on = css.match(/\.sotd-bed-glow\.is-on \{[^}]*\}/)?.[0] ?? '';
    expect(on).toMatch(/var\(--m3-spring-effects-fast-duration\) var\(--m3-spring-effects-fast\)/);
  });

  it('pulses the halo only while lit, and not under reduced motion', () => {
    const css = readFileSync(resolve(__dirname, '../../styles/motion.css'), 'utf8');
    expect(css).toMatch(/\.sotd-bed-glow\.is-on \.sotd-bed-halo \{ animation: sotd-bed-pulse [^;]*infinite alternate;/);
    expect(css).not.toMatch(/^\.sotd-bed-halo \{[^}]*animation/m);
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce) {\n  .sotd-bed-glow'));
    expect(reduced.slice(0, reduced.indexOf('\n}'))).toMatch(/\.sotd-bed-halo[^}]*animation: none/);
  });

  it('draws a white hairline on a dark keyline, under it', () => {
    const { container } = render(<Dartboard interactive />);
    const glow = container.querySelector('.sotd-bed-glow')!;
    expect(glow.querySelector('.sotd-bed-rim')!.getAttribute('stroke')).toBe('#ffffff');
    expect(glow.querySelector('.sotd-bed-halo')!.getAttribute('stroke')).toBe('#ffffff');
    const order = [...glow.children].map(c => c.getAttribute('class'));
    expect(order.indexOf('sotd-bed-keyline')).toBeGreaterThan(-1);
    expect(order.indexOf('sotd-bed-keyline')).toBeLessThan(order.indexOf('sotd-bed-rim'));
    const css = readFileSync(resolve(__dirname, '../../styles/motion.css'), 'utf8');
    // even breathing: one symmetric curve for halo and wash
    expect(css).toMatch(/sotd-bed-pulse 0\.9s cubic-bezier\(0\.37, 0, 0\.63, 1\)/);
    expect(css).toMatch(/sotd-bed-wash-pulse 0\.9s cubic-bezier\(0\.37, 0, 0\.63, 1\)/);
  });
});
