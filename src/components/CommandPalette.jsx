import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Plus, Search, ShieldCheck, X } from "lucide-react";
import { evaluateProductWarranty } from "../utils/dates";
import { CategoryIcon, WarrantyStatusText } from "./StatusText";
export function CommandPalette({
  open,
  products,
  warningWindowDays,
  onClose,
  onSelectProduct,
  onOpenWarrantyPass,
  onAddProduct
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  useEffect(() => {
    if (open) {
      setQuery("");
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape" && open) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  const active = useMemo(() => products.filter((p) => !p.deletedAt), [products]);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return active.slice(0, 6).map((product) => ({
        product,
        ev: evaluateProductWarranty(product, warningWindowDays),
        reason: product.sellerName ? `Seller \xB7 ${product.sellerName}` : product.category
      }));
    }
    return active.map((product) => {
      const ev = evaluateProductWarranty(product, warningWindowDays);
      const hayName = product.name.toLowerCase();
      const hayBrand = (product.brand || "").toLowerCase();
      const hayModel = (product.model || "").toLowerCase();
      const haySerial = (product.serialNumber || "").toLowerCase();
      const haySeller = (product.sellerName || "").toLowerCase();
      const hayCat = product.category.toLowerCase();
      const hayDocs = product.documents.map((d) => d.name.toLowerCase()).join(" ");
      const full = `${hayName} ${hayBrand} ${hayModel} ${haySerial} ${haySeller} ${hayCat} ${hayDocs}`;
      const laptopSynonym = q.includes("laptop") && (hayCat === "computers" || hayName.includes("xps") || hayName.includes("macbook"));
      const phoneSynonym = q.includes("phone") && (hayName.includes("samsung") || hayName.includes("iphone"));
      if (!full.includes(q) && !laptopSynonym && !phoneSynonym) return null;
      let reason = product.category;
      if (haySerial.includes(q)) reason = `Serial \xB7 ${product.serialNumber}`;
      else if (haySeller.includes(q)) reason = `Seller \xB7 ${product.sellerName}`;
      else if (hayDocs.includes(q)) reason = "Matched attached proof";
      else if (hayName.includes(q)) reason = ev.detailText;
      else if (laptopSynonym || phoneSynonym) reason = ev.detailText;
      return { product, ev, reason };
    }).filter((x) => Boolean(x));
  }, [query, active, warningWindowDays]);
  if (!open) return null;
  return <div
    className="lv-no-print fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-[#172033]/40 backdrop-blur-[2px] animate-lv-fade"
    onClick={onClose}
    role="dialog"
    aria-modal="true"
    aria-label="Search products"
  >
      <div
    className="w-full max-w-[600px] bg-white border border-[#E6EAF0] rounded-[18px] shadow-2xl shadow-[#172033]/20 overflow-hidden animate-lv-modal"
    onClick={(e) => e.stopPropagation()}
  >
        <div className="px-4 h-14 border-b border-[#EEF1F5] flex items-center gap-3">
          <Search className="w-4.5 h-4.5 text-[#8690A2] shrink-0" />
          <input
    ref={inputRef}
    type="text"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder="Search product name, brand, serial number, or seller…"
    className="flex-1 bg-transparent text-[15px] text-[#172033] placeholder:text-[#9AA4B4] focus:outline-none"
  />
          {query && <button onClick={() => setQuery("")} className="text-[#8690A2] hover:text-[#172033] p-1">
              <X className="w-4 h-4" />
            </button>}
          <kbd className="hidden sm:inline-block text-[11px] font-mono text-[#697386] bg-[#F2F4F8] px-1.5 py-0.5 rounded">
            Esc
          </kbd>
        </div>

        <div className="max-h-[380px] overflow-y-auto lv-scroll py-2">
          {matches.length === 0 ? <div className="px-5 py-8 text-center">
              <p className="text-[14.5px] font-medium text-[#172033]">
                No products match “{query}”
              </p>
              <p className="text-[13px] text-[#697386] mt-1">
                Try a brand, serial number, or seller name.
              </p>
            </div> : <div>
              <p className="px-4 pt-1.5 pb-1 text-[11.5px] font-semibold text-[#697386]">
                Registered products
              </p>
              {matches.map(({ product, ev, reason }) => <div
    key={product.id}
    className="px-4 py-2.5 hover:bg-[#F3F7FD] flex items-center justify-between gap-3 transition-colors"
  >
                  <button
    onClick={() => {
      onSelectProduct(product.id, "overview");
      onClose();
    }}
    className="flex items-center gap-3 min-w-0 flex-1 text-left"
  >
                    <CategoryIcon category={product.category} className="w-4 h-4 text-[#697386] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-[#172033] truncate">
                        {product.name}
                      </p>
                      <p className="text-[12px] text-[#697386] truncate tabular-nums">
                        {reason}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <WarrantyStatusText status={ev.status} />
                    <button
    onClick={() => {
      onClose();
      onOpenWarrantyPass(product);
    }}
    className="text-[#2A7CED] hover:text-[#1766CC] p-1"
    title="Open Warranty Pass"
    aria-label={`Open Warranty Pass for ${product.name}`}
  >
                      <ShieldCheck className="w-4 h-4" />
                    </button>
                  </div>
                </div>)}
            </div>}

          <div className="pt-2 mt-2 border-t border-[#EEF1F5]">
            <button
    onClick={() => {
      onClose();
      onAddProduct();
    }}
    className="w-full px-4 py-2.5 text-left hover:bg-[#F3F7FD] flex items-center justify-between text-[13.5px] text-[#172033]"
  >
              <span className="flex items-center gap-3">
                <Plus className="w-4 h-4 text-[#2A7CED]" />
                <span>Register a new product</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#9AA4B4]" />
            </button>
          </div>
        </div>

        <div className="px-4 py-2.5 border-t border-[#EEF1F5] bg-[#FAFBFD] flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#697386]">
          <span>Try:</span>
          {["Dell", "DXPS-9530", "Abans", "LG", "CameraLK"].map((hint) => <button key={hint} onClick={() => setQuery(hint)} className="hover:text-[#2A7CED]">
              “{hint}”
            </button>)}
        </div>
      </div>
    </div>;
}
