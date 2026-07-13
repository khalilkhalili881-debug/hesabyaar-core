import { useMemo } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { getModules } from "@/lib/navigation/registry";
import { getCategories } from "@/lib/navigation/registry";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export function AutoBreadcrumbs() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const crumbs = useMemo(() => {
    const modules = getModules();
    const cats = getCategories();
    const segments = pathname.split("/").filter(Boolean);
    const out: { label: string; to?: string }[] = [];

    // Find matching module (longest match)
    const matched = modules
      .filter((m) => pathname === m.to || pathname.startsWith(m.to + "/"))
      .sort((a, b) => b.to.length - a.to.length)[0];

    if (matched) {
      const cat = cats.find((c) => c.id === matched.categoryId);
      if (cat) out.push({ label: cat.label });
      out.push({ label: matched.label, to: matched.to });
      // Any trailing segments after module path
      const tail = pathname.slice(matched.to.length).split("/").filter(Boolean);
      if (tail.length) {
        out.push({ label: tail.map(prettify).join(" / ") });
      }
    } else {
      segments.forEach((s, i) => {
        const to = "/" + segments.slice(0, i + 1).join("/");
        out.push({ label: prettify(s), to });
      });
    }
    return out;
  }, [pathname]);

  if (crumbs.length === 0) return null;

  return (
    <Breadcrumb className="hidden md:block">
      <BreadcrumbList>
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <span key={i} className="flex items-center gap-1.5">
              <BreadcrumbItem>
                {last || !c.to ? (
                  <BreadcrumbPage>{c.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link to={c.to}>{c.label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!last && <BreadcrumbSeparator />}
            </span>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function prettify(s: string) {
  if (/^[0-9a-f]{8}-/i.test(s)) return "Detail";
  return s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
