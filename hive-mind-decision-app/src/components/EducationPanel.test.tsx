import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import EducationPanel from './EducationPanel';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('EducationPanel', () => {
  it('lets the user generate a new investing tip', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<EducationPanel />);
    });

    const initialTip = container.querySelector('[data-testid="active-tip"]')?.textContent;

    await act(async () => {
      container.querySelector<HTMLButtonElement>('[data-testid="new-tip-button"]')?.click();
    });

    expect(container.querySelector('[data-testid="active-tip"]')?.textContent).not.toBe(initialTip);

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
