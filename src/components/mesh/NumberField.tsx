import { useEffect, useState } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = {
  id: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  min?: number;
  step?: number;
  className?: string;
};

/** Numeric input that keeps what the user types and only commits valid numbers. */
export function NumberField({ id, value, onChange, prefix, min = 0, step, className }: Props) {
  const [text, setText] = useState(String(value));

  useEffect(() => {
    setText((current) => (Number(current) === value ? current : String(value)));
  }, [value]);

  return (
    <div className={cn("relative", className)}>
      {prefix ? (
        <span className="num pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
          {prefix}
        </span>
      ) : null}
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        {...(step !== undefined ? { step } : {})}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          const next = Number(e.target.value);
          if (e.target.value !== "" && Number.isFinite(next) && next >= min) onChange(next);
        }}
        onBlur={() => setText(String(value))}
        className={cn("num bg-card", prefix ? (prefix.length > 1 ? "pl-14" : "pl-8") : "")}
      />
    </div>
  );
}
