import { useState } from 'react';
import { GALLERY_FRAMES } from '../data/coffeeData';
import { SafeImage } from './SafeImage';

const ROASTERY_PILLARS = [
  {
    index: '01',
    title: 'Small-Batch Drum Roasting',
    detail: 'Roasted every Tuesday & Friday to highlight natural caramel sweetness without bitterness.',
    icon: (
      <svg className="w-7 h-7 text-[#B56E18]" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5">
        <ellipse cx="16" cy="16" rx="9" ry="12" transform="rotate(-20 16 16)" />
        <path d="M12.5 6.5c2.2 4.5 1.2 9.2 3.5 13.5 1.2 2.2 1.8 4.1 1.5 6.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    index: '02',
    title: '9-Bar Precision Extraction',
    detail: 'Filtered mineral water heated to 201°F and weighed to the tenth of a gram for every shot.',
    icon: (
      <svg className="w-7 h-7 text-[#B56E18]" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 12h15v8a7.5 7.5 0 0 1-15 0v-8z" />
        <path d="M21 13.5h2.5a3 3 0 0 1 0 6H21" />
        <path d="M5 24h18" strokeLinecap="round" />
        <path d="M11 6c0 1.5 1.5 2 1.5 3.5M15.5 6c0 1.5 1.5 2 1.5 3.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    index: '03',
    title: 'Daily Laminated Viennoiserie',
    detail: '72-hour cold-fermented croissants and dark cacao espresso tarts baked fresh at 6:00 AM.',
    icon: (
      <svg className="w-7 h-7 text-[#B56E18]" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M5 20c0-5.5 4.9-10 11-10s11 4.5 11 10c0 1.7-1.3 3-3 3H8c-1.7 0-3-1.3-3-3z" />
        <path d="M11 11.5l1.5 11.5M21 11.5L19.5 23M16 10v13" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    index: '04',
    title: 'Direct-Trade Origin Lots',
    detail: 'Traceable harvests sourced from Ethiopia, Kenya, Colombia, and the Bandarban hills.',
    icon: (
      <svg className="w-7 h-7 text-[#B56E18]" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M25 7C16 7 9 13 9 22c0 1 .2 2 .5 3 9 0 15.5-6.5 15.5-18z" />
        <path d="M7 25c4-4 9-8 14-12" strokeLinecap="round" />
      </svg>
    ),
  },
];

export function GallerySection() {
  const [selectedId, setSelectedId] = useState(GALLERY_FRAMES[0].id);
  const activeFrame = GALLERY_FRAMES.find((f) => f.id === selectedId) ?? GALLERY_FRAMES[0];

  return (
    <section id="gallery" className="bg-[#F3EFEA] text-[#1C1412] py-16 sm:py-24">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C1412] mb-3"
              style={{ textWrap: 'balance' }}
            >
              Gallery
            </h2>
            <div className="w-14 h-0.5 bg-[#D4882A] mb-3" aria-hidden="true" />
            <p className="text-sm sm:text-base text-[#5C4E47] max-w-xl">
              Step inside our space—warm oak tables, calibrated pour-over bars, and mornings lit by brass pendants.
            </p>
          </div>

          {/* Interactive Gallery Frame Selector */}
          <div
            role="tablist"
            aria-label="Gallery Highlights"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {GALLERY_FRAMES.map((frame) => {
              const isSelected = frame.id === activeFrame.id;
              return (
                <button
                  key={frame.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(frame.id)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4882A] ${
                    isSelected
                      ? 'bg-[#1C1412] text-[#FAF8F6] font-semibold'
                      : 'bg-white text-[#4A3D37] border border-[#1C1412]/10 hover:border-[#D4882A]'
                  }`}
                >
                  {frame.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dominant 16:9 Gallery Showcase */}
        <div className="bg-white rounded-2xl overflow-hidden border border-[#1C1412]/10 mb-10">
          <div className="relative aspect-[16/9] w-full bg-[#231A17] overflow-hidden">
            <SafeImage
              src={activeFrame.image}
              alt={activeFrame.alt}
              className="w-full h-full object-cover transition-opacity duration-300"
              fallbackLabel={activeFrame.title}
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10 text-[#FAF8F6]">
              <p className="text-xs font-medium text-[#E59A38] mb-1.5">{activeFrame.detail}</p>
              <h3 className="font-display text-xl sm:text-2xl lg:text-3xl font-semibold mb-2">
                {activeFrame.title}
              </h3>
              <p className="text-sm sm:text-base text-[#E5DFDA] max-w-2xl leading-relaxed">
                {activeFrame.caption}
              </p>
            </div>
          </div>
        </div>

        {/* 4-Column Roastery Craft Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ROASTERY_PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="bg-white rounded-xl p-6 border border-[#1C1412]/10 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  {pillar.icon}
                  <span className="font-display text-sm font-semibold text-[#8C7A6F] tabular-nums">
                    {pillar.index}
                  </span>
                </div>
                <h4 className="font-display text-lg font-semibold text-[#1C1412] mb-2">
                  {pillar.title}
                </h4>
                <p className="text-sm text-[#5C4E47] leading-relaxed">{pillar.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
