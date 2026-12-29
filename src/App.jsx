/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { INITIAL_SETTINGS, createSeedProducts } from "./data/seedData";
import { evaluateProductWarranty, getTodayISO } from "./utils/dates";
import { TopBar } from "./components/TopBar";
import { AttentionPanel } from "./components/AttentionPanel";
import { QuickUploadCard } from "./components/QuickUploadCard";
import { CollectionView } from "./components/CollectionView";
import { ProductRegistrationModal } from "./components/ProductRegistrationModal";
import { ProductDetailDrawer } from "./components/ProductDetailDrawer";
import { WarrantyPassModal } from "./components/WarrantyPassModal";
import { DocumentPreviewModal } from "./components/DocumentPreviewModal";
import { CommandPalette } from "./components/CommandPalette";
import { SettingsDrawer } from "./components/SettingsDrawer";
import { TrashModal } from "./components/TrashModal";
const STORAGE_PRODUCTS_KEY = "lifevault_products_v2";
const STORAGE_SETTINGS_KEY = "lifevault_settings_v2";
function loadProducts() {
  try {
    const raw = window.localStorage.getItem(STORAGE_PRODUCTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
  }
  return createSeedProducts();
}
function loadSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) {
      const savedSettings = JSON.parse(raw);
      if (savedSettings.avatarUrl === "/src/assets/images/avatar_owner_profile_1798343255991.jpg") {
        savedSettings.avatarUrl = INITIAL_SETTINGS.avatarUrl;
      }
      return { ...INITIAL_SETTINGS, ...savedSettings };
    }
  } catch {
  }
  return INITIAL_SETTINGS;
}
export default function App() {
  const [products, setProducts] = useState(loadProducts);
  const [settings, setSettings] = useState(loadSettings);
  const [selectedId, setSelectedId] = useState(null);
  const [drawerTab, setDrawerTab] = useState("overview");
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [passProduct, setPassProduct] = useState(null);
  const [previewState, setPreviewState] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [trashOpen, setTrashOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [recentlySavedProduct, setRecentlySavedProduct] = useState(null);
  const toastTimer = useRef(null);
  function showToast(message, undoId) {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ message, undoId });
    toastTimer.current = window.setTimeout(() => setToast(null), 4e3);
  }
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(products));
    } catch {
    }
  }, [products]);
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
    }
  }, [settings]);
  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const activeProducts = useMemo(
    () => products.filter((p) => !p.deletedAt && p.ownershipStatus === "active"),
    [products]
  );
  const deletedProducts = useMemo(
    () => products.filter((p) => Boolean(p.deletedAt)),
    [products]
  );
  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedId && !p.deletedAt) || null,
    [products, selectedId]
  );
  const overview = useMemo(() => {
    let underWarranty = 0;
    let expiringSoon = 0;
    for (const p of activeProducts) {
      const ev = evaluateProductWarranty(p, settings.warningWindowDays);
      if (ev.status === "active" || ev.status === "expiring") underWarranty += 1;
      if (ev.status === "expiring") expiringSoon += 1;
    }
    return {
      total: activeProducts.length,
      underWarranty,
      expiringSoon
    };
  }, [activeProducts, settings.warningWindowDays]);
  function openProduct(id, tab = "overview") {
    setSelectedId(id);
    setDrawerTab(tab);
  }
  function handleSaveProduct(data, existingId) {
    const today = getTodayISO();
    if (existingId) {
      setProducts(
        (prev) => prev.map((p) => p.id === existingId ? { ...p, ...data, updatedAt: today } : p)
      );
      setRecentlySavedProduct({ id: existingId });
      showToast(`Updated \u201C${data.name}\u201D.`);
    } else {
      const newProduct = {
        ...data,
        id: `prod-${Date.now()}`,
        createdAt: today,
        updatedAt: today
      };
      setProducts((prev) => [newProduct, ...prev]);
      setRecentlySavedProduct({ id: newProduct.id });
      showToast(`Saved \u201C${newProduct.name}\u201D.`);
    }
    setEditingProduct(null);
  }
  function handleUpdateProduct(id, patch, activityMsg) {
    const today = getTodayISO();
    setProducts(
      (prev) => prev.map((p) => {
        if (p.id !== id) return p;
        return {
          ...p,
          ...patch,
          updatedAt: today,
          activity: activityMsg ? [{ id: `act-${Date.now()}`, date: today, message: activityMsg }, ...p.activity] : p.activity
        };
      })
    );
    if (activityMsg) showToast(activityMsg);
  }
  function handleSoftDelete(id) {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    setProducts(
      (prev) => prev.map((p) => p.id === id ? { ...p, deletedAt: getTodayISO() } : p)
    );
    showToast(`Moved \u201C${target.name}\u201D to trash.`, id);
  }
  function handleRestore(id) {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    setProducts(
      (prev) => prev.map((p) => p.id === id ? { ...p, deletedAt: void 0 } : p)
    );
    showToast(`Restored \u201C${target.name}\u201D.`);
  }
  return <div className="min-h-screen bg-[#F5F5F7] text-[#172033] flex flex-col">
      <TopBar
    products={products}
    avatarUrl={settings.avatarUrl}
    userName={settings.name}
    warningWindowDays={settings.warningWindowDays}
    onResetWorkspace={() => {
      setSelectedId(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }}
    onOpenSearch={() => setSearchOpen(true)}
    onAddProduct={() => {
      setEditingProduct(null);
      setRegistrationOpen(true);
    }}
    onOpenSettings={() => setSettingsOpen(true)}
    onSelectProduct={openProduct}
  />

      <main className="lv-no-print flex-1 w-full max-w-[1440px] mx-auto px-5 sm:px-8 pt-8 sm:pt-10 pb-28 sm:pb-16 space-y-8">
        {
    /* Clean intro + flat overview counts */
  }
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h1 className="text-[clamp(2rem,3.4vw,2.6rem)] font-semibold tracking-[-0.03em] leading-[1.1] text-[#172033]">
              Your products.
            </h1>
            <p className="text-[15px] text-[#697386] mt-1.5">
              Every purchase, warranty and proof in one place.
            </p>
          </div>

          <dl className="flex flex-wrap items-baseline gap-x-8 gap-y-3 border-t lg:border-t-0 pt-4 lg:pt-0 border-black/[0.07] tabular-nums">
            <div>
              <dt className="text-[12.5px] text-[#697386]">Registered products</dt>
              <dd className="text-[28px] font-semibold tracking-[-0.025em] text-[#172033] leading-tight mt-0.5">
                {overview.total}
              </dd>
            </div>
            <div>
              <dt className="text-[12.5px] text-[#697386]">Under warranty</dt>
              <dd className="text-[28px] font-semibold tracking-[-0.025em] text-[#159B67] leading-tight mt-0.5">
                {overview.underWarranty}
              </dd>
            </div>
            <div>
              <dt className="text-[12.5px] text-[#697386]">Expiring soon</dt>
              <dd
    className={`text-[28px] font-semibold tracking-[-0.025em] leading-tight mt-0.5 ${overview.expiringSoon > 0 ? "text-[#D99118]" : "text-[#172033]"}`}
  >
                {overview.expiringSoon}
              </dd>
            </div>
          </dl>
        </div>

        {
    /* Two balanced upper panels: Upload doc & add product + Warranty attention */
  }
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6">
            <QuickUploadCard
    defaultCurrency={settings.defaultCurrency}
    defaultInAppReminders={settings.defaultInAppReminders}
    defaultEmailReminders={settings.defaultEmailReminders}
    onSaveProduct={(data) => handleSaveProduct(data)}
    onOpenFullForm={() => {
      setEditingProduct(null);
      setRegistrationOpen(true);
    }}
  />
          </div>
          <div className="lg:col-span-6">
            <AttentionPanel
    products={products}
    warningWindowDays={settings.warningWindowDays}
    onSelectProduct={openProduct}
    onOpenWarrantyPass={(p) => setPassProduct(p)}
  />
          </div>
        </div>

        {
    /* My collection — Table only */
  }
        <CollectionView
    products={products}
    recentlySavedProduct={recentlySavedProduct}
    warningWindowDays={settings.warningWindowDays}
    onSelectProduct={openProduct}
    onOpenWarrantyPass={(p) => setPassProduct(p)}
    onAddProduct={() => {
      setEditingProduct(null);
      setRegistrationOpen(true);
    }}
    onRestoreDemoData={() => {
      setProducts(createSeedProducts());
      showToast("Sample products restored.");
    }}
  />
      </main>

      {
    /* Mobile bottom action bar */
  }
      <div className="lv-no-print sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/85 backdrop-blur-xl border-t border-black/[0.06] px-4 h-[58px] flex items-center justify-between gap-3">
        <button
    onClick={() => setSearchOpen(true)}
    className="flex-1 h-10 px-3 rounded-xl bg-[#F3F5F8] text-[#697386] text-[13.5px] flex items-center gap-2"
  >
          <Search className="w-4 h-4 shrink-0" />
          <span>Search products</span>
        </button>
        <button
    onClick={() => setTrashOpen(true)}
    className="w-10 h-10 rounded-xl border border-[#E6EAF0] flex items-center justify-center text-[#172033] shrink-0"
    aria-label="Trash"
  >
          <Trash2 className="w-4 h-4" />
        </button>
        <button
    onClick={() => {
      setEditingProduct(null);
      setRegistrationOpen(true);
    }}
    className="h-10 px-4 rounded-xl bg-[#2A7CED] text-white text-[13.5px] font-medium inline-flex items-center gap-1.5 shrink-0"
  >
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </button>
      </div>

      {
    /* Transient feedback toast */
  }
      {toast && <div
    role="status"
    className="lv-no-print fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#172033] text-white text-[13px] shadow-lg flex items-center gap-3 animate-lv-modal max-w-[calc(100vw-2rem)]"
  >
          <span className="truncate">{toast.message}</span>
          {toast.undoId && <button
    onClick={() => {
      handleRestore(toast.undoId);
      setToast(null);
    }}
    className="text-[#8AB9FF] hover:text-white font-medium whitespace-nowrap shrink-0"
  >
              Undo
            </button>}
        </div>}

      {
    /* Modals & Drawers */
  }
      <ProductRegistrationModal
    open={registrationOpen}
    editingProduct={editingProduct}
    defaultCurrency={settings.defaultCurrency}
    defaultInAppReminders={settings.defaultInAppReminders}
    defaultEmailReminders={settings.defaultEmailReminders}
    onClose={() => {
      setRegistrationOpen(false);
      setEditingProduct(null);
    }}
    onSaveProduct={handleSaveProduct}
  />

      <ProductDetailDrawer
    product={selectedProduct}
    initialTab={drawerTab}
    warningWindowDays={settings.warningWindowDays}
    onClose={() => setSelectedId(null)}
    onEditProduct={(p) => {
      setSelectedId(null);
      setEditingProduct(p);
      setRegistrationOpen(true);
    }}
    onOpenWarrantyPass={(p) => setPassProduct(p)}
    onPreviewDocument={(doc, p) => setPreviewState({ doc, product: p })}
    onUpdateProduct={handleUpdateProduct}
    onDeleteProduct={handleSoftDelete}
  />

      <WarrantyPassModal
    product={passProduct}
    warningWindowDays={settings.warningWindowDays}
    onClose={() => setPassProduct(null)}
    onPreviewDocument={(doc, p) => setPreviewState({ doc, product: p })}
  />

      <DocumentPreviewModal
    doc={previewState?.doc || null}
    product={previewState?.product || null}
    warningWindowDays={settings.warningWindowDays}
    onClose={() => setPreviewState(null)}
  />

      <CommandPalette
    open={searchOpen}
    products={products}
    warningWindowDays={settings.warningWindowDays}
    onClose={() => setSearchOpen(false)}
    onSelectProduct={openProduct}
    onOpenWarrantyPass={(p) => setPassProduct(p)}
    onAddProduct={() => {
      setEditingProduct(null);
      setRegistrationOpen(true);
    }}
  />

      <SettingsDrawer
    open={settingsOpen}
    settings={settings}
    productCount={activeProducts.length}
    onClose={() => setSettingsOpen(false)}
    onUpdate={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
  />

      <TrashModal
    open={trashOpen}
    deletedProducts={deletedProducts}
    onClose={() => setTrashOpen(false)}
    onRestore={handleRestore}
    onPermanentDelete={(id) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("Product permanently deleted.");
    }}
    onEmptyTrash={() => {
      setProducts((prev) => prev.filter((p) => !p.deletedAt));
      showToast("Trash emptied.");
    }}
  />
    </div>;
}
