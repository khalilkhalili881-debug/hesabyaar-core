import { useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Back + Close controls shown on every page below the dashboard. */
export function PageNavBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const router = useRouter();
  const navigate = useNavigate();
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0 || pathname === "/dashboard") return null;
  const parent = parts.length > 1 ? "/" + parts.slice(0, -1).join("/") : "/dashboard";
  const back = () => {
    if (typeof window !== "undefined" && window.history.length > 1) router.history.back();
    else navigate({ to: parent });
  };
  return (
    <div className="mb-3 flex items-center justify-between gap-2 print:hidden">
      <Button variant="ghost" size="sm" onClick={back} className="gap-1.5">
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
        <span>Back</span>
      </Button>
      <Button variant="ghost" size="icon" aria-label="Close" onClick={() => navigate({ to: parent })}>
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}
