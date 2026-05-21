export interface MutationQueue {
  enqueue<T>(operation: () => Promise<T>): Promise<T>;
}

export function createMutationQueue(): MutationQueue {
  let tail: Promise<void> = Promise.resolve();

  return {
    enqueue<T>(operation: () => Promise<T>): Promise<T> {
      const operationPromise = tail.catch(() => undefined).then(operation);
      tail = operationPromise.then(
        () => undefined,
        () => undefined
      );
      return operationPromise;
    }
  };
}
