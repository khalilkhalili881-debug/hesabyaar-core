/**
 * InlineCreateDialog — thin modal wrapper for embedding an existing
 * Create form inside a transaction. The consumer supplies the form as
 * children and calls `onCreated(value)` when the save resolves.
 *
 * <InlineCreateDialog
 *   controller={createCtrl}
 *   title="Add Customer"
 *   footerHint="Save & Select · Save & New · Cancel"
 * >
 *   <CustomerForm
 *     mode="inline"
 *     onSaved={(row) => createCtrl.handleCreated(row)}
 *     onCancel={() => createCtrl.close()}
 *   />
 * </InlineCreateDialog>
 */
"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { InlineCreateController } from "@/lib/lookup/hooks";

export function InlineCreateDialog<T>({
  controller,
  title,
  description,
  children,
  size = "md",
}: {
  controller: InlineCreateController<T>;
  title: string;
  description?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const width =
    size === "xl"
      ? "sm:max-w-4xl"
      : size === "lg"
        ? "sm:max-w-2xl"
        : size === "sm"
          ? "sm:max-w-md"
          : "sm:max-w-xl";
  return (
    <Dialog open={controller.open} onOpenChange={(o) => (o ? null : controller.close())}>
      <DialogContent className={`${width} max-h-[90dvh] overflow-y-auto`}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export function InlineEditDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  size = "md",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const width =
    size === "xl"
      ? "sm:max-w-4xl"
      : size === "lg"
        ? "sm:max-w-2xl"
        : size === "sm"
          ? "sm:max-w-md"
          : "sm:max-w-xl";
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${width} max-h-[90dvh] overflow-y-auto`}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
