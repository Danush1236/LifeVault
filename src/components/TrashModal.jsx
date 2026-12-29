import { useEffect } from "react";
import { RotateCcw, Trash2, X } from "lucide-react";
import { formatShortDate } from "../utils/dates";
export function TrashModal({
  open,
  deletedProducts,
  onClose,
  onRestore,
  onPermanentDelete,
  onEmptyTrash
}) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape" && open) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return <div
    className="lv-no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172033]/40 backdrop-blur-[2px] animate-lv-fade"
    onClick={onClose}
    role="dialog"
    aria-modal="true"
    aria-label="Trash"
  >
      <div
    className="w-full max-w-[520px] bg-white border border-[#E6EAF0] rounded-[18px] shadow-2xl shadow-[#172033]/15 overflow-hidden animate-lv-modal"
    onClick={(e) => e.stopPropagation()}
  >
        <div className="px-5 py-4 border-b border-[#EEF1F5] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-[#172033]">Trash</h2>
            <p className="text-[12.5px] text-[#697386]">
              Restore deleted products or remove them permanently.
            </p>
          </div>
          <button
    onClick={onClose}
    className="w-9 h-9 rounded-lg flex items-center justify-center text-[#697386] hover:bg-[#F3F5F8]"
    aria-label="Close trash"
  >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto lv-scroll divide-y divide-[#EEF1F5]">
          {deletedProducts.length === 0 ? <div className="py-12 px-6 text-center">
              <Trash2 className="w-6 h-6 text-[#9AA4B4] mx-auto mb-2" />
              <p className="text-[14.5px] font-medium text-[#172033]">Trash is empty</p>
              <p className="text-[13px] text-[#697386] mt-1">
                Deleted products stay here so you can recover their proof anytime.
              </p>
            </div> : deletedProducts.map((product) => <div
    key={product.id}
    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAFBFD]"
  >
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-[#172033] truncate">{product.name}</p>
                  <p className="text-[12px] text-[#697386] tabular-nums">
                    {product.category} · Deleted {formatShortDate(product.deletedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
    onClick={() => onRestore(product.id)}
    className="h-8 px-2.5 rounded-lg bg-[#EAF2FF] text-[#1766CC] hover:bg-[#DCEBFE] text-[12.5px] font-medium inline-flex items-center gap-1"
  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore</span>
                  </button>
                  <button
    onClick={() => onPermanentDelete(product.id)}
    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8690A2] hover:text-[#DC4545] hover:bg-[#FDF2F2]"
    aria-label={`Permanently delete ${product.name}`}
  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>)}
        </div>

        <div className="px-5 py-3.5 border-t border-[#EEF1F5] bg-[#FAFBFD] flex items-center justify-between">
          {deletedProducts.length > 0 ? <button
    onClick={onEmptyTrash}
    className="text-[13px] font-medium text-[#DC4545] hover:underline"
  >
              Empty trash
            </button> : <span />}
          <button
    onClick={onClose}
    className="h-9 px-4 rounded-xl border border-[#E6EAF0] bg-white text-[13px] font-medium text-[#172033]"
  >
            Done
          </button>
        </div>
      </div>
    </div>;
}
