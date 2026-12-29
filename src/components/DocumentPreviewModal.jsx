import { useEffect } from "react";
import { Download, X } from "lucide-react";
import {
  DOCUMENT_KIND_LABELS,
  evaluateProductWarranty,
  formatFileSize,
  formatShortDate
} from "../utils/dates";
export function DocumentPreviewModal({
  doc,
  product,
  warningWindowDays,
  onClose
}) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape" && doc) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doc, onClose]);
  if (!doc || !product) return null;
  const ev = evaluateProductWarranty(product, warningWindowDays);
  function handleDownload() {
    if (!doc || !product) return;
    const url = doc.previewUrl || URL.createObjectURL(
      new Blob(
        [
          `LifeVault Document Summary
Product: ${product.name}
Serial: ${product.serialNumber || "\u2014"}
Document: ${doc.name}
Type: ${DOCUMENT_KIND_LABELS[doc.kind]}
Seller: ${product.sellerName || "\u2014"}
Purchase Date: ${product.purchaseDate}
Warranty Expiry: ${ev.expiryDate || "\u2014"}
`
        ],
        { type: "text/plain;charset=utf-8" }
      )
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.previewUrl ? doc.name : `${doc.name}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (!doc.previewUrl) URL.revokeObjectURL(url);
  }
  return <div
    className="lv-no-print fixed inset-0 z-[65] bg-[#172033]/70 backdrop-blur-sm flex items-center justify-center p-4 animate-lv-fade"
    onClick={onClose}
    role="dialog"
    aria-modal="true"
    aria-label={`Preview ${doc.name}`}
  >
      <div
    className="w-full max-w-2xl bg-white rounded-[18px] border border-[#E6EAF0] overflow-hidden shadow-2xl animate-lv-modal"
    onClick={(e) => e.stopPropagation()}
  >
        <div className="px-5 py-3.5 border-b border-[#EEF1F5] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[14.5px] font-semibold text-[#172033] truncate">{doc.name}</p>
            <p className="text-[12px] text-[#697386] tabular-nums">
              {DOCUMENT_KIND_LABELS[doc.kind]} · {formatFileSize(doc.sizeBytes)} · Uploaded{" "}
              {formatShortDate(doc.uploadedAt)}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
    onClick={handleDownload}
    className="h-9 px-3 rounded-lg bg-[#EAF2FF] text-[#1766CC] hover:bg-[#DCEBFE] text-[13px] font-medium inline-flex items-center gap-1.5"
  >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
            <button
    onClick={onClose}
    className="w-9 h-9 rounded-lg flex items-center justify-center text-[#697386] hover:bg-[#F3F5F8]"
    aria-label="Close preview"
  >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 bg-[#F7F8FA] min-h-[300px] flex items-center justify-center">
          {doc.previewUrl ? <img
    src={doc.previewUrl}
    alt={doc.name}
    className="max-h-[60vh] rounded-lg border border-[#E6EAF0] object-contain"
  /> : <div className="w-full max-w-md bg-white border border-[#E6EAF0] rounded-xl p-6 text-left space-y-4">
              <div className="flex items-center justify-between border-b border-[#EEF1F5] pb-3">
                <span className="text-[13px] font-semibold text-[#172033]">
                  {product.sellerName || "LifeVault Proof Document"}
                </span>
                <span className="text-[11.5px] font-mono text-[#697386]">
                  {DOCUMENT_KIND_LABELS[doc.kind]}
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-[17px] font-semibold text-[#172033]">{product.name}</p>
                {product.serialNumber && <p className="text-[12.5px] font-mono text-[#697386]">
                    SN: {product.serialNumber}
                  </p>}
                {doc.notes && <p className="text-[13px] text-[#4E5A6E] pt-1">{doc.notes}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#EEF1F5] text-[12.5px] tabular-nums">
                <div>
                  <span className="text-[#697386] block">Purchase date</span>
                  <span className="text-[#172033] font-medium">
                    {formatShortDate(product.purchaseDate)}
                  </span>
                </div>
                <div>
                  <span className="text-[#697386] block">Warranty expiry</span>
                  <span className="text-[#172033] font-medium">
                    {ev.expiryDate ? formatShortDate(ev.expiryDate) : ev.shortLabel}
                  </span>
                </div>
              </div>
            </div>}
        </div>
      </div>
    </div>;
}
