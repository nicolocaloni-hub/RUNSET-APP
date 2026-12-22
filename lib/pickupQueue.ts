// Pickups confirmed without signal wait on this device and are sent when the network is back.
const queueKey = (productionId: string) => `runset:pickup-queue:${productionId}`;

export function readQueue(productionId: string): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(queueKey(productionId)) ?? "[]");
    return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function writeQueue(productionId: string, ids: string[]) {
  try {
    if (ids.length) localStorage.setItem(queueKey(productionId), JSON.stringify(ids));
    else localStorage.removeItem(queueKey(productionId));
  } catch {
    /* Storage blocked: the pickup stays only in memory for this session. */
  }
}

export const enqueue = (productionId: string, id: string) =>
  writeQueue(productionId, [...new Set([...readQueue(productionId), id])]);

/**
 * Sends the queue. Network failures stay queued; anything the server refuses is dropped and returned.
 * Ids leave the queue one by one, so a pickup confirmed while sending is not lost.
 */
export async function flushQueue(
  productionId: string,
  send: (id: string) => Promise<unknown>,
  isNetworkError: (cause: unknown) => boolean,
): Promise<{ sent: number; refused: unknown[] }> {
  let sent = 0;
  const refused: unknown[] = [];
  for (const id of readQueue(productionId)) {
    try {
      await send(id);
      sent++;
    } catch (cause) {
      if (isNetworkError(cause)) continue;
      refused.push(cause);
    }
    writeQueue(productionId, readQueue(productionId).filter((queued) => queued !== id));
  }
  return { sent, refused };
}
