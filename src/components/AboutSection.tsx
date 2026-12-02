import { useState } from 'react';
import { IMAGES } from '../data/coffeeData';
import { SafeImage } from './SafeImage';

export function AboutSection() {
  const [socialNotice, setSocialNotice] = useState<string | null>(null);

  const handleSocialClick = (platform: string) => {
    setSocialNotice(`Following @coffeehouse.roastery on ${platform} — daily roast drops posted at 8 AM.`);
  };

  return (
    <section id="about" className="bg-[#FAF8F6] text-[#1C1412] py-16 sm:py-24">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-10 lg:gap-14">
          {/* Left Column: Editorial Barista Photography */}
          <div className="lg:col-span-5 flex items-stretch">
            <div className="w-full aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[400px] rounded-2xl overflow-hidden bg-[#EAE3DC] border border-[#1C1412]/10">
              <SafeImage
                src={IMAGES.aboutBarista}
                alt="Barista pouring latte art at our sunlit wooden coffee bar"
                className="w-full h-full object-cover"
                fallbackLabel="Our Coffee Bar"
              />
            </div>
          </div>

          {/* Right Column: Narrative & Craft Details */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C1412] mb-3"
              style={{ textWrap: 'balance' }}
            >
              About Us
            </h2>
            <div className="w-14 h-0.5 bg-[#D4882A] mb-6" aria-hidden="true" />

            <p className="text-base text-[#3D312C] leading-[1.7] mb-4 max-w-[65ch]">
              At Coffee House in Banani, Dhaka, we pride ourselves on being a go-to destination for
              coffee lovers and conversation seekers alike. We are dedicated to providing an
              exceptional coffee experience in a cozy and inviting atmosphere, where guests can
              relax, unwind, and enjoy their time in comfort.
            </p>

            <p className="text-base text-[#5C4E47] leading-[1.7] mb-7 max-w-[65ch]">
              Every lot is sourced directly from high-altitude smallholder farms, roasted in small
              batches each Tuesday and Friday, and paired with morning viennoiserie laminated in-house.
            </p>

            <div className="grid grid-cols-3 gap-4 py-5 border-t border-b border-[#1C1412]/10 mb-6">
              <div>
                <p className="font-display text-xl sm:text-2xl font-semibold text-[#1C1412] tabular-nums">
                  12+
                </p>
                <p className="text-xs text-[#5C4E47] mt-0.5">Single-Origin Lots</p>
              </div>
              <div>
                <p className="font-display text-xl sm:text-2xl font-semibold text-[#1C1412] tabular-nums">
                  18 hrs
                </p>
                <p className="text-xs text-[#5C4E47] mt-0.5">Cold Brew Steep</p>
              </div>
              <div>
                <p className="font-display text-xl sm:text-2xl font-semibold text-[#1C1412] tabular-nums">
                  6:00 AM
                </p>
                <p className="text-xs text-[#5C4E47] mt-0.5">Daily Oven Bake</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-[#5C4E47] mb-6">
              <span>Direct-Trade Farms</span>
              <span aria-hidden="true">·</span>
              <span>Small-Batch Drum Roasted</span>
              <span aria-hidden="true">·</span>
              <span>Scratch Morning Bakery</span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6E5F57]">
                Connect
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSocialClick('Instagram')}
                  aria-label="Coffee House on Instagram"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#1C1412]/15 text-[#1C1412] hover:border-[#D4882A] hover:text-[#B56E18] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4882A]"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialClick('Facebook')}
                  aria-label="Coffee House on Facebook"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#1C1412]/15 text-[#1C1412] hover:border-[#D4882A] hover:text-[#B56E18] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4882A]"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialClick('X')}
                  aria-label="Coffee House on X"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#1C1412]/15 text-[#1C1412] hover:border-[#D4882A] hover:text-[#B56E18] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4882A]"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
                    <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
                  </svg>
                </button>
              </div>
              {socialNotice && (
                <p className="text-xs text-[#6E5F57] mt-1 w-full" role="status">
                  {socialNotice}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
