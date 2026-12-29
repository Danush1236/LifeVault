import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  FileText,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  X
} from "lucide-react";
import {
  PRODUCT_CATEGORIES,
  STATUS_COLORS,
  evaluateProductWarranty,
  formatCurrency,
  formatExpiryCountdown,
  formatShortDate
} from "../utils/dates";
import { CategoryIcon } from "./StatusText";
import { AppleSelect } from "./AppleSelect";
const STATUS_TABS = [
  { id: "all", label: "All products" },
  { id: "active", label: "Under warranty" },
  { id: "expiring", label: "Expiring soon" },
  { id: "expired", label: "Expired" },
  { id: "none", label: "No warranty" },
  { id: "unknown", label: "Unknown" },
  { id: "archived", label: "Archived / sold" }
];
export function CollectionView({
  products,
  warningWindowDays,
  onSelectProduct,
  onOpenWarrantyPass,
  onAddProduct,
  onRestoreDemoData,
  recentlySavedProduct
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sellerFilter, setSellerFilter] = useState("all");
  const [sortBy, setSortBy] = useState("expiry");
  useEffect(() => {
    if (!recentlySavedProduct) return;
    setQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setSellerFilter("all");
  }, [recentlySavedProduct]);
  const nonDeleted = useMemo(() => products.filter((p) => !p.deletedAt), [products]);
  const sellers = useMemo(() => {
    const set = /* @__PURE__ */ new Set();
    for (const p of nonDeleted) {
      if (p.sellerName?.trim()) set.add(p.sellerName.trim());
    }
    return Array.from(set).sort();
  }, [nonDeleted]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return nonDeleted.map((product) => ({
      product,
      ev: evaluateProductWarranty(product, warningWindowDays)
    })).filter(({ product, ev }) => {
      if (statusFilter === "archived") {
        if (product.ownershipStatus === "active") return false;
      } else {
        if (product.ownershipStatus !== "active") return false;
        if (statusFilter !== "all" && ev.status !== statusFilter) return false;
      }
      if (categoryFilter !== "all" && product.category !== categoryFilter) return false;
      if (sellerFilter !== "all" && (product.sellerName || "") !== sellerFilter) return false;
      if (q) {
        const hay = [
          product.name,
          product.brand,
          product.model,
          product.serialNumber,
          product.sellerName,
          product.category,
          product.notes
        ].filter(Boolean).join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (a.product.id === b.product.id) return 0;
      if (a.product.id === recentlySavedProduct?.id) return -1;
      if (b.product.id === recentlySavedProduct?.id) return 1;
      if (sortBy === "name") return a.product.name.localeCompare(b.product.name);
      if (sortBy === "purchased") {
        return b.product.purchaseDate.localeCompare(a.product.purchaseDate);
      }
      const da = a.ev.expiryDate || "9999-12-31";
      const db = b.ev.expiryDate || "9999-12-31";
      return da.localeCompare(db);
    });
  }, [nonDeleted, query, statusFilter, categoryFilter, sellerFilter, sortBy, warningWindowDays, recentlySavedProduct]);
  const hasActiveFilters = Boolean(query.trim()) || statusFilter !== "all" || categoryFilter !== "all" || sellerFilter !== "all";
  if (nonDeleted.length === 0) {
    return <section className="bg-white border border-black/[0.07] rounded-[18px] shadow-[0_1px_3px_rgba(0,0,0,0.04)] px-6 py-16 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#EAF2FF] text-[#2A7CED] mx-auto flex items-center justify-center mb-4">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[#172033]">
          Register your first product.
        </h2>
        <p className="text-[14.5px] text-[#697386] mt-2 max-w-[46ch] mx-auto">
          Use the upload panel above to add your first receipt or warranty card with its purchase and expiry dates.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
          <button
      onClick={onAddProduct}
      className="inline-flex items-center gap-1.5 h-11 px-5 rounded-xl bg-[#2A7CED] hover:bg-[#1766CC] text-white text-[14px] font-medium transition-colors"
    >
            <Plus className="w-4 h-4" />
            <span>Add product</span>
          </button>
        </div>
        <button
      onClick={onRestoreDemoData}
      className="mt-5 inline-flex items-center gap-1.5 text-[13px] text-[#697386] hover:text-[#2A7CED] transition-colors"
    >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Load sample products</span>
        </button>
      </section>;
  }
  return <section aria-label="My collection" className="space-y-4">
      {
    /* Title row */
  }
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[#172033]">
            My collection
          </h2>
          <p className="text-[13.5px] text-[#697386] mt-0.5 tabular-nums">
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
            {hasActiveFilters ? ` shown of ${nonDeleted.length}` : " registered"}
          </p>
        </div>
      </div>

      {
    /* Inline search + dropdown controls */
  }
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8690A2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
    type="text"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder="Search by product, serial, or shop name…"
    className="w-full h-10 pl-10 pr-9 rounded-[11px] bg-white border border-black/[0.09] hover:border-black/[0.18] text-[13.5px] text-[#172033] placeholder:text-[#8E98A8] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors"
  />
          {query && <button
    onClick={() => setQuery("")}
    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8690A2] hover:text-[#172033]"
    aria-label="Clear filter"
  >
              <X className="w-3.5 h-3.5" />
            </button>}
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
          <AppleSelect
    value={categoryFilter}
    onChange={(val) => setCategoryFilter(val)}
    ariaLabel="Category filter"
    options={[
      { value: "all", label: "All categories" },
      ...PRODUCT_CATEGORIES.map((c) => ({ value: c, label: c }))
    ]}
    buttonClassName="min-w-[146px]"
  />

          <AppleSelect
    value={sellerFilter}
    onChange={setSellerFilter}
    ariaLabel="Shop filter"
    options={[
      { value: "all", label: "All shops" },
      ...sellers.map((s) => ({ value: s, label: s }))
    ]}
    buttonClassName="min-w-[132px]"
  />

          <AppleSelect
    value={sortBy}
    onChange={(val) => setSortBy(val)}
    ariaLabel="Sort products"
    prefix="Sort:"
    align="right"
    options={[
      { value: "expiry", label: "Expiry date" },
      { value: "purchased", label: "Purchase date" },
      { value: "name", label: "Product name" }
    ]}
    buttonClassName="min-w-[162px]"
  />
        </div>
      </div>

      {
    /* Status filter tabs */
  }
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {STATUS_TABS.map((tab) => {
    const active = statusFilter === tab.id;
    return <button
      key={tab.id}
      onClick={() => setStatusFilter(tab.id)}
      className={`px-3.5 h-9 rounded-[11px] text-[13px] font-medium transition-all whitespace-nowrap shrink-0 ${active ? "bg-[#172033] text-white shadow-[0_1px_2px_rgba(23,32,51,0.18)]" : "bg-white border border-black/[0.08] text-[#697386] hover:text-[#172033] hover:border-black/[0.16] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"}`}
    >
              {tab.label}
            </button>;
  })}
        {hasActiveFilters && <button
    onClick={() => {
      setQuery("");
      setStatusFilter("all");
      setCategoryFilter("all");
      setSellerFilter("all");
    }}
    className="px-2.5 h-9 text-[12.5px] font-medium text-[#2A7CED] hover:text-[#1766CC] whitespace-nowrap shrink-0"
  >
            Reset
          </button>}
      </div>

      {
    /* Empty search result state */
  }
      {filtered.length === 0 ? <div className="bg-white border border-black/[0.07] rounded-[18px] shadow-[0_1px_3px_rgba(0,0,0,0.04)] px-6 py-12 text-center">
          <p className="text-[15px] font-medium text-[#172033]">No products match your filters</p>
          <p className="text-[13.5px] text-[#697386] mt-1">
            Try clearing your search or selecting a different status.
          </p>
          <button
    onClick={() => {
      setQuery("");
      setStatusFilter("all");
      setCategoryFilter("all");
      setSellerFilter("all");
    }}
    className="mt-4 h-9 px-4 rounded-xl bg-[#EAF2FF] text-[#1766CC] hover:bg-[#DCEBFE] text-[13px] font-medium transition-colors"
  >
            Clear filters
          </button>
        </div> : (
    /* TABLE ONLY COLLECTION */
    <div className="bg-white border border-black/[0.07] rounded-[18px] shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-black/[0.06] bg-[#FAFAFC] text-[12px] font-medium text-[#697386]">
                  <th className="py-3.5 pl-5 pr-3">Product</th>
                  <th className="py-3.5 px-3">Shop</th>
                  <th className="py-3.5 px-3 text-right">Price</th>
                  <th className="py-3.5 px-3">Purchased</th>
                  <th className="py-3.5 px-3">Expires</th>
                  <th className="py-3.5 px-3">Status</th>
                  <th className="py-3.5 px-3">Documents</th>
                  <th className="py-3.5 pl-3 pr-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {filtered.map(({ product, ev }) => {
      const countdown = formatExpiryCountdown(ev.status, ev.expiryDate, ev.daysRemaining);
      const docCount = product.documents.length;
      return <tr
        key={product.id}
        onClick={() => onSelectProduct(product.id, "overview")}
        className="hover:bg-[#F5F5F7]/75 transition-colors cursor-pointer group"
      >
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-[10px] bg-[#F5F5F7] border border-black/[0.06] flex items-center justify-center text-[#697386] shrink-0">
                            <CategoryIcon category={product.category} className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[14px] font-semibold text-[#172033] group-hover:text-[#2A7CED] transition-colors truncate">
                              {product.name}
                            </p>
                            <p className="text-[12px] text-[#697386] truncate">
                              {product.category}
                              {product.serialNumber ? ` \xB7 ${product.serialNumber}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <p className="text-[13.5px] text-[#172033] truncate max-w-[170px]">
                          {product.sellerName || "\u2014"}
                        </p>
                        {product.sellerLocation && <p className="text-[11.5px] text-[#697386] truncate max-w-[170px]">
                            {product.sellerLocation}
                          </p>}
                      </td>

                      <td className="py-3.5 px-3 text-[13.5px] font-mono text-[#172033] text-right tabular-nums whitespace-nowrap">
                        {formatCurrency(product.purchasePrice, product.currency)}
                      </td>

                      <td className="py-3.5 px-3 text-[13px] text-[#697386] tabular-nums whitespace-nowrap">
                        {formatShortDate(product.purchaseDate)}
                      </td>

                      <td className="py-3.5 px-3 text-[13px] text-[#172033] tabular-nums whitespace-nowrap">
                        {ev.expiryDate ? formatShortDate(ev.expiryDate) : "\u2014"}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
        className={`text-[13px] font-medium tabular-nums ${STATUS_COLORS[ev.status]}`}
      >
                          {countdown}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <button
        onClick={() => onSelectProduct(product.id, "documents")}
        className="inline-flex items-center gap-1.5 text-[12.5px] text-[#697386] hover:text-[#2A7CED] transition-colors tabular-nums"
      >
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {docCount === 0 ? "Upload" : `${docCount} ${docCount === 1 ? "file" : "files"}`}
                          </span>
                        </button>
                      </td>

                      <td
        className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap"
        onClick={(e) => e.stopPropagation()}
      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
        onClick={() => onSelectProduct(product.id, "overview")}
        className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-[#EAF2FF] hover:bg-[#DCEBFE] text-[#1766CC] text-[12.5px] font-medium transition-colors"
      >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                          <button
        onClick={() => onOpenWarrantyPass(product)}
        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E6EAF0] hover:border-[#2A7CED] text-[#4E5A6E] hover:text-[#2A7CED] transition-colors"
        title="Open Warranty Pass"
        aria-label={`Open Warranty Pass for ${product.name}`}
      >
                            <ShieldCheck className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>;
    })}
              </tbody>
            </table>
          </div>
        </div>
  )}
    </section>;
}
