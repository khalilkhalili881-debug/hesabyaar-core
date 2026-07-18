/**
 * QuickViewDrawer — right-side slide-over showing a summary of a
 * master-data record without leaving the current transaction.
 *
 * <QuickViewDrawer open={!!viewCtrl.viewingId} onOpenChange={(o)=>!o&&viewCtrl.close()}
 *   title="Customer" >
 *   {viewCtrl.viewingId ? <CustomerSummary id={viewCtrl.viewingId} /> : null}
 * </QuickViewDrawer>
 */
"use client";

import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function QuickViewDrawer({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          {description ? <SheetDescription>{description}</SheetDescription> : null}
        </SheetHeader>
        <div className="mt-4">{children}</div>
      </SheetContent>
    </Sheet>
  );
}

export function QuickViewSection({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-border py-3 last:border-b-0">
      <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="text-sm">{children}</div>
    </section>
  );
}
