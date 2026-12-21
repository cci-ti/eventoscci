// One process shares a bounded pool. The database claim arbitrates between instances.
export function createOutboxWorker(run: () => Promise<void>) {
  let active: Promise<void> | undefined;
  let requested = false;
  return function schedule(): Promise<void> {
    requested = true;
    if (!active) {
      active = (async () => {
        try {
          do {
            requested = false;
            await run();
          } while (requested);
        } finally {
          active = undefined;
        }
      })();
    }
    return active;
  };
}

export async function processOutboxBatch<T>(rows: T[], deliver: (row: T) => Promise<void>) {
  let index = 0;
  await Promise.all(Array.from({ length: Math.min(5, rows.length) }, async () => {
    while (index < rows.length) await deliver(rows[index++]);
  }));
}
