import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const changeInputValue = (input: HTMLInputElement, value: string) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('uses edited portfolio values in the dashboard', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<App />);
    });

    expect(container.textContent).toContain('$50.00');

    await act(async () => {
      const input = container.querySelector<HTMLInputElement>('[data-testid="holding-current-price-GOOGL"]');
      changeInputValue(input!, '20');
    });

    expect(container.textContent).toContain('$60.00');

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('persists edited portfolio values after remounting', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    let root = createRoot(container);

    await act(async () => {
      root.render(<App />);
    });

    await act(async () => {
      const input = container.querySelector<HTMLInputElement>('[data-testid="holding-current-price-GOOGL"]');
      changeInputValue(input!, '20');
    });

    await act(async () => {
      root.unmount();
    });

    root = createRoot(container);

    await act(async () => {
      root.render(<App />);
    });

    expect(container.textContent).toContain('$60.00');

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
