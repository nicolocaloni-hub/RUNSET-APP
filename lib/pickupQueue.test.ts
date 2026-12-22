import { beforeEach, describe, expect, it, vi } from "vitest";
import { enqueue, flushQueue, readQueue } from "./pickupQueue";

const memory = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => memory.get(k) ?? null,
  setItem: (k: string, v: string) => void memory.set(k, v),
  removeItem: (k: string) => void memory.delete(k),
});
beforeEach(() => memory.clear());

describe("flushQueue", () => {
  it("tiene in coda chi non ha rete e chi si aggiunge durante l'invio, e segnala i rifiuti", async () => {
    ["anna", "senza-rete", "vietato"].forEach((id) => enqueue("p", id));
    const result = await flushQueue(
      "p",
      async (id) => {
        if (id === "anna") enqueue("p", "nuovo");
        if (id === "senza-rete") throw new Error("network");
        if (id === "vietato") throw new Error("forbidden");
      },
      (cause) => (cause as Error).message === "network",
    );
    expect(result.sent).toBe(1);
    expect(result.refused).toHaveLength(1);
    expect(readQueue("p")).toEqual(["senza-rete", "nuovo"]);
  });
});
