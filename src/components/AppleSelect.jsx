import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
export function AppleSelect({
  value,
  options,
  onChange,
  ariaLabel,
  placeholder = "Select\u2026",
  prefix,
  size = "md",
  align = "left",
  className = "",
  buttonClassName = "",
  fullWidth = false,
  onClickStopPropagation = false
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const listRef = useRef(null);
  const selectedOption = options.find((o) => o.value === value);
  useEffect(() => {
    if (!open) return;
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);
  useEffect(() => {
    if (open) {
      const idx = options.findIndex((o) => o.value === value);
      setActiveIndex(idx >= 0 ? idx : 0);
    }
  }, [open, options, value]);
  function handleKeyDown(e) {
    if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      }
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else if (activeIndex >= 0 && options[activeIndex]) {
        onChange(options[activeIndex].value);
        setOpen(false);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      else setActiveIndex((prev) => (prev + 1) % options.length);
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      else setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
    }
  }
  const sizeClasses = size === "sm" ? "h-8 pl-3 pr-8 text-[12.5px] rounded-[10px]" : size === "lg" ? "h-11 pl-3.5 pr-9 text-[14px] rounded-[12px]" : "h-10 pl-3.5 pr-9 text-[13px] rounded-[11px]";
  const iconSize = size === "sm" ? "w-3.5 h-3.5 right-2.5" : "w-4 h-4 right-3";
  return <div
    ref={containerRef}
    className={`relative ${fullWidth ? "w-full" : "inline-block"} ${className}`}
    onClick={(e) => {
      if (onClickStopPropagation) e.stopPropagation();
    }}
  >
      <button
    type="button"
    role="combobox"
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-label={ariaLabel}
    onKeyDown={handleKeyDown}
    onClick={() => setOpen((prev) => !prev)}
    className={`relative flex items-center justify-between gap-2 ${fullWidth ? "w-full" : "w-auto min-w-[126px]"} ${sizeClasses} bg-white border font-medium text-left transition-all duration-150 whitespace-nowrap select-none shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${open ? "border-[#2A7CED] ring-3 ring-[#2A7CED]/15 text-[#172033]" : "border-black/[0.09] hover:border-black/[0.18] text-[#172033]"} ${buttonClassName}`}
  >
        <span className="truncate">
          {prefix ? <span className="text-[#697386] font-normal mr-1">{prefix}</span> : null}
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
    className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#697386] transition-transform duration-150 ${iconSize} ${open ? "rotate-180 text-[#2A7CED]" : ""}`}
  />
      </button>

      {open && <div
    ref={listRef}
    role="listbox"
    aria-label={ariaLabel}
    className={`absolute z-50 mt-1.5 min-w-full w-max max-w-[280px] max-h-[260px] overflow-y-auto lv-scroll p-1.5 rounded-[14px] bg-white/95 backdrop-blur-xl border border-black/[0.08] shadow-[0_14px_36px_rgba(23,32,51,0.14),0_2px_8px_rgba(23,32,51,0.06)] animate-apple-popover ${align === "right" ? "right-0" : "left-0"}`}
  >
          {options.map((opt, idx) => {
    const isSelected = opt.value === value;
    const isActive = idx === activeIndex;
    return <button
      key={opt.value}
      type="button"
      role="option"
      aria-selected={isSelected}
      onMouseEnter={() => setActiveIndex(idx)}
      onClick={() => {
        onChange(opt.value);
        setOpen(false);
      }}
      className={`w-full px-3 py-2 rounded-[9px] text-left flex items-center justify-between gap-4 transition-colors duration-100 ${isSelected ? "bg-[#EAF2FF]/80 text-[#1766CC]" : isActive ? "bg-[#F2F4F8] text-[#172033]" : "text-[#172033] hover:bg-[#F2F4F8]"}`}
    >
                <div className="min-w-0">
                  <span className="block text-[13px] font-medium truncate">
                    {opt.label}
                  </span>
                  {opt.hint && <span className="block text-[11.5px] text-[#697386] truncate">
                      {opt.hint}
                    </span>}
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#2A7CED] shrink-0" />}
              </button>;
  })}
        </div>}
    </div>;
}
