import { useRef, useState } from "react";
import { Check, FileText, UploadCloud, X } from "lucide-react";
import {
  DOCUMENT_KIND_LABELS,
  formatFileSize,
  getTodayISO
} from "../utils/dates";
import { AppleSelect } from "./AppleSelect";
import { AppleDatePicker } from "./AppleDatePicker";
export function QuickUploadCard({
  defaultCurrency,
  defaultInAppReminders,
  defaultEmailReminders,
  onSaveProduct,
  onOpenFullForm
}) {
  const [dragging, setDragging] = useState(false);
  const [uploadedDoc, setUploadedDoc] = useState(null);
  const [docKind, setDocKind] = useState("receipt");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState(defaultCurrency);
  const [purchaseDate, setPurchaseDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [shopName, setShopName] = useState("");
  const [error, setError] = useState(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef(null);
  function handleFile(file) {
    const extOk = /\.(pdf|jpe?g|png|webp)$/i.test(file.name);
    if (!extOk) {
      setError("Please upload a PDF, JPG, PNG, or WebP file.");
      return;
    }
    setError(null);
    const applyDoc = (previewUrl) => {
      setUploadedDoc({
        id: `doc-${Date.now()}`,
        kind: docKind,
        name: file.name,
        mimeType: file.type || "application/pdf",
        sizeBytes: file.size,
        uploadedAt: getTodayISO(),
        previewUrl
      });
      if (!name.trim()) {
        const cleaned = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
        if (cleaned) {
          setName(cleaned.replace(/\b\w/g, (c) => c.toUpperCase()));
        }
      }
    };
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => applyDoc(typeof reader.result === "string" ? reader.result : void 0);
      reader.readAsDataURL(file);
    } else {
      applyDoc();
    }
  }
  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Enter what the product is.");
      return;
    }
    if (!purchaseDate) {
      setError("Choose the purchase date.");
      return;
    }
    if (expiryDate && expiryDate < purchaseDate) {
      setError("Expiry date cannot be before purchase date.");
      return;
    }
    setError(null);
    const now = getTodayISO();
    const parsedPrice = price.trim() ? Number(price) : void 0;
    const hasExpiry = Boolean(expiryDate);
    onSaveProduct({
      name: name.trim(),
      category: "Electronics",
      purchasePrice: parsedPrice !== void 0 && !Number.isNaN(parsedPrice) ? parsedPrice : void 0,
      currency,
      purchaseDate,
      sellerName: shopName.trim() || void 0,
      ownershipStatus: "active",
      warrantyAvailability: hasExpiry ? "yes" : "unknown",
      warranties: hasExpiry ? [
        {
          id: `war-${Date.now()}`,
          warrantyType: "manufacturer",
          provider: shopName.trim() || void 0,
          startDate: purchaseDate,
          expiryDate,
          confirmed: true
        }
      ] : [],
      documents: uploadedDoc ? [{ ...uploadedDoc, kind: docKind }] : [],
      serviceHistory: [],
      reminders: {
        days30: hasExpiry,
        days7: hasExpiry,
        onExpiry: hasExpiry,
        inApp: defaultInAppReminders,
        email: defaultEmailReminders
      },
      activity: [
        {
          id: `act-${Date.now()}`,
          date: now,
          message: uploadedDoc ? `Registered product with uploaded document (${uploadedDoc.name})` : "Registered product via quick add"
        }
      ]
    });
    setUploadedDoc(null);
    setName("");
    setPrice("");
    setShopName("");
    setPurchaseDate("");
    setExpiryDate("");
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  }
  return <section
    aria-label="Upload document and add product"
    className="bg-white border border-black/[0.07] rounded-[18px] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-5 sm:p-6 flex flex-col h-full"
  >
      <div className="flex items-baseline justify-between gap-3 pb-3.5 border-b border-[#EEF1F5]">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#172033]">
            Upload doc & add product
          </h2>
          <p className="text-[13px] text-[#697386] mt-0.5">
            Upload your receipt or warranty card, then enter the details.
          </p>
        </div>
        <button
    type="button"
    onClick={onOpenFullForm}
    className="text-[12.5px] font-medium text-[#2A7CED] hover:text-[#1766CC] whitespace-nowrap shrink-0"
  >
          Full form
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex-1 flex flex-col gap-3.5">
        {
    /* Upload dropzone */
  }
        <div>
          <input
    ref={fileInputRef}
    type="file"
    accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
    onChange={(e) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      e.target.value = "";
    }}
    className="hidden"
  />

          {uploadedDoc ? <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#F3F7FD] border border-[#CFE0FB]">
              <div className="flex items-center gap-2.5 min-w-0">
                {uploadedDoc.previewUrl ? <img
    src={uploadedDoc.previewUrl}
    alt={uploadedDoc.name}
    className="w-9 h-9 rounded-lg object-cover border border-[#CFE0FB] shrink-0"
  /> : <span className="w-9 h-9 rounded-lg bg-white border border-[#CFE0FB] text-[#2A7CED] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </span>}
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[#172033] truncate">
                    {uploadedDoc.name}
                  </p>
                  <p className="text-[11.5px] text-[#697386] tabular-nums">
                    {DOCUMENT_KIND_LABELS[docKind]} · {formatFileSize(uploadedDoc.sizeBytes)}
                  </p>
                </div>
              </div>
              <button
    type="button"
    onClick={() => setUploadedDoc(null)}
    className="p-1 text-[#697386] hover:text-[#DC4545] shrink-0"
    aria-label="Remove uploaded document"
  >
                <X className="w-4 h-4" />
              </button>
            </div> : <div
    role="button"
    tabIndex={0}
    onClick={() => fileInputRef.current?.click()}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fileInputRef.current?.click();
      }
    }}
    onDragOver={(e) => {
      e.preventDefault();
      setDragging(true);
    }}
    onDragLeave={() => setDragging(false)}
    onDrop={(e) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    }}
    className={`rounded-xl border border-dashed px-4 py-4 flex items-center justify-between gap-3 transition-colors ${dragging ? "border-[#2A7CED] bg-[#EAF2FF]" : "border-[#CFD6E2] bg-[#F7F8FA] hover:border-[#2A7CED] hover:bg-[#F3F7FD]"}`}
  >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-white border border-[#E6EAF0] text-[#2A7CED] flex items-center justify-center shrink-0">
                  <UploadCloud className="w-4.5 h-4.5" />
                </span>
                <div className="min-w-0 text-left">
                  <p className="text-[13.5px] font-medium text-[#172033] truncate">
                    Upload receipt or warranty card
                  </p>
                  <p className="text-[12px] text-[#697386] truncate">
                    PDF, JPG, PNG, or WebP
                  </p>
                </div>
              </div>
              <AppleSelect
    value={docKind}
    onChange={(val) => setDocKind(val)}
    ariaLabel="Document type"
    size="sm"
    align="right"
    onClickStopPropagation
    options={[
      { value: "receipt", label: "Receipt" },
      { value: "warranty_card", label: "Warranty card" },
      { value: "invoice", label: "Invoice" }
    ]}
    buttonClassName="min-w-[126px]"
  />
            </div>}
        </div>

        {
    /* Product Details fields */
  }
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-[#172033] mb-1">
              What is it? <span className="text-[#DC4545]">*</span>
            </label>
            <input
    type="text"
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="e.g. Dell XPS 15 Laptop, Samsung TV"
    className="w-full h-10 px-3.5 rounded-[11px] bg-white border border-black/[0.09] hover:border-black/[0.18] text-[13.5px] text-[#172033] placeholder:text-[#8E98A8] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors"
  />
          </div>

          <div className="min-w-0">
            <label className="block text-[12px] font-medium text-[#172033] mb-1">
              Price
            </label>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-[92px] shrink-0">
                <AppleSelect
    value={currency}
    onChange={setCurrency}
    ariaLabel="Currency"
    size="md"
    fullWidth
    buttonClassName="font-mono text-[12.5px]"
    options={[
      { value: "LKR", label: "LKR" },
      { value: "USD", label: "USD" },
      { value: "EUR", label: "EUR" },
      { value: "GBP", label: "GBP" }
    ]}
  />
              </div>
              <input
    type="number"
    step="0.01"
    min="0"
    value={price}
    onChange={(e) => setPrice(e.target.value)}
    placeholder="450000"
    className="flex-1 min-w-0 h-10 px-3 rounded-[11px] bg-white border border-black/[0.09] hover:border-black/[0.18] text-[13.5px] font-mono text-[#172033] tabular-nums placeholder:text-[#8E98A8] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors"
  />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#172033] mb-1">
              Shop name
            </label>
            <input
    type="text"
    value={shopName}
    onChange={(e) => setShopName(e.target.value)}
    placeholder="e.g. ABC Computers"
    className="w-full h-10 px-3.5 rounded-[11px] bg-white border border-black/[0.09] hover:border-black/[0.18] text-[13.5px] text-[#172033] placeholder:text-[#8E98A8] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors"
  />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#172033] mb-1">
              Purchase date
            </label>
            <AppleDatePicker
    value={purchaseDate}
    onChange={setPurchaseDate}
    ariaLabel="Purchase date"
    placeholder="Select date"
  />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#172033] mb-1">
              Expiry date
            </label>
            <AppleDatePicker
    value={expiryDate}
    onChange={setExpiryDate}
    ariaLabel="Expiry date"
    placeholder="No expiry set"
    align="right"
    minDate={purchaseDate}
    showPresets
    presetBaseDate={purchaseDate}
    allowClear
  />
          </div>
        </div>

        {error && <p className="text-[12.5px] text-[#DC4545]">{error}</p>}

        <div className="pt-1 mt-auto flex items-center justify-between gap-3">
          <div className="text-[12.5px] text-[#159B67] min-w-0">
            {savedNotice && <span className="inline-flex items-center gap-1 font-medium">
                <Check className="w-3.5 h-3.5" />
                <span>Saved to collection</span>
              </span>}
          </div>
          <button
    type="submit"
    className="h-10 px-5 rounded-xl bg-[#2A7CED] hover:bg-[#1766CC] text-white text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0"
  >
            Save product
          </button>
        </div>
      </form>
    </section>;
}
