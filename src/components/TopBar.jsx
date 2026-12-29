import { useEffect, useRef, useState } from "react";
import { Bell, Plus, Search, ShieldCheck, Check, ArrowUpRight } from "lucide-react";
import { evaluateProductWarranty } from "../utils/dates";
export function TopBar({
  products,
  avatarUrl,
  userName,
  warningWindowDays,
  onResetWorkspace,
  onOpenSearch,
  onAddProduct,
  onOpenSettings,
  onSelectProduct
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const popoverRef = useRef(null);
  useEffect(() => {
    function handleOutside(e) {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [notifOpen]);
  const expiringAlerts = products.filter((p) => !p.deletedAt && p.ownershipStatus === "active" && p.reminders.inApp).map((p) => ({ product: p, eval: evaluateProductWarranty(p, warningWindowDays) })).filter((item) => item.eval.status === "expiring" || item.eval.status === "expired").sort((a, b) => (a.eval.daysRemaining ?? 999) - (b.eval.daysRemaining ?? 999));
  return <header className="lv-no-print sticky top-0 z-30 bg-[#F5F5F7]/80 backdrop-blur-xl border-b border-black/[0.06]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {
    /* Zone 1: Brand wordmark */
  }
        <button
    onClick={onResetWorkspace}
    className="flex items-center gap-2 text-[#172033] hover:opacity-80 transition-opacity whitespace-nowrap shrink-0"
    aria-label="LifeVault home"
  >
          <span className="w-7 h-7 rounded-lg bg-[#2A7CED] text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </span>
          <span className="font-display text-[18px] font-semibold tracking-[-0.025em] whitespace-nowrap shrink-0">
            LifeVault
          </span>
        </button>

        {
    /* Zone 2: Universal Search trigger */
  }
        <button
    onClick={onOpenSearch}
    className="hidden md:flex items-center justify-between gap-3 w-full max-w-md h-10 px-3.5 rounded-[11px] bg-white/90 border border-black/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.03)] text-[13.5px] text-[#697386] hover:border-black/[0.16] hover:bg-white hover:text-[#172033] transition-all"
  >
          <span className="flex items-center gap-2.5 truncate">
            <Search className="w-4 h-4 shrink-0 text-[#8690A2]" />
            <span className="truncate">Search products, serial numbers, sellers…</span>
          </span>
          <kbd className="text-[11px] font-mono text-[#697386] bg-[#F2F4F8] px-1.5 py-0.5 rounded-md whitespace-nowrap shrink-0">
            ⌘K
          </kbd>
        </button>

        {
    /* Zone 3: Actions */
  }
        <div className="flex items-center gap-2 shrink-0">
          <button
    onClick={onOpenSearch}
    className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-[#172033] hover:bg-white transition-colors"
    aria-label="Search products"
  >
            <Search className="w-[18px] h-[18px]" />
          </button>

          {
    /* Warranty Notifications Popover */
  }
          <div className="relative" ref={popoverRef}>
            <button
    onClick={() => setNotifOpen((prev) => !prev)}
    className="relative w-10 h-10 rounded-xl flex items-center justify-center text-[#172033] hover:bg-white border border-transparent hover:border-[#E6EAF0] transition-colors"
    aria-label={`Warranty alerts (${expiringAlerts.length})`}
    aria-expanded={notifOpen}
  >
              <Bell className="w-[18px] h-[18px]" />
              {expiringAlerts.length > 0 && <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#D99118] text-white text-[10px] font-semibold tabular-nums flex items-center justify-center leading-none">
                  {expiringAlerts.length}
                </span>}
            </button>

            {notifOpen && <div className="absolute right-0 mt-2 w-[340px] max-w-[calc(100vw-2rem)] bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-[16px] shadow-[0_16px_40px_rgba(23,32,51,0.14),0_2px_8px_rgba(23,32,51,0.06)] animate-apple-popover overflow-hidden z-40">
                <div className="px-4 py-3 border-b border-black/[0.06] flex items-center justify-between">
                  <h3 className="text-[14px] font-semibold text-[#172033]">Warranty alerts</h3>
                  <span className="text-[12px] text-[#697386] tabular-nums">
                    {expiringAlerts.length} active
                  </span>
                </div>
                <div className="max-h-[320px] overflow-y-auto lv-scroll divide-y divide-[#EEF1F5]">
                  {expiringAlerts.length === 0 ? <div className="px-4 py-8 text-center">
                      <Check className="w-5 h-5 text-[#159B67] mx-auto mb-2" />
                      <p className="text-[13.5px] font-medium text-[#172033]">All warranties clear</p>
                      <p className="text-[12.5px] text-[#697386] mt-1">
                        Nothing expires within the next {warningWindowDays} days.
                      </p>
                    </div> : expiringAlerts.map(({ product, eval: ev }) => <button
    key={product.id}
    onClick={() => {
      setNotifOpen(false);
      onSelectProduct(product.id, "warranty");
    }}
    className="w-full px-4 py-3 text-left hover:bg-[#F7F8FA] transition-colors flex items-start justify-between gap-3"
  >
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-medium text-[#172033] truncate">
                            {product.name}
                          </p>
                          <p
    className={`text-[12px] mt-0.5 tabular-nums ${ev.status === "expired" ? "text-[#DC4545]" : "text-[#D99118]"}`}
  >
                            {ev.detailText}
                            {product.sellerName ? <span className="text-[#697386]"> · {product.sellerName}</span> : null}
                          </p>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#9AA4B4] shrink-0 mt-0.5" />
                      </button>)}
                </div>
                <div className="px-4 py-2.5 border-t border-black/[0.06] bg-[#FAFAFC] flex items-center justify-between text-[12px]">
                  <span className="text-[#697386]">Warning window: {warningWindowDays} days</span>
                  <button
    onClick={() => {
      setNotifOpen(false);
      onOpenSettings();
    }}
    className="font-medium text-[#2A7CED] hover:text-[#1766CC]"
  >
                    Configure
                  </button>
                </div>
              </div>}
          </div>

          <button
    onClick={onAddProduct}
    className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#2A7CED] hover:bg-[#1766CC] text-white text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0"
  >
            <Plus className="w-4 h-4" />
            <span>Add product</span>
          </button>

          <button
    onClick={onOpenSettings}
    className="h-10 px-1.5 rounded-full border border-[#E6EAF0] hover:border-[#2A7CED] transition-colors shrink-0 ml-0.5 bg-[#EAF2FF] flex items-center gap-2"
    aria-label={`${userName} account settings`}
  >
            <img
    src={avatarUrl}
    alt=""
    referrerPolicy="no-referrer"
    className="w-8 h-8 rounded-full object-cover"
  />
            <span className="hidden sm:inline max-w-28 truncate pr-1 text-[13px] font-medium text-[#172033]">
              {userName}
            </span>
          </button>
        </div>
      </div>
    </header>;
}
