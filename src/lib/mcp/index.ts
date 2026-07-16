import { auth, defineMcp } from "@lovable.dev/mcp-js";
import whoamiTool from "./tools/whoami";
import listPartnersTool from "./tools/list-partners";

// The OAuth issuer MUST be the direct Supabase host. VITE_SUPABASE_PROJECT_ID
// is inlined by Vite at build time. The fallback keeps the issuer well-formed
// during throwaway evals; the real ref is injected in the published build.
const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "hesabyaar-mcp",
  title: "HesabYaar ERP",
  version: "0.1.0",
  instructions:
    "Read-only tools for HesabYaar ERP. Use `whoami` to verify the connection and `list_partners` to browse the signed-in user's partners (RLS-scoped).",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [whoamiTool, listPartnersTool],
});
