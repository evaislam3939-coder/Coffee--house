import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import {
  FEATURED_MENU_ITEMS,
  FULL_MENU_ITEMS,
  MENU_CATEGORIES,
  formatBDT,
  type MenuCategory,
  type MenuItem,
} from '../data/coffeeData';
import { SafeImage } from './SafeImage';

interface MenuSectionProps {
  onAddToCart: (item: MenuItem) => void;
  cartQuantities: Record<string, number>;
}

export function MenuSection({ onAddToCart, cartQuantities }: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const filteredItems =
    selectedCategory === 'All'
      ? FULL_MENU_ITEMS
      : FULL_MENU_ITEMS.filter((item) => item.category === selectedCategory);

  const handleAdd = (item: MenuItem) => {
    onAddToCart(item);
    setJustAddedId(item.id);
    window.setTimeout(() => {
      setJustAddedId((current) => (current === item.id ? null : current));
    }, 1200);
  };

  return (
    <section id="menu" className="bg-[#231A17] text-[#FAF8F6] py-16 sm:py-24">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#FAF8F6] mb-3"
            style={{ textWrap: 'balance' }}
          >
            Our Menu
          </h2>
          <div className="w-14 h-0.5 bg-[#D4882A] mx-auto mb-4" aria-hidden="true" />
          <p className="text-sm sm:text-base text-[#CFC5BE]">
            Handcrafted hot beverages, slow-steeped cold brews, botanical refreshments, and warm bakery pairings. All prices in BDT (৳).
          </p>
        </div>

        {/* Signature 3-Column Visual Showcase (uniform 4:3 cards, identical field order) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-16">
          {FEATURED_MENU_ITEMS.map((item) => {
            const qty = cartQuantities[item.id] ?? 0;
            const isJustAdded = justAddedId === item.id;

            return (
              <article
                key={item.id}
                className="group flex flex-col bg-[#2D221E] rounded-xl overflow-hidden border border-white/10 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#1C1412]">
                  <SafeImage
                    src={item.image}
                    alt={item.imageAlt}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackLabel={item.name}
                  />
                </div>

                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#E59A38] font-medium mb-1.5">
                      {item.category}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#FAF8F6] mb-2">
                      {item.name}
                    </h3>
                    <p className="text-sm text-[#CFC5BE] leading-relaxed mb-5">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                    <span className="text-base font-semibold text-[#FAF8F6] tabular-nums">
                      {formatBDT(item.price)}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleAdd(item)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#D4882A] hover:bg-[#E59A38] text-[#1C1412] text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF8F6]"
                    >
                      {isJustAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5 shrink-0" />
                          <span className="tabular-nums">
                            {qty > 0 ? `Add (${qty})` : 'Add to Order'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Full Café Menu Board with Pictures on Every Item & BDT Prices */}
        <div className="bg-[#1C1412] rounded-2xl border border-white/10 p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 pb-6 border-b border-white/10">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#FAF8F6]">
                Full Café Board
              </h3>
              <p className="text-xs sm:text-sm text-[#B8AEA7] mt-1">
                Filter by category and add directly to your pickup order · Prices in Bangladeshi Taka (BDT).
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Menu Categories"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
            >
              {MENU_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59A38] ${
                      isActive
                        ? 'bg-[#D4882A] text-[#1C1412] font-semibold'
                        : 'bg-[#2D221E] text-[#D8CFC8] hover:text-[#FAF8F6] hover:bg-[#3A2C27]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
            {filteredItems.map((item) => {
              const qty = cartQuantities[item.id] ?? 0;
              const isJustAdded = justAddedId === item.id;

              return (
                <article
                  key={item.id}
                  className="group flex items-stretch gap-4 p-4 rounded-xl bg-[#251B18] border border-white/10 hover:border-[#E59A38]/40 transition-colors"
                >
                  {/* Item Picture (4:3 uniform thumbnail) */}
                  <div className="w-24 sm:w-28 aspect-[4/3] rounded-lg overflow-hidden bg-[#1C1412] shrink-0 self-center">
                    <SafeImage
                      src={item.image}
                      alt={item.imageAlt}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      fallbackLabel={item.name}
                    />
                  </div>

                  {/* Item Details & BDT Price + Add Button */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#E59A38] font-medium mb-0.5">
                        {item.category} · {item.servingNote}
                      </p>
                      <h4 className="font-display text-base font-semibold text-[#FAF8F6] truncate">
                        {item.name}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#CFC5BE] leading-relaxed line-clamp-2 mt-1">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="text-sm sm:text-base font-semibold text-[#FAF8F6] tabular-nums">
                        {formatBDT(item.price)}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleAdd(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-md border border-white/20 hover:border-[#E59A38] hover:text-[#E59A38] text-xs font-medium text-[#FAF8F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59A38]"
                      >
                        {isJustAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#E59A38]" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span className="tabular-nums">{qty > 0 ? `Add (${qty})` : 'Add'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
