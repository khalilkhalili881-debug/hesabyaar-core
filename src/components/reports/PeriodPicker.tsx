import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { currentPeriod, previousPeriod, PERIOD_LABELS, type PeriodPreset, type PeriodRange } from "@/lib/reports/periods";

export type PeriodPickerValue = { preset: PeriodPreset; current: PeriodRange; previous: PeriodRange };

export function PeriodPicker({
  value, onChange, showCompare = true,
}: {
  value: PeriodPickerValue;
  onChange: (v: PeriodPickerValue) => void;
  showCompare?: boolean;
}) {
  const [customFrom, setCustomFrom] = useState(value.current.from);
  const [customTo, setCustomTo] = useState(value.current.to);
  const [prevFrom, setPrevFrom] = useState(value.previous.from);
  const [prevTo, setPrevTo] = useState(value.previous.to);

  function setPreset(p: PeriodPreset) {
    if (p === "custom") {
      onChange({ preset: p,
        current: { from: customFrom, to: customTo, label: "Custom" },
        previous: { from: prevFrom, to: prevTo, label: "Previous" } });
      return;
    }
    const cur = currentPeriod(p);
    const prev = previousPeriod(p);
    setCustomFrom(cur.from); setCustomTo(cur.to);
    setPrevFrom(prev.from); setPrevTo(prev.to);
    onChange({ preset: p, current: cur, previous: prev });
  }

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="w-[160px]">
        <label className="text-xs text-muted-foreground">Period</label>
        <Select value={value.preset} onValueChange={(v) => setPreset(v as PeriodPreset)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {(Object.keys(PERIOD_LABELS) as PeriodPreset[]).map((p) => (
              <SelectItem key={p} value={p}>{PERIOD_LABELS[p]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="text-xs text-muted-foreground">From</label>
        <Input type="date" value={value.current.from} onChange={(e) => {
          const from = e.target.value;
          onChange({ ...value, preset: "custom", current: { ...value.current, from } });
        }} className="w-[150px]" />
      </div>
      <div>
        <label className="text-xs text-muted-foreground">To</label>
        <Input type="date" value={value.current.to} onChange={(e) => {
          const to = e.target.value;
          onChange({ ...value, preset: "custom", current: { ...value.current, to } });
        }} className="w-[150px]" />
      </div>
      {showCompare && (
        <>
          <div className="border-l pl-2 ml-1">
            <label className="text-xs text-muted-foreground">Compare from</label>
            <Input type="date" value={value.previous.from} onChange={(e) => onChange({ ...value, previous: { ...value.previous, from: e.target.value } })} className="w-[150px]" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Compare to</label>
            <Input type="date" value={value.previous.to} onChange={(e) => onChange({ ...value, previous: { ...value.previous, to: e.target.value } })} className="w-[150px]" />
          </div>
        </>
      )}
      <Button variant="outline" size="sm" onClick={() => setPreset(value.preset)}>Reset</Button>
    </div>
  );
}

export function defaultPeriod(preset: PeriodPreset = "month"): PeriodPickerValue {
  return {
    preset,
    current: currentPeriod(preset),
    previous: previousPeriod(preset),
  };
}
