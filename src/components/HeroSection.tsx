import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../data/coffeeData';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onOrderNow: () => void;
}

export function HeroSection({ onOrderNow }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="bg-[#1C1412] text-[#FAF8F6] py-14 sm:py-20 lg:py-24 overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-10 lg:gap-12">
          {/* Left Column: Editorial Copy & CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="font-display italic text-lg sm:text-xl text-[#E59A38] tracking-wide mb-3">
              Best Coffee in Town
            </p>

            <h1
              className="font-display font-semibold text-[#FAF8F6] leading-[1.12] tracking-tight mb-5"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.6rem)',
                textWrap: 'balance',
              }}
            >
              Make your day great with our special coffee
            </h1>

            <p className="text-base sm:text-lg text-[#D8CFC8] leading-relaxed max-w-xl mb-8">
              Welcome to our coffee paradise, where every single-origin bean tells a story and every freshly pulled cup sparks quiet joy.
            </p>

            <div className="flex flex-wrap items-center gap-4 mb-10">
              <button
                type="button"
                onClick={onOrderNow}
                className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-[#D4882A] hover:bg-[#E59A38] text-[#1C1412] text-sm font-semibold transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF8F6]"
              >
                <span>Order Now</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <a
                href="#contact"
                className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-lg border border-white/25 hover:border-[#E59A38] text-[#FAF8F6] hover:text-[#E59A38] text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E59A38]"
              >
                Contact Us
              </a>
            </div>

            <div className="pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#B8AEA7]">
              <span>Single-Origin Arabica</span>
              <span aria-hidden="true">·</span>
              <span>Small-Batch Roasted in Dhaka</span>
              <span aria-hidden="true">·</span>
              <span>Scratch Morning Bakery</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Open 8 AM – 10 PM</span>
            </div>
          </div>

          {/* Right Column: Balanced Hero Photography */}
          <div className="lg:col-span-6 flex items-stretch">
            <div className="w-full aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[440px] rounded-2xl overflow-hidden bg-[#261C19] border border-white/10 shadow-2xl">
              <SafeImage
                src={IMAGES.heroEspresso}
                alt="Steaming ceramic cup of fresh espresso surrounded by roasted coffee beans on dark walnut table"
                className="w-full h-full object-cover"
                fallbackLabel="Artisan Espresso"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
