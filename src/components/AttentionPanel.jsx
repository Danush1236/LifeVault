import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { evaluateProductWarranty, formatShortDate } from "../utils/dates";
export function AttentionPanel({
  products,
  warningWindowDays,
  onSelectProduct,
  onOpenWarrantyPass
}) {
  const active = products.filter((p) => !p.deletedAt && p.ownershipStatus === "active");
  const items = active.map((product) => ({ product, ev: evaluateProductWarranty(product, warningWindowDays) })).filter(({ ev }) => ev.status === "expiring" || ev.status === "expired").sort((a, b) => (a.ev.daysRemaining ?? 999) - (b.ev.daysRemaining ?? 999));
  const expiringCount = items.filter((i) => i.ev.status === "expiring").length;
  return <section
    aria-label="Warranty attention"
    className="bg-white border border-black/[0.07] rounded-[18px] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-5 sm:p-6 h-full flex flex-col"
  >
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3.5 border-b border-[#EEF1F5]">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#172033]">
            Warranty attention
          </h2>
          <p className="text-[13px] text-[#697386] mt-0.5 tabular-nums">
            {items.length === 0 ? `No warranties expire within ${warningWindowDays} days.` : `${expiringCount} expiring soon \xB7 ${items.length - expiringCount} expired with proof retained`}
          </p>
        </div>
        {items.length > 0 && <span className="text-[12.5px] font-medium text-[#D99118] tabular-nums">
            {items.length} {items.length === 1 ? "product" : "products"}
          </span>}
      </div>

      {items.length === 0 ? <div className="py-7 flex items-center justify-center gap-3 text-center">
          <CheckCircle2 className="w-5 h-5 text-[#159B67] shrink-0" />
          <p className="text-[14px] text-[#4E5A6E]">
            All confirmed warranties are active and outside your {warningWindowDays}-day warning window.
          </p>
        </div> : <ul className="divide-y divide-[#EEF1F5]">
          {items.slice(0, 4).map(({ product, ev }) => <li
    key={product.id}
    className="py-3.5 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
  >
              <button
    onClick={() => onSelectProduct(product.id, "warranty")}
    className="text-left min-w-0 flex-1 group"
  >
                <p className="text-[15px] font-semibold text-[#172033] group-hover:text-[#2A7CED] transition-colors truncate">
                  {product.name}
                </p>
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12.5px] mt-0.5 tabular-nums">
                  <span
    className={`font-medium ${ev.status === "expired" ? "text-[#DC4545]" : "text-[#D99118]"}`}
  >
                    {ev.detailText}
                  </span>
                  {ev.expiryDate && <>
                      <span aria-hidden="true" className="text-[#C5CCD8]">·</span>
                      <span className="text-[#697386]">{formatShortDate(ev.expiryDate)}</span>
                    </>}
                  {product.sellerName && <>
                      <span aria-hidden="true" className="text-[#C5CCD8]">·</span>
                      <span className="text-[#697386] truncate">{product.sellerName}</span>
                    </>}
                </div>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <button
    onClick={() => onOpenWarrantyPass(product)}
    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#EAF2FF] hover:bg-[#DCEBFE] text-[#1766CC] text-[12.5px] font-medium transition-colors whitespace-nowrap"
  >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Warranty Pass</span>
                </button>
                <button
    onClick={() => onSelectProduct(product.id, "warranty")}
    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8690A2] hover:text-[#172033] hover:bg-[#F3F5F8] transition-colors"
    aria-label={`Open ${product.name}`}
  >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </li>)}
        </ul>}
    </section>;
}
