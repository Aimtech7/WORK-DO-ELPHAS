"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { useLayout } from "@/contexts/LayoutContext"

const useIsRtl = () => {
  try {
    const { position } = useLayout();
    return position === 'right';
  } catch {
    if (typeof document !== 'undefined') {
      return document.documentElement.dir === 'rtl' || document.documentElement.getAttribute('dir') === 'rtl';
    }
    return false;
  }
};

interface DatePickerProps {
  selected?: Date
  onSelect?: (date: Date | undefined) => void
  onChange?: (date: Date | undefined) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  dir?: "ltr" | "rtl"
}

export function DatePicker({
  selected,
  onSelect,
  onChange,
  placeholder = "Pick a date",
  disabled = false,
  className,
  dir,
}: DatePickerProps) {
  const isRtl = useIsRtl();
  const direction = dir || (isRtl ? "rtl" : "ltr");
  const [date, setDate] = React.useState<string>(selected ? format(selected, 'yyyy-MM-dd') : '');
  
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDate(e.target.value);
    
    if (e.target.value) {
      const newDate = new Date(e.target.value);
      if (onSelect) onSelect(newDate);
      if (onChange) onChange(newDate);
    } else {
      if (onSelect) onSelect(undefined);
      if (onChange) onChange(undefined);
    }
  };
  
  React.useEffect(() => {
    if (selected) {
      setDate(format(selected, 'yyyy-MM-dd'));
    } else {
      setDate('');
    }
  }, [selected]);

  return (
    <div className={cn("relative w-auto", className)} dir={direction}>
      <CalendarIcon
        className={cn(
          "absolute top-2.5 h-4 w-4 text-muted-foreground pointer-events-none z-10",
          direction === "rtl" ? "right-2.5" : "left-2.5"
        )}
      />
      <Input
        type="date"
        value={date}
        onChange={handleDateChange}
        dir={direction}
        className={cn(
          "w-[240px] text-start",
          direction === "rtl" ? "pr-9 pl-3" : "pl-9 pr-3"
        )}
        disabled={disabled}
      />
    </div>
  )
}