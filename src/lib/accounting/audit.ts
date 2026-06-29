import { getRequestHeader, getRequestIP } from "@tanstack/react-start/server";
import type { Supa } from "./_helpers";

export async function writeAudit(
  supabase: Supa,
  params: {
    companyId: string;
    entity: string;
    entityId?: string | null;
    action: string;
    userId: string;
    details?: Record<string, unknown>;
  },
) {
  let ip: string | null = null;
  let ua: string | null = null;
  try {
    ip = getRequestIP({ xForwardedFor: true }) ?? null;
    ua = getRequestHeader("user-agent") ?? null;
  } catch {
    /* outside a request context */
  }
  await supabase.from("audit_trail").insert({
    company_id: params.companyId,
    entity: params.entity,
    entity_id: params.entityId ?? null,
    action: params.action,
    user_id: params.userId,
    ip_address: ip,
    user_agent: ua,
    details: (params.details ?? null) as never,
  });
}
