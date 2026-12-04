import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { OUTBOX_KEYS } from "../outbox-keys";

const store = new Map<string, string>();
let online = false;
beforeEach(() => {
  vi.resetModules();
  store.clear();
  online = false;
  vi.stubGlobal("window", {});
  vi.stubGlobal("navigator", { get onLine() { return online; } });
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
});
afterEach(() => vi.unstubAllGlobals());

async function setup() {
  const m = await import("../outbox");
  m.outbox.setOwner("user-a");
  m.outbox.setIdentityVerifier(async () => "user-a");
  return m;
}

describe("offline financial entry replay", () => {
  for (const [kind, key] of Object.entries(OUTBOX_KEYS)) {
    it(`saves ${kind} on device offline and sends it once after reconnect`, async () => {
      const { outbox, runOrQueue } = await setup();
      const save = vi.fn().mockResolvedValue({ id: "server-record" });
      outbox.register(key, save);
      const payload = { companyId: "company-a", amount: 125, reference: "Offline test" };
      const result = await runOrQueue(key, kind, payload, save);
      expect(result.queued).toBe(true);
      expect(save).not.toHaveBeenCalled();
      expect(JSON.parse(store.get("ekhata.offline.outbox.v1") ?? "[]")).toHaveLength(1);
      online = true;
      expect(await outbox.flush()).toBe(1);
      expect(save).toHaveBeenCalledExactlyOnceWith(payload);
      expect(outbox.list()).toEqual([]);
      expect(await outbox.flush()).toBe(0);
    });
  }
  it("keeps draft edits in the same queued entry", async () => {
    const { outbox, runOrQueue } = await setup();
    const item = outbox.enqueue(OUTBOX_KEYS.journal, "Journal", { amount: 25 });
    const save = vi.fn();
    const r = await runOrQueue(OUTBOX_KEYS.journal, "Updated journal", { amount: 50 }, save, item.id);
    expect(r.queued).toBe(true);
    expect(outbox.list()).toHaveLength(1);
    expect(outbox.list()[0]?.data).toEqual({ amount: 50 });
    expect(save).not.toHaveBeenCalled();
  });
  it("does not replay another user's device work", async () => {
    const { outbox } = await setup();
    const save = vi.fn();
    outbox.register(OUTBOX_KEYS.treasury, save);
    outbox.enqueue(OUTBOX_KEYS.treasury, "Payment", { amount: 75 });
    outbox.setOwner("user-b");
    online = true;
    expect(outbox.list()).toEqual([]);
    expect(await outbox.flush()).toBe(0);
    expect(save).not.toHaveBeenCalled();
    outbox.setOwner("user-a");
    expect(outbox.list()).toHaveLength(1);
  });
  it("holds rejected writes without dropping them or retrying repeatedly", async () => {
    const { outbox } = await setup();
    const save = vi.fn().mockRejectedValue(new Error("Only draft transactions can be edited"));
    outbox.register(OUTBOX_KEYS.treasury, save);
    outbox.enqueue(OUTBOX_KEYS.treasury, "Payment", { amount: 75 });
    online = true;
    expect(await outbox.flush()).toBe(0);
    expect(outbox.list()[0]?.state).toBe("failed");
    expect(outbox.list()[0]?.lastError).toBe("Only draft transactions can be edited");
    await outbox.flush();
    expect(save).toHaveBeenCalledTimes(1);
  });
  it("does not automatically duplicate a write after a lost response", async () => {
    const { outbox } = await setup();
    const save = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    outbox.register(OUTBOX_KEYS.journal, save);
    outbox.enqueue(OUTBOX_KEYS.journal, "Journal", { amount: 75 });
    online = true;
    await outbox.flush();
    expect(outbox.list()[0]?.state).toBe("review");
    await outbox.flush();
    expect(save).toHaveBeenCalledTimes(1);
  });
  it("retains data when device storage is full and never reports a successful save", async () => {
    const { outbox } = await setup();
    const first = outbox.enqueue(OUTBOX_KEYS.journal, "First", { amount: 75 });
    vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: () => { throw new Error("Quota exceeded"); } });
    expect(() => outbox.enqueue(OUTBOX_KEYS.journal, "Second", { amount: 25 })).toThrow("Quota exceeded");
    expect(outbox.list()).toEqual([first]);
  });
  it("has stable snapshots until queued data changes", async () => {
    const { outbox } = await setup();
    expect(outbox.list()).toBe(outbox.list());
    outbox.enqueue(OUTBOX_KEYS.stock, "Stock", { amount: 75 });
    expect(outbox.list()).toBe(outbox.list());
  });
});
