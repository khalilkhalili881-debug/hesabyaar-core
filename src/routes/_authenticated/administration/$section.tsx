import { pageHead } from "@/lib/branding/page-head";
import type { ReactNode } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Circle, Clock, Eye, Sparkles } from "lucide-react";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import {
  ADMIN_SECTIONS,
  findAdminSection,
  type AdminItem,
  type AdminItemStatus,
} from "@/lib/administration/sections";

export const Route = createFileRoute("/_authenticated/administration/$section")({
  head: ({ params }) => {
    const section = findAdminSection(params.section);
    return pageHead(`${section?.title ?? "Administration"} | eKhata`, section?.tagline ?? "Manage your eKhata business workspace.");
  },

  loader: ({ params }) => {
    const section = findAdminSection(params.section);
    if (!section) throw notFound();
    return { section };
  },
  component: AdministrationSection,
  notFoundComponent: () => (
    <PageContainer>
      <PageHeader title="Section not found" description="This administration surface does not exist." />
      <Link to="/administration" className="text-sm text-primary hover:underline">
        ← Back to Administration
      </Link>
    </PageContainer>
  ),
  errorComponent: ({ error }) => (
    <PageContainer>
      <PageHeader title="Unable to load section" description={error instanceof Error ? error.message : "Unknown error"} />
    </PageContainer>
  ),
});

const STATUS_META: Record<
  AdminItemStatus,
  { label: string; className: string; icon: ReactNode }
> = {
  available: {
    label: "Available",
    className: "border-success/30 bg-success/10 text-success",
    icon: <Circle className="h-2.5 w-2.5 fill-current" />,
  },
  beta: {
    label: "Beta",
    className: "border-info/30 bg-info/10 text-info",
    icon: <Sparkles className="h-3 w-3" />,
  },
  "read-only": {
    label: "Read only",
    className: "border-border bg-muted text-muted-foreground",
    icon: <Eye className="h-3 w-3" />,
  },
  "coming-soon": {
    label: "Coming soon",
    className: "border-warning/30 bg-warning/10 text-warning",
    icon: <Clock className="h-3 w-3" />,
  },
};

function AdministrationSection() {
  const { section: slug } = Route.useParams();
  const section = findAdminSection(slug);
  if (!section) {
    return (
      <PageContainer>
        <PageHeader title="Section not found" />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-3">
        <Link
          to="/administration"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Administration
        </Link>
      </div>
      <PageHeader
        title={`${section.emoji}  ${section.title}`}
        description={section.tagline}
        actions={<Badge variant="secondary">{section.groups.reduce((n, g) => n + g.items.length, 0)} settings</Badge>}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {section.groups.map((g) => (
          <SectionCard key={g.title} title={g.title}>
            <ul className="divide-y">
              {g.items.map((item) => (
                <AdminRow key={item.label} item={item} />
              ))}
            </ul>
          </SectionCard>
        ))}
      </div>

      {/* Cross-section navigator */}
      <SectionCard
        title="Jump to another module"
        className="mt-6"
        description="Explore the rest of the Administration Center."
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {ADMIN_SECTIONS.filter((s) => s.slug !== section.slug).map((s) => (
            <Link
              key={s.slug}
              to="/administration/$section"
              params={{ section: s.slug }}
              className="flex items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm hover:border-primary/40 hover:text-primary"
            >
              <span className="text-base leading-none">{s.emoji}</span>
              <span className="truncate">{s.title}</span>
            </Link>
          ))}
        </div>
      </SectionCard>
    </PageContainer>
  );
}

function AdminRow({ item }: { item: AdminItem }) {
  const status: AdminItemStatus = item.status ?? (item.to ? "available" : "coming-soon");
  const meta = STATUS_META[status];
  const clickable = Boolean(item.to);
  const body = (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <div className="truncate text-sm font-medium text-foreground">{item.label}</div>
        {item.description ? (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.description}</p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${meta.className}`}
        >
          {meta.icon}
          {meta.label}
        </span>
        {clickable ? <ArrowRight className="h-4 w-4 text-muted-foreground" /> : null}
      </div>
    </div>
  );

  return (
    <li>
      {clickable && item.to ? (
        <Link to={item.to} className="block rounded-md px-1 hover:bg-muted/50">
          {body}
        </Link>
      ) : (
        <div className="px-1 opacity-90">{body}</div>
      )}
    </li>
  );
}
