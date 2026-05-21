import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import OneOffHiveAsk from './OneOffHiveAsk';
import { cryptoFacts, marketFacts } from '../domain/sampleData';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('OneOffHiveAsk', () => {
  it('generates a crypto and aggressive stock answer from a one-off request', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<OneOffHiveAsk cryptoCandidates={cryptoFacts} stockCandidates={marketFacts} onSave={() => undefined} />);
    });

    await act(async () => {
      const input = container.querySelector<HTMLTextAreaElement>('[data-testid="one-off-request"]');
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set?.call(input, 'Find aggressive ideas and crypto');
      input!.dispatchEvent(new Event('input', { bubbles: true }));
      const select = container.querySelector<HTMLSelectElement>('[data-testid="one-off-category"]');
      select!.value = 'both';
      select!.dispatchEvent(new Event('change', { bubbles: true }));
      container.querySelector<HTMLButtonElement>('[data-testid="ask-hive-button"]')?.click();
    });

    expect(container.textContent).toContain('Hive answer');
    expect(container.textContent).toContain('Static research note');
    expect(container.textContent).toContain('no leverage');

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('saves the generated answer to the journal', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    let savedSummary = '';

    await act(async () => {
      root.render(
        <OneOffHiveAsk
          cryptoCandidates={cryptoFacts}
          stockCandidates={marketFacts}
          onSave={(recommendation) => {
            savedSummary = recommendation.masterSummary;
          }}
        />,
      );
    });

    await act(async () => {
      container.querySelector<HTMLButtonElement>('[data-testid="ask-hive-button"]')?.click();
    });
    await act(async () => {
      container.querySelector<HTMLButtonElement>('[data-testid="save-one-off-answer"]')?.click();
    });

    expect(savedSummary).toContain('One-off hive ask');

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
