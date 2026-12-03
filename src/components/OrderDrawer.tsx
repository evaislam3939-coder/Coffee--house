import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { FULL_MENU_ITEMS, formatBDT, type MenuItem } from '../data/coffeeData';
import type { OrderStatus, PublicOrderTrack } from '../data/orderTypes';
import { OrderStatusBadge } from './OrderStatusBadge';
import { SafeImage } from './SafeImage';

export interface CartEntry {
  item: MenuItem;
  quantity: number;
}

interface OrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  entries: CartEntry[];
  onUpdateQty: (id: string, delta: number) => void;
  onAddItem: (item: MenuItem) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

const PROGRESS_STEPS: OrderStatus[] = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed'];

export function OrderDrawer({
  isOpen,
  onClose,
  entries,
  onUpdateQty,
  onAddItem,
  onRemoveItem,
  onClearCart,
}: OrderDrawerProps) {
  const [drawerTab, setDrawerTab] = useState<'bag' | 'track'>('bag');
  const [pickupMode, setPickupMode] = useState<'Pickup' | 'Dine-In'>('Pickup');
  const [quickTab, setQuickTab] = useState<'All' | 'Drinks' | 'Pastries & Bites'>('All');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<PublicOrderTrack | null>(null);
  const [trackInput, setTrackInput] = useState('');
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackLoading, setTrackLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const fetchOrderStatus = async (orderCode: string) => {
    const clean = orderCode.trim().toUpperCase();
    if (!clean) return;
    setTrackLoading(true);
    setTrackError(null);
    try {
      const response = await fetch(`/api/orders/track/${encodeURIComponent(clean)}`);
      const data = (await response.json()) as { order?: PublicOrderTrack; error?: string };
      if (!response.ok || !data.order) {
        setTrackError(data.error ?? 'Order not found.');
        return;
      }
      setActiveOrder(data.order);
    } catch {
      setTrackError('Live tracking server is unavailable right now.');
    } finally {
      setTrackLoading(false);
    }
  };

  // Poll active order every 5 seconds while drawer is open on tracking view
  useEffect(() => {
    if (!isOpen || !activeOrder) return;
    if (activeOrder.status === 'Completed' || activeOrder.status === 'Cancelled') return;
    const timer = window.setInterval(() => {
      void fetchOrderStatus(activeOrder.orderCode);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isOpen, activeOrder]);

  if (!isOpen) return null;

  const subtotal = entries.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
  const vat = Math.round(subtotal * 0.05);
  const total = subtotal + vat;

  const handleCheckout = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = customerName.trim();
    if (!trimmedName) {
      setSubmitError('Please enter your name so we know who to call at the counter.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: trimmedName,
          customerPhone: customerPhone.trim(),
          mode: pickupMode,
          items: entries.map((e) => ({ id: e.item.id, quantity: e.quantity })),
        }),
      });

      const data = (await response.json()) as { order?: PublicOrderTrack; error?: string };
      if (!response.ok || !data.order) {
        setSubmitError(data.error ?? 'Unable to submit order. Please try again.');
        return;
      }

      setActiveOrder(data.order);
      setTrackInput(data.order.orderCode);
      setDrawerTab('track');
      onClearCart();
      setCustomerName('');
      setCustomerPhone('');
    } catch {
      setSubmitError('Could not connect to the café order desk. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trackInput.trim()) {
      setTrackError('Enter your order code (for example, CH-1041).');
      return;
    }
    void fetchOrderStatus(trackInput);
  };

  const handleClose = () => {
    setSubmitError(null);
    onClose();
  };

  const handleBrowseMenu = () => {
    handleClose();
    const menuEl = document.getElementById('menu');
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const quickPickItems = FULL_MENU_ITEMS.filter((item) => {
    if (quickTab === 'Drinks') {
      return (
        item.category === 'Hot Beverages' ||
        item.category === 'Cold Beverages' ||
        item.category === 'Refreshments'
      );
    }
    if (quickTab === 'Pastries & Bites') {
      return (
        item.category === 'Special Combos' ||
        item.category === 'Quick Bites' ||
        item.category === 'Desserts'
      );
    }
    return true;
  });

  const activeStepIndex = activeOrder ? PROGRESS_STEPS.indexOf(activeOrder.status) : -1;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Order Bag and Tracking"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF8F6] text-[#1C1412] h-full flex flex-col shadow-2xl border-l border-[#1C1412]/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1C1412]/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#B56E18]" strokeWidth={1.8} />
            <h2 className="font-display text-xl font-semibold text-[#1C1412]">
              {drawerTab === 'bag' ? 'Your Order Bag' : 'Order Status'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close order drawer"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#5C4E47] hover:bg-[#1C1412]/10 hover:text-[#1C1412] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Bag / Track Tab Switcher */}
        <div className="px-6 pt-3 pb-2 border-b border-[#1C1412]/10 bg-white">
          <div className="flex items-center gap-1 p-1 bg-[#F3EFEA] rounded-lg">
            <button
              type="button"
              onClick={() => setDrawerTab('bag')}
              className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                drawerTab === 'bag'
                  ? 'bg-[#1C1412] text-[#FAF8F6]'
                  : 'text-[#5C4E47] hover:text-[#1C1412]'
              }`}
            >
              Order Bag ({entries.reduce((s, e) => s + e.quantity, 0)})
            </button>
            <button
              type="button"
              onClick={() => setDrawerTab('track')}
              className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                drawerTab === 'track'
                  ? 'bg-[#1C1412] text-[#FAF8F6]'
                  : 'text-[#5C4E47] hover:text-[#1C1412]'
              }`}
            >
              Track Order
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {drawerTab === 'track' ? (
            <div className="space-y-5">
              <form onSubmit={handleTrackSearch} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#7A6B63] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={trackInput}
                    onChange={(e) => setTrackInput(e.target.value)}
                    placeholder="Order code (e.g. CH-1041)"
                    aria-label="Order code"
                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#1C1412]/20 bg-white text-sm text-[#1C1412] placeholder:text-[#8C7A6F] focus:outline-none focus:border-[#D4882A]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={trackLoading}
                  className="px-4 h-10 rounded-lg bg-[#1C1412] hover:bg-[#342622] disabled:opacity-60 text-[#FAF8F6] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {trackLoading ? 'Checking...' : 'Check'}
                </button>
              </form>

              {trackError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{trackError}</span>
                </div>
              )}

              {activeOrder ? (
                <div className="bg-white rounded-xl border border-[#1C1412]/10 p-5 space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#7A6B63]">Order Code</p>
                      <h3 className="font-display text-2xl font-semibold text-[#1C1412] tabular-nums">
                        {activeOrder.orderCode}
                      </h3>
                      <p className="text-xs text-[#5C4E47] mt-0.5">
                        {activeOrder.customerName} · {activeOrder.mode}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void fetchOrderStatus(activeOrder.orderCode)}
                      aria-label="Refresh order status"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#1C1412]/15 hover:border-[#D4882A] text-xs font-medium text-[#1C1412] cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${trackLoading ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  </div>

                  <div className="pt-3 border-t border-[#1C1412]/10 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#5C4E47]">Current Status</span>
                      <OrderStatusBadge status={activeOrder.status} />
                    </div>
                    {activeOrder.statusNote && (
                      <p className="text-xs text-[#4A3D37] bg-[#FAF8F6] rounded-lg p-3 border border-[#1C1412]/10">
                        {activeOrder.statusNote}
                      </p>
                    )}
                  </div>

                  {activeOrder.status !== 'Cancelled' && (
                    <div className="space-y-2 pt-2">
                      <p className="text-xs font-semibold text-[#5C4E47]">Progress</p>
                      <ol className="space-y-2">
                        {PROGRESS_STEPS.map((step, index) => {
                          const isDone = activeStepIndex >= index;
                          return (
                            <li key={step} className="flex items-center gap-2.5 text-xs">
                              <CheckCircle2
                                className={`w-4 h-4 shrink-0 ${
                                  isDone ? 'text-[#1F7A4C]' : 'text-[#1C1412]/20'
                                }`}
                              />
                              <span
                                className={
                                  isDone ? 'font-semibold text-[#1C1412]' : 'text-[#8C7A6F]'
                                }
                              >
                                {step === 'Ready' ? 'Ready for Pickup' : step}
                              </span>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  )}

                  <div className="pt-3 border-t border-[#1C1412]/10 space-y-1.5 text-xs">
                    {activeOrder.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-[#4A3D37]">
                        <span>
                          {item.quantity}× {item.name}
                        </span>
                        <span className="tabular-nums">
                          {formatBDT(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between font-semibold text-sm text-[#1C1412] pt-2 border-t border-[#1C1412]/10">
                      <span>Total (incl. 5% VAT)</span>
                      <span className="tabular-nums">{formatBDT(activeOrder.total)} BDT</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-[#1C1412]/10 p-6 text-center">
                  <p className="text-sm text-[#5C4E47] leading-relaxed mb-4">
                    Enter your order code above to check live confirmation and preparation updates from our Banani café team.
                  </p>
                  <button
                    type="button"
                    onClick={() => setDrawerTab('bag')}
                    className="px-4 py-2 min-h-[38px] rounded-lg bg-[#D4882A] hover:bg-[#E59A38] text-[#1C1412] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Start a New Order
                  </button>
                </div>
              )}
            </div>
          ) : entries.length === 0 ? (
            <div className="py-2">
              <p className="text-sm text-[#5C4E47] mb-4 leading-relaxed">
                Your order bag is currently empty. Add a drink or pastry below, or{' '}
                <button
                  type="button"
                  onClick={handleBrowseMenu}
                  className="font-semibold text-[#B56E18] hover:text-[#1C1412] underline underline-offset-4 cursor-pointer"
                >
                  browse the full café menu
                </button>
                .
              </p>

              {/* Quick Filter Tabs for Drinks & Pastries */}
              <div className="flex items-center gap-1 p-1 bg-[#EAE3DC] rounded-lg mb-4">
                {(['All', 'Drinks', 'Pastries & Bites'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setQuickTab(tab)}
                    className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      quickTab === tab
                        ? 'bg-[#1C1412] text-[#FAF8F6] font-semibold'
                        : 'text-[#4A3D37] hover:text-[#1C1412]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5 mb-5">
                {quickPickItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white border border-[#1C1412]/10"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 aspect-[4/3] rounded-md overflow-hidden bg-[#231A17] shrink-0">
                        <SafeImage
                          src={item.image}
                          alt={item.imageAlt}
                          className="w-full h-full object-cover"
                          fallbackLabel={item.name}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-semibold text-[#1C1412] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#6E5F57] tabular-nums">
                          {formatBDT(item.price)} · {item.category}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddItem(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#D4882A] hover:bg-[#E59A38] text-[#1C1412] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleBrowseMenu}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 min-h-[42px] rounded-lg border border-[#1C1412]/20 hover:border-[#D4882A] text-xs font-semibold text-[#1C1412] transition-colors cursor-pointer"
              >
                <span>Browse Full Café Menu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#1C1412]/10">
              {entries.map(({ item, quantity }) => (
                <li key={item.id} className="py-4 first:pt-0 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-16 aspect-[4/3] rounded-md overflow-hidden bg-[#231A17] shrink-0 mt-0.5">
                      <SafeImage
                        src={item.image}
                        alt={item.imageAlt}
                        className="w-full h-full object-cover"
                        fallbackLabel={item.name}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-base font-semibold text-[#1C1412]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#6E5F57] mt-0.5 tabular-nums">
                        {formatBDT(item.price)} each · {item.servingNote}
                      </p>

                      <div className="flex items-center gap-2 mt-3">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-[#1C1412]/15 bg-white hover:border-[#D4882A] text-[#1C1412] transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Increase ${item.name} quantity`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-[#1C1412]/15 bg-white hover:border-[#D4882A] text-[#1C1412] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="text-sm font-semibold text-[#1C1412] tabular-nums">
                      {formatBDT(item.price * quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex items-center gap-1 text-xs text-[#7A6B63] hover:text-[#991B1B] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Checkout */}
        {drawerTab === 'bag' && entries.length > 0 && (
          <form
            onSubmit={handleCheckout}
            className="px-6 py-5 border-t border-[#1C1412]/10 bg-white space-y-3.5"
          >
            <div className="flex items-center gap-1.5 p-1 bg-[#F3EFEA] rounded-lg">
              {(['Pickup', 'Dine-In'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPickupMode(mode)}
                  className={`flex-1 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    pickupMode === mode
                      ? 'bg-[#1C1412] text-[#FAF8F6]'
                      : 'text-[#5C4E47] hover:text-[#1C1412]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="pickup-name"
                  className="block text-xs font-semibold text-[#3D312C] mb-1"
                >
                  Name for Order
                </label>
                <input
                  id="pickup-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (submitError) setSubmitError(null);
                  }}
                  placeholder="Nusrat Jahan"
                  className="w-full h-10 px-3 rounded-lg border border-[#1C1412]/20 bg-[#FAF8F6] text-sm text-[#1C1412] focus:outline-none focus:border-[#D4882A]"
                />
              </div>

              <div>
                <label
                  htmlFor="pickup-phone"
                  className="block text-xs font-semibold text-[#3D312C] mb-1"
                >
                  Phone (Optional)
                </label>
                <input
                  id="pickup-phone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+880 17XX-XXXXXX"
                  className="w-full h-10 px-3 rounded-lg border border-[#1C1412]/20 bg-[#FAF8F6] text-sm text-[#1C1412] focus:outline-none focus:border-[#D4882A]"
                />
              </div>
            </div>

            {submitError && (
              <p role="alert" className="text-xs text-[#991B1B] font-medium">
                {submitError}
              </p>
            )}

            <div className="space-y-1.5 text-sm pt-2 border-t border-[#1C1412]/10">
              <div className="flex justify-between text-[#5C4E47]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatBDT(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5C4E47]">
                <span>VAT (5%)</span>
                <span className="tabular-nums">{formatBDT(vat)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base text-[#1C1412] pt-1">
                <span>Total (BDT)</span>
                <span className="tabular-nums">{formatBDT(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 min-h-[44px] rounded-lg bg-[#D4882A] hover:bg-[#E59A38] disabled:opacity-60 text-[#1C1412] text-sm font-semibold transition-colors cursor-pointer"
            >
              {submitting ? 'Submitting Order...' : `Place ${pickupMode} Order`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
