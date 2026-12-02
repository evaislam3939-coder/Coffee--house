import { useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { TESTIMONIALS } from '../data/coffeeData';

export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = TESTIMONIALS.length;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  // Compute 3 visible testimonials on desktop while keeping activeIndex centered/first
  const visibleItems = [
    TESTIMONIALS[activeIndex],
    TESTIMONIALS[(activeIndex + 1) % total],
    TESTIMONIALS[(activeIndex + 2) % total],
  ];

  return (
    <section id="testimonials" className="bg-[#FAF8F6] text-[#1C1412] py-16 sm:py-24">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C1412] mb-3"
              style={{ textWrap: 'balance' }}
            >
              Testimonials
            </h2>
            <div className="w-14 h-0.5 bg-[#D4882A] mb-3" aria-hidden="true" />
            <p className="text-sm sm:text-base text-[#5C4E47] max-w-lg">
              Words from neighborhood regulars, studio creatives, and morning espresso devotees.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonials"
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#1C1412]/15 bg-white text-[#1C1412] hover:border-[#D4882A] hover:text-[#B56E18] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4882A]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonials"
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#1C1412]/15 bg-white text-[#1C1412] hover:border-[#D4882A] hover:text-[#B56E18] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4882A]"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Responsive Slider Cards (1 visible on mobile, 2 on tablet, 3 on desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {visibleItems.map((item, idx) => (
            <article
              key={`${item.id}-${idx}`}
              className={`flex flex-col justify-between bg-white rounded-xl p-7 border border-[#1C1412]/10 transition-opacity duration-200 ${
                idx === 1 ? 'hidden md:flex' : idx === 2 ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <div>
                <div className="flex items-center gap-1 text-[#D4882A] mb-4" aria-label={`${item.rating} out of 5 stars`}>
                  {Array.from({ length: item.rating }).map((_, starIdx) => (
                    <Star key={starIdx} className="w-4 h-4 fill-current" />
                  ))}
                </div>

                <blockquote className="text-base text-[#2E2420] leading-[1.65] mb-6">
                  “{item.quote}”
                </blockquote>
              </div>

              <div className="pt-4 border-t border-[#1C1412]/10 flex items-center gap-3.5">
                <div
                  aria-hidden="true"
                  className="w-10 h-10 rounded-full bg-[#231A17] text-[#E59A38] font-display text-sm font-semibold flex items-center justify-center shrink-0"
                >
                  {item.initials}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#1C1412] truncate">{item.name}</p>
                  <p className="text-xs text-[#6E5F57] truncate">
                    {item.role} · {item.neighborhood}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Pagination Indicators */}
        <div className="flex items-center justify-center gap-2 mt-8">
          {TESTIMONIALS.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show testimonial from ${item.name}`}
                aria-current={isActive ? 'true' : undefined}
                className={`h-2.5 rounded-full transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4882A] ${
                  isActive ? 'w-7 bg-[#D4882A]' : 'w-2.5 bg-[#1C1412]/20 hover:bg-[#1C1412]/40'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
