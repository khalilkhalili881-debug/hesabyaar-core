/**
 * SmartLookup — enterprise-grade searchable dropdown with Add / Edit / View,
 * favorites, recent items, keyboard navigation, and auto-select on create.
 *
 * Consumer pattern:
 *
 *   <SmartLookup
 *     scope="sales.customer"
 *     items={customers}                       // {id,label,sublabel?,keywords?}
 *     value={form.customerId}
 *     onChange={(id) => form.set('customerId', id)}
 *     placeholder="Select customer..."
 *     onRequestCreate={() => createCtrl.requestOpen()}
 *     onRequestEdit={(id) => editCtrl.edit(id)}
 *     onRequestView={(id) => viewCtrl.view(id)}
 *   />
 *
 * Then render <InlineCreateDialog>, <InlineEditDialog>, <QuickViewDrawer>
 * alongside — this component is UI-only and does not own the dialogs.
 */
"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Plus, Pencil, Eye, Star, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { filterAndRank, type Searchable } from "@/lib/lookup/search";
import { useLookupCache } from "@/lib/lookup/hooks";

export interface SmartLookupProps<T extends Searchable> {
  scope: string;
  items: T[];
  value?: string | null;
  onChange: (id: string, item: T) => void;
  placeholder?: string;
  disabled?: boolean;
  emptyLabel?: string;
  createLabel?: string;
  onRequestCreate?: () => void;
  onRequestEdit?: (id: string) => void;
  onRequestView?: (id: string) => void;
  className?: string;
  /** Optional: hide the row actions (edit/view/favorite). */
  compact?: boolean;
}

export function SmartLookup<T extends Searchable>({
  scope,
  items,
  value,
  onChange,
  placeholder = "Search...",
  disabled,
  emptyLabel = "No results.",
  createLabel = "Add new",
  onRequestCreate,
  onRequestEdit,
  onRequestView,
  className,
  compact,
}: SmartLookupProps<T>) {
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const cache = useLookupCache(scope);

  const byId = React.useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const selected = value ? byId.get(value) : undefined;

  const filtered = React.useMemo(() => filterAndRank(items, q), [items, q]);
  const favItems = React.useMemo(
    () => cache.favorites.map((id) => byId.get(id)).filter(Boolean) as T[],
    [cache.favorites, byId],
  );
  const recentItems = React.useMemo(
    () =>
      cache.recent
        .filter((id) => !cache.favorites.includes(id))
        .map((id) => byId.get(id))
        .filter(Boolean) as T[],
    [cache.recent, cache.favorites, byId],
  );

  const commit = (item: T) => {
    cache.markRecent(item.id);
    onChange(item.id, item);
    setOpen(false);
    setQ("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn("w-full justify-between font-normal", className)}
        >
          <span className={cn("truncate", !selected && "text-muted-foreground")}>
            {selected ? selected.label : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[min(28rem,90vw)] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            value={q}
            onValueChange={setQ}
            placeholder={placeholder}
            aria-label={placeholder}
          />
          <CommandList>
            <CommandEmpty>
              <div className="flex flex-col items-center gap-2 py-4 text-sm">
                <span className="text-muted-foreground">{emptyLabel}</span>
                {onRequestCreate ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setOpen(false);
                      onRequestCreate();
                    }}
                  >
                    <Plus className="mr-1 h-4 w-4" />
                    {createLabel}
                    {q ? `: "${q}"` : ""}
                  </Button>
                ) : null}
              </div>
            </CommandEmpty>

            {onRequestCreate ? (
              <CommandGroup>
                <CommandItem
                  value="__create__"
                  onSelect={() => {
                    setOpen(false);
                    onRequestCreate();
                  }}
                  className="text-primary"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  {createLabel}
                  {q ? ` "${q}"` : "..."}
                </CommandItem>
              </CommandGroup>
            ) : null}

            {favItems.length > 0 && !q ? (
              <>
                <CommandSeparator />
                <CommandGroup heading="Favorites">
                  {favItems.map((it) => (
                    <LookupRow
                      key={`fav-${it.id}`}
                      item={it}
                      selected={it.id === value}
                      isFav
                      compact={compact}
                      onPick={commit}
                      onToggleFav={cache.toggleFavorite}
                      onEdit={onRequestEdit}
                      onView={onRequestView}
                    />
                  ))}
                </CommandGroup>
              </>
            ) : null}

            {recentItems.length > 0 && !q ? (
              <>
                <CommandSeparator />
                <CommandGroup heading="Recent">
                  {recentItems.map((it) => (
                    <LookupRow
                      key={`rec-${it.id}`}
                      item={it}
                      selected={it.id === value}
                      compact={compact}
                      recent
                      onPick={commit}
                      onToggleFav={cache.toggleFavorite}
                      onEdit={onRequestEdit}
                      onView={onRequestView}
                    />
                  ))}
                </CommandGroup>
              </>
            ) : null}

            <CommandSeparator />
            <CommandGroup heading={q ? "Matches" : "All"}>
              {filtered.slice(0, 100).map((it) => (
                <LookupRow
                  key={it.id}
                  item={it}
                  selected={it.id === value}
                  isFav={cache.favorites.includes(it.id)}
                  compact={compact}
                  onPick={commit}
                  onToggleFav={cache.toggleFavorite}
                  onEdit={onRequestEdit}
                  onView={onRequestView}
                />
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

interface RowProps<T extends Searchable> {
  item: T;
  selected: boolean;
  isFav?: boolean;
  recent?: boolean;
  compact?: boolean;
  onPick: (item: T) => void;
  onToggleFav: (id: string) => void;
  onEdit?: (id: string) => void;
  onView?: (id: string) => void;
}

function LookupRow<T extends Searchable>({
  item,
  selected,
  isFav,
  recent,
  compact,
  onPick,
  onToggleFav,
  onEdit,
  onView,
}: RowProps<T>) {
  return (
    <CommandItem
      value={item.id}
      onSelect={() => onPick(item)}
      className="group flex items-center gap-2"
    >
      <Check className={cn("h-4 w-4", selected ? "opacity-100" : "opacity-0")} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm">{item.label}</div>
        {item.sublabel ? (
          <div className="truncate text-xs text-muted-foreground">{item.sublabel}</div>
        ) : null}
      </div>
      {recent ? <Clock className="h-3.5 w-3.5 opacity-50" aria-hidden /> : null}
      {!compact ? (
        <div className="ml-auto flex items-center gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
          <IconBtn
            label={isFav ? "Unfavorite" : "Favorite"}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFav(item.id);
            }}
          >
            <Star className={cn("h-3.5 w-3.5", isFav && "fill-current text-yellow-500")} />
          </IconBtn>
          {onView ? (
            <IconBtn
              label="Quick view"
              onClick={(e) => {
                e.stopPropagation();
                onView(item.id);
              }}
            >
              <Eye className="h-3.5 w-3.5" />
            </IconBtn>
          ) : null}
          {onEdit ? (
            <IconBtn
              label="Quick edit"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(item.id);
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
            </IconBtn>
          ) : null}
        </div>
      ) : null}
    </CommandItem>
  );
}

function IconBtn({
  label,
  children,
  onClick,
}: {
  label: string;
  children: React.ReactNode;
  onClick: (e: React.MouseEvent) => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="inline-flex h-6 w-6 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
    >
      {children}
    </button>
  );
}
