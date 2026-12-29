import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import { addMonthsISO, formatShortDate, getTodayISO } from "../utils/dates";
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
function parseISO(iso) {
  if (!iso || iso.length < 10) return null;
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return null;
  return { year: y, month: m - 1, day: d };
}
function toISO(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
export function AppleDatePicker({
  value,
  onChange,
  ariaLabel,
  placeholder = "Select date",
  size = "md",
  align = "left",
  minDate,
  showPresets = false,
  presetBaseDate,
  allowClear = false,
  className = ""
}) {
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(() => parseISO(value)?.year ?? (/* @__PURE__ */ new Date()).getFullYear());
  const [viewMonth, setViewMonth] = useState(() => parseISO(value)?.month ?? (/* @__PURE__ */ new Date()).getMonth());
  const containerRef = useRef(null);
  const todayISO = getTodayISO();
  useEffect(() => {
    if (!open) return;
    const parsed = parseISO(value) || parseISO(presetBaseDate) || parseISO(todayISO);
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
  }, [open, value, presetBaseDate, todayISO]);
  useEffect(() => {
    if (!open) return;
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);
  const calendarDays = useMemo(() => {
    const firstDayWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();
    const cells = [];
    for (let i = firstDayWeekday - 1; i >= 0; i--) {
      const prevMonth2 = viewMonth === 0 ? 11 : viewMonth - 1;
      const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear;
      const day = daysInPrevMonth - i;
      cells.push({ iso: toISO(prevYear, prevMonth2, day), day, inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ iso: toISO(viewYear, viewMonth, d), day: d, inMonth: true });
    }
    const remaining = 42 - cells.length;
    const nextMonth2 = viewMonth === 11 ? 0 : viewMonth + 1;
    const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear;
    for (let d = 1; d <= remaining; d++) {
      cells.push({ iso: toISO(nextYear, nextMonth2, d), day: d, inMonth: false });
    }
    return cells;
  }, [viewYear, viewMonth]);
  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }
  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }
  function applyPreset(iso) {
    onChange(iso);
    setOpen(false);
  }
  const sizeClasses = size === "sm" ? "h-9 pl-3 pr-9 text-[13px] rounded-[10px]" : size === "lg" ? "h-11 pl-3.5 pr-10 text-[14px] rounded-[12px]" : "h-10 pl-3.5 pr-9 text-[13.5px] rounded-[11px]";
  const baseForPresets = presetBaseDate || value || todayISO;
  return <div ref={containerRef} className={`relative w-full ${className}`}>
      <button
    type="button"
    aria-label={ariaLabel}
    aria-expanded={open}
    onClick={() => setOpen((p) => !p)}
    className={`relative w-full flex items-center justify-between gap-2 ${sizeClasses} bg-white border text-left transition-all duration-150 tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${open ? "border-[#2A7CED] ring-3 ring-[#2A7CED]/15 text-[#172033]" : "border-black/[0.09] hover:border-black/[0.18] text-[#172033]"}`}
  >
        <span className={`truncate ${value ? "text-[#172033] font-medium" : "text-[#8E98A8]"}`}>
          {value ? formatShortDate(value) : placeholder}
        </span>
        <Calendar
    className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${open ? "text-[#2A7CED]" : "text-[#697386]"}`}
  />
      </button>

      {open && <div
    className={`absolute z-50 mt-2 w-[292px] max-w-[calc(100vw-2rem)] p-3.5 rounded-[18px] bg-white/95 backdrop-blur-xl border border-black/[0.08] shadow-[0_18px_42px_rgba(23,32,51,0.16),0_2px_8px_rgba(23,32,51,0.06)] animate-apple-popover ${align === "right" ? "right-0" : "left-0"}`}
  >
          {
    /* Month / Year header */
  }
          <div className="flex items-center justify-between mb-3 px-0.5">
            <div className="text-[14px] font-semibold text-[#172033] tracking-[-0.01em] tabular-nums">
              {MONTHS[viewMonth]} {viewYear}
            </div>
            <div className="flex items-center gap-1">
              <button
    type="button"
    onClick={prevMonth}
    className="w-7 h-7 rounded-full flex items-center justify-center text-[#4E5A6E] hover:bg-[#F2F4F8] hover:text-[#172033] transition-colors"
    aria-label="Previous month"
  >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
    type="button"
    onClick={nextMonth}
    className="w-7 h-7 rounded-full flex items-center justify-center text-[#4E5A6E] hover:bg-[#F2F4F8] hover:text-[#172033] transition-colors"
    aria-label="Next month"
  >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {
    /* Weekday row */
  }
          <div className="grid grid-cols-7 mb-1.5">
            {WEEKDAYS.map((wd) => <div
    key={wd}
    className="h-7 flex items-center justify-center text-[11px] font-semibold text-[#8E98A8]"
  >
                {wd}
              </div>)}
          </div>

          {
    /* Days grid */
  }
          <div className="grid grid-cols-7 gap-y-0.5">
            {calendarDays.map((cell) => {
    const isSelected = value === cell.iso;
    const isToday = cell.iso === todayISO;
    const isDisabled = Boolean(minDate && cell.iso < minDate);
    return <button
      key={cell.iso}
      type="button"
      disabled={isDisabled}
      onClick={() => {
        onChange(cell.iso);
        setOpen(false);
      }}
      className={`w-9 h-9 mx-auto rounded-full text-[13px] tabular-nums flex items-center justify-center transition-all duration-100 ${isSelected ? "bg-[#2A7CED] text-white font-semibold shadow-sm shadow-[#2A7CED]/30" : isDisabled ? "text-[#D0D5DD] cursor-not-allowed" : isToday ? "text-[#2A7CED] font-semibold ring-1 ring-inset ring-[#2A7CED]/40 hover:bg-[#EAF2FF]" : cell.inMonth ? "text-[#172033] font-medium hover:bg-[#F2F4F8]" : "text-[#A0A8B8] hover:bg-[#F7F8FA]"}`}
    >
                  {cell.day}
                </button>;
  })}
          </div>

          {
    /* Quick presets & footer */
  }
          <div className="mt-3 pt-2.5 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1">
              {showPresets ? <>
                  <button
    type="button"
    onClick={() => applyPreset(addMonthsISO(baseForPresets, 6))}
    className="px-2 h-7 rounded-lg text-[11.5px] font-medium text-[#4E5A6E] hover:text-[#1766CC] hover:bg-[#EAF2FF] transition-colors"
  >
                    +6m
                  </button>
                  <button
    type="button"
    onClick={() => applyPreset(addMonthsISO(baseForPresets, 12))}
    className="px-2 h-7 rounded-lg text-[11.5px] font-medium text-[#4E5A6E] hover:text-[#1766CC] hover:bg-[#EAF2FF] transition-colors"
  >
                    +1 yr
                  </button>
                  <button
    type="button"
    onClick={() => applyPreset(addMonthsISO(baseForPresets, 24))}
    className="px-2 h-7 rounded-lg text-[11.5px] font-medium text-[#4E5A6E] hover:text-[#1766CC] hover:bg-[#EAF2FF] transition-colors"
  >
                    +2 yrs
                  </button>
                </> : <button
    type="button"
    onClick={() => applyPreset(todayISO)}
    className="px-2.5 h-7 rounded-lg text-[12px] font-medium text-[#2A7CED] hover:bg-[#EAF2FF] transition-colors"
  >
                  Today
                </button>}
            </div>

            {allowClear && value ? <button
    type="button"
    onClick={() => {
      onChange("");
      setOpen(false);
    }}
    className="inline-flex items-center gap-0.5 px-2 h-7 rounded-lg text-[11.5px] font-medium text-[#697386] hover:text-[#DC4545] hover:bg-[#FDF2F2] transition-colors"
  >
                <X className="w-3 h-3" />
                <span>Clear</span>
              </button> : showPresets ? <button
    type="button"
    onClick={() => applyPreset(todayISO)}
    className="px-2 h-7 rounded-lg text-[11.5px] font-medium text-[#2A7CED] hover:bg-[#EAF2FF] transition-colors"
  >
                Today
              </button> : null}
          </div>
        </div>}
    </div>;
}
