import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  FileText,
  Printer,
  ShieldCheck,
  X
} from "lucide-react";
import {
  STATUS_BG_COLORS,
  WARRANTY_TYPE_LABELS,
  evaluateProductWarranty,
  formatCurrency,
  formatDurationLabel,
  formatRelativeDuration,
  formatShortDate
} from "../utils/dates";
export function WarrantyPassModal({
  product,
  warningWindowDays,
  onClose,
  onPreviewDocument
}) {
  const [copiedSerial, setCopiedSerial] = useState(false);
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape" && product) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);
  if (!product) return null;
  const ev = evaluateProductWarranty(product, warningWindowDays);
  const receiptDoc = product.documents.find(
    (d) => d.kind === "receipt" || d.kind === "invoice" || d.kind === "confirmation"
  );
  const warrantyDoc = product.documents.find(
    (d) => d.kind === "warranty_card" || d.kind === "warranty_certificate"
  );
  const badgeText = ev.status === "active" ? ev.expiryDate ? `Active \xB7 ${formatRelativeDuration(ev.expiryDate)} left` : "Coverage active" : ev.status === "expiring" ? ev.detailText : ev.status === "expired" ? ev.detailText : ev.status === "none" ? "No warranty" : "Unconfirmed coverage";
  function handleCopySerial() {
    if (!product?.serialNumber) return;
    navigator.clipboard?.writeText(product.serialNumber).catch(() => {
    });
    setCopiedSerial(true);
    window.setTimeout(() => setCopiedSerial(false), 1800);
  }
  return <div
    className="lv-print-backdrop fixed inset-0 z-[55] flex items-center justify-center p-4 bg-[#172033]/50 backdrop-blur-[3px] animate-lv-fade"
    onClick={onClose}
    role="dialog"
    aria-modal="true"
    aria-label={`Warranty Pass for ${product.name}`}
  >
      <div
    className="lv-print-sheet w-full max-w-[540px] bg-white border border-[#E6EAF0] rounded-[20px] shadow-2xl shadow-[#172033]/20 overflow-hidden animate-lv-modal max-h-[92vh] flex flex-col"
    onClick={(e) => e.stopPropagation()}
  >
        {
    /* Top bar */
  }
        <div className="px-6 py-4 border-b border-[#EEF1F5] flex items-center justify-between gap-3 bg-[#FAFBFD]">
          <div className="flex items-center gap-2 text-[#172033]">
            <span className="w-6 h-6 rounded-md bg-[#2A7CED] text-white flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5" />
            </span>
            <span className="font-display text-[15px] font-semibold">LifeVault</span>
          </div>
          <div className="flex items-center gap-2">
            <span
    className={`px-2.5 py-1 rounded-full text-[12px] font-medium whitespace-nowrap ${STATUS_BG_COLORS[ev.status]}`}
  >
              {badgeText}
            </span>
            <button
    onClick={onClose}
    className="lv-no-print w-8 h-8 rounded-lg flex items-center justify-center text-[#697386] hover:bg-[#ECEFF4]"
    aria-label="Close Warranty Pass"
  >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {
    /* Pass body */
  }
        <div className="flex-1 overflow-y-auto lv-scroll p-6 sm:p-7 space-y-6">
          <div>
            <p className="text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#697386]">
              Warranty Pass · Personal purchase record
            </p>
            <h2 className="text-[28px] font-semibold tracking-[-0.025em] text-[#172033] mt-1">
              {product.name}
            </h2>
            <p className="text-[14px] text-[#697386] mt-0.5">
              {[product.brand, product.model, product.category].filter(Boolean).join(" \xB7 ")}
            </p>

            {product.serialNumber && <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F3F5F8] border border-[#E6EAF0]">
                <span className="text-[12px] text-[#697386]">Serial:</span>
                <span className="text-[13px] font-mono font-medium text-[#172033]">
                  {product.serialNumber}
                </span>
                <button
    onClick={handleCopySerial}
    className="lv-no-print text-[#697386] hover:text-[#2A7CED] ml-1"
    aria-label="Copy serial number"
    title="Copy serial number"
  >
                  {copiedSerial ? <Check className="w-3.5 h-3.5 text-[#159B67]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>}
          </div>

          {
    /* Dates & ownership grid */
  }
          <div className="grid grid-cols-2 gap-y-4 gap-x-6 py-5 border-y border-[#EEF1F5] tabular-nums">
            <div>
              <p className="text-[12px] text-[#697386]">Purchase date</p>
              <p className="text-[15px] font-semibold text-[#172033] mt-0.5">
                {formatShortDate(product.purchaseDate)}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[#697386]">Purchase price</p>
              <p className="text-[15px] font-semibold font-mono text-[#172033] mt-0.5">
                {formatCurrency(product.purchasePrice, product.currency)}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[#697386]">Warranty start</p>
              <p className="text-[15px] font-semibold text-[#172033] mt-0.5">
                {ev.startDate ? formatShortDate(ev.startDate) : "\u2014"}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[#697386]">Expiry date</p>
              <p
    className={`text-[15px] font-semibold mt-0.5 ${ev.status === "expired" ? "text-[#DC4545]" : ev.status === "expiring" ? "text-[#B8770D]" : "text-[#172033]"}`}
  >
                {ev.expiryDate ? formatShortDate(ev.expiryDate) : ev.shortLabel}
              </p>
              {ev.primaryWarranty?.durationMonths && <p className="text-[12px] text-[#697386]">
                  {formatDurationLabel(ev.primaryWarranty.durationMonths)}
                </p>}
            </div>
            <div>
              <p className="text-[12px] text-[#697386]">Seller</p>
              <p className="text-[14.5px] font-medium text-[#172033] mt-0.5">
                {product.sellerName || "Not specified"}
              </p>
              {product.sellerLocation && <p className="text-[12px] text-[#697386] mt-0.5">{product.sellerLocation}</p>}
              {product.sellerContact && <p className="text-[12px] text-[#697386] mt-0.5">{product.sellerContact}</p>}
            </div>
            <div>
              <p className="text-[12px] text-[#697386]">Warranty provider</p>
              <p className="text-[14.5px] font-medium text-[#172033] mt-0.5">
                {ev.primaryWarranty?.provider || "\u2014"}
              </p>
              {ev.primaryWarranty && <p className="text-[12px] text-[#697386] mt-0.5">
                  {WARRANTY_TYPE_LABELS[ev.primaryWarranty.warrantyType]}
                </p>}
            </div>
          </div>

          {
    /* Proof checklist */
  }
          <div className="space-y-2.5">
            <p className="text-[13px] font-semibold text-[#172033]">Attached proof</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
    type="button"
    disabled={!receiptDoc}
    onClick={() => receiptDoc && onPreviewDocument(receiptDoc, product)}
    className={`px-3.5 py-3 rounded-xl border text-left flex items-center gap-2.5 transition-colors ${receiptDoc ? "bg-white border-[#E6EAF0] hover:border-[#2A7CED] cursor-pointer" : "bg-[#F7F8FA] border-[#EEF1F5] text-[#8690A2] cursor-default"}`}
  >
                <FileText
    className={`w-4 h-4 shrink-0 ${receiptDoc ? "text-[#159B67]" : "text-[#A0A8B8]"}`}
  />
                <div className="min-w-0">
                  <p className="text-[13px] font-medium truncate">
                    {receiptDoc ? "Purchase receipt available" : "No receipt attached"}
                  </p>
                  {receiptDoc && <p className="text-[11.5px] text-[#2A7CED] lv-no-print">Tap to view proof</p>}
                </div>
              </button>

              <button
    type="button"
    disabled={!warrantyDoc}
    onClick={() => warrantyDoc && onPreviewDocument(warrantyDoc, product)}
    className={`px-3.5 py-3 rounded-xl border text-left flex items-center gap-2.5 transition-colors ${warrantyDoc ? "bg-white border-[#E6EAF0] hover:border-[#2A7CED] cursor-pointer" : "bg-[#F7F8FA] border-[#EEF1F5] text-[#8690A2] cursor-default"}`}
  >
                <ShieldCheck
    className={`w-4 h-4 shrink-0 ${warrantyDoc ? "text-[#159B67]" : "text-[#A0A8B8]"}`}
  />
                <div className="min-w-0">
                  <p className="text-[13px] font-medium truncate">
                    {warrantyDoc ? "Warranty card available" : "No warranty card"}
                  </p>
                  {warrantyDoc && <p className="text-[11.5px] text-[#2A7CED] lv-no-print">Tap to view proof</p>}
                </div>
              </button>
            </div>
          </div>

          {ev.primaryWarranty?.coverageNotes && <div className="text-[13px] text-[#4E5A6E] leading-[1.55]">
              <span className="font-semibold text-[#172033]">Coverage terms: </span>
              {ev.primaryWarranty.coverageNotes}
            </div>}

          {
    /* Mandatory honest disclaimer */
  }
          <p className="text-[12px] text-[#697386] pt-3 border-t border-[#EEF1F5] leading-[1.5]">
            This is a personal record supplied by the owner. It does not independently certify warranty validity.
          </p>
        </div>

        {
    /* Actions */
  }
        <div className="lv-no-print px-6 py-4 border-t border-[#EEF1F5] bg-[#FAFBFD] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            {receiptDoc && <button
    onClick={() => onPreviewDocument(receiptDoc, product)}
    className="h-9 px-3 rounded-xl border border-[#E6EAF0] bg-white hover:border-[#CFD6E2] text-[13px] font-medium text-[#172033]"
  >
                View receipt
              </button>}
            {warrantyDoc && <button
    onClick={() => onPreviewDocument(warrantyDoc, product)}
    className="h-9 px-3 rounded-xl border border-[#E6EAF0] bg-white hover:border-[#CFD6E2] text-[13px] font-medium text-[#172033]"
  >
                View card
              </button>}
          </div>
          <button
    onClick={() => window.print()}
    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#2A7CED] hover:bg-[#1766CC] text-white text-[13px] font-medium transition-colors"
  >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>
    </div>;
}
