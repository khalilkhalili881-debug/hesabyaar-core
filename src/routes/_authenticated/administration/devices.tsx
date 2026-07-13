import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  auditLog,
  listDevices,
  registerCurrentDevice,
  removeDevice,
  renameDevice,
  revokeDevice,
  trustDevice,
  type TrustedDevice,
} from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/administration/devices")({
  component: DevicesPage,
  head: () => ({
    meta: [
      { title: "Trusted Devices — HesabYaar ERP" },
      {
        name: "description",
        content: "Manage trusted devices, review login history and revoke access.",
      },
    ],
  }),
});

function DevicesPage() {
  const [devices, setDevices] = useState<TrustedDevice[]>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    registerCurrentDevice();
    setDevices(listDevices());
  }, [tick]);

  const history = useMemo(() => auditLog().slice(0, 100), [tick]);
  const bump = () => setTick((t) => t + 1);

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <header className="space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          Administration · v1.8.7
        </p>
        <h1 className="text-2xl font-semibold">Trusted Devices</h1>
        <p className="text-sm text-muted-foreground">
          Every browser or device that signs in is recorded locally. Trust the ones you use
          often and revoke any you do not recognize.
        </p>
      </header>

      <section className="rounded-lg border bg-card p-4">
        <h2 className="mb-3 text-lg font-semibold">Registered devices</h2>
        {devices.length === 0 ? (
          <p className="text-sm text-muted-foreground">No devices recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3">Last active</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3" />
                </tr>
              </thead>
              <tbody>
                {devices.map((d) => (
                  <tr key={d.id} className="border-b last:border-0">
                    <td className="py-2 pr-3">
                      <input
                        className="w-full rounded border bg-background px-2 py-1"
                        defaultValue={d.name}
                        onBlur={(e) => {
                          if (e.target.value && e.target.value !== d.name) {
                            renameDevice(d.id, e.target.value);
                            bump();
                          }
                        }}
                      />
                      <div className="mt-1 truncate text-xs text-muted-foreground">
                        {d.userAgent}
                      </div>
                    </td>
                    <td className="py-2 pr-3 capitalize">{d.type}</td>
                    <td className="py-2 pr-3 text-xs text-muted-foreground">
                      {new Date(d.lastActiveAt).toLocaleString()}
                    </td>
                    <td className="py-2 pr-3">
                      {d.revoked ? (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">
                          revoked
                        </span>
                      ) : d.trusted ? (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700">
                          trusted
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                          new
                        </span>
                      )}
                    </td>
                    <td className="py-2 pr-3 text-right">
                      <div className="flex justify-end gap-2 text-xs">
                        {!d.revoked && (
                          <button
                            className="rounded border px-2 py-1"
                            onClick={() => {
                              trustDevice(d.id, !d.trusted);
                              bump();
                            }}
                          >
                            {d.trusted ? "Untrust" : "Trust"}
                          </button>
                        )}
                        {!d.revoked ? (
                          <button
                            className="rounded border px-2 py-1 text-destructive"
                            onClick={() => {
                              revokeDevice(d.id);
                              bump();
                            }}
                          >
                            Revoke
                          </button>
                        ) : (
                          <button
                            className="rounded border px-2 py-1 text-destructive"
                            onClick={() => {
                              removeDevice(d.id);
                              bump();
                            }}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-lg border bg-card p-4">
        <h2 className="mb-3 text-lg font-semibold">Login &amp; security history</h2>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">No audit events recorded yet.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {history.map((e) => (
              <li key={e.id} className="flex justify-between border-b py-1 last:border-0">
                <span>
                  <span className="mr-2 rounded bg-muted px-1.5 py-0.5 text-xs">
                    {e.kind.replace(/_/g, " ")}
                  </span>
                  {e.detail}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(e.at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="rounded-lg border bg-muted/30 p-4 text-xs text-muted-foreground">
        Device records are stored locally per browser. Certified authentication flows are not
        modified — this surface adds visibility and future-ready controls only.
      </footer>
    </div>
  );
}
