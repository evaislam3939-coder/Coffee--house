import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { FULL_MENU_ITEMS, formatBDT, type MenuItem } from '../data/coffeeData';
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

export function OrderDrawer({
  isOpen,
  onClose,
  entries,
  onUpdateQty,
  onAddItem,
  onRemoveItem,
  onClearCart,
}: OrderDrawerProps) {
  const [pickupMode, setPickupMode] = useState<'Pickup' | 'Dine-In'>('Pickup');
  const [quickTab, setQuickTab] = useState<'All' | 'Drinks' | 'Pastries & Bites'>('All');
  const [customerName, setCustomerName] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    name: string;
    mode: 'Pickup' | 'Dine-In';
    total: number;
  } | null>(null);
  const [nameError, setNameError] = useState(false);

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

  if (!isOpen) return null;

  const subtotal = entries.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
  const vat = Math.round(subtotal * 0.05);
  const total = subtotal + vat;

  const handleCheckout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = customerName.trim();
    if (!trimmed) {
      setNameError(true);
      return;
    }
    setNameError(false);
    const code = `CH-${1040 + Math.floor(Math.random() * 50)}`;
    setConfirmedOrder({
      orderNumber: code,
      name: trimmed,
      mode: pickupMode,
      total,
    });
    onClearCart();
    setCustomerName('');
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    setNameError(false);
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

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Order Bag"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF8F6] text-[#1C1412] h-full flex flex-col shadow-2xl border-l border-[#1C1412]/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#1C1412]/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#B56E18]" strokeWidth={1.8} />
            <h2 className="font-display text-xl font-semibold text-[#1C1412]">Your Order Bag</h2>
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmedOrder ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="w-11 h-11 text-[#1F7A4C] mx-auto mb-4" strokeWidth={1.7} />
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1F7A4C] mb-1">
                Order {confirmedOrder.orderNumber} Confirmed
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#1C1412] mb-2">
                Thank you, {confirmedOrder.name}
              </h3>
              <p className="text-sm text-[#5C4E47] leading-relaxed mb-6">
                Your {confirmedOrder.mode.toLowerCase()} order (
                <span className="tabular-nums font-semibold text-[#1C1412]">
                  {formatBDT(confirmedOrder.total)} BDT
                </span>
                ) is being prepared fresh at our Banani espresso bar and will be ready in 10–15 minutes.
              </p>
              <button
                type="button"
                onClick={() => setConfirmedOrder(null)}
                className="px-5 py-2.5 min-h-[42px] rounded-lg bg-[#1C1412] text-[#FAF8F6] text-sm font-medium hover:bg-[#342622] transition-colors cursor-pointer"
              >
                Start Another Order
              </button>
            </div>
          ) : entries.length === 0 ? (
            <div className="py-4">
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
        {entries.length > 0 && !confirmedOrder && (
          <form
            onSubmit={handleCheckout}
            className="px-6 py-5 border-t border-[#1C1412]/10 bg-white space-y-4"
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

            <div>
              <label
                htmlFor="pickup-name"
                className="block text-xs font-semibold text-[#3D312C] mb-1"
              >
                Name for Cup / Pickup
              </label>
              <input
                id="pickup-name"
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (nameError) setNameError(false);
                }}
                placeholder="Enter your name"
                className="w-full h-10 px-3 rounded-lg border border-[#1C1412]/20 bg-[#FAF8F6] text-sm text-[#1C1412] focus:outline-none focus:border-[#D4882A]"
              />
              {nameError && (
                <p className="text-xs text-[#991B1B] mt-1">
                  Please enter a name so we know who to call at the counter.
                </p>
              )}
            </div>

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
              className="w-full py-3 min-h-[44px] rounded-lg bg-[#D4882A] hover:bg-[#E59A38] text-[#1C1412] text-sm font-semibold transition-colors cursor-pointer"
            >
              Place {pickupMode} Order
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
