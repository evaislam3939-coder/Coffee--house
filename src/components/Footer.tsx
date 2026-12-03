import { useState } from 'react';
import { X } from 'lucide-react';

interface FooterProps {
  onOpenAdmin?: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  const [policyModal, setPolicyModal] = useState<'privacy' | 'refund' | null>(null);

  return (
    <footer className="bg-[#1C1412] text-[#D8CFC8] border-t border-white/10">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
        <p className="text-[#B8AEA7] text-center sm:text-left">
          © 2026 Coffee House · Road 11, Banani, Dhaka
        </p>

        <nav aria-label="Footer Navigation" className="flex flex-wrap items-center justify-center gap-6">
          <a href="#about" className="hover:text-[#E59A38] transition-colors whitespace-nowrap shrink-0">
            About
          </a>
          <a href="#menu" className="hover:text-[#E59A38] transition-colors whitespace-nowrap shrink-0">
            Menu
          </a>
          <a href="#gallery" className="hover:text-[#E59A38] transition-colors whitespace-nowrap shrink-0">
            Gallery
          </a>
          <a href="#contact" className="hover:text-[#E59A38] transition-colors whitespace-nowrap shrink-0">
            Contact
          </a>
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hover:text-[#E59A38] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Admin Dashboard
            </button>
          )}
          <button
            type="button"
            onClick={() => setPolicyModal('privacy')}
            className="hover:text-[#E59A38] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => setPolicyModal('refund')}
            className="hover:text-[#E59A38] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Refund Policy
          </button>
        </nav>
      </div>

      {policyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={policyModal === 'privacy' ? 'Privacy Policy' : 'Refund Policy'}
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="w-full max-w-md bg-[#FAF8F6] text-[#1C1412] rounded-2xl p-6 shadow-2xl border border-[#1C1412]/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="font-display text-xl font-semibold">
                {policyModal === 'privacy' ? 'Privacy Policy' : 'Refund Policy'}
              </h3>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                aria-label="Close policy dialog"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-[#1C1412]/10 text-[#5C4E47] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#4A3D37] leading-relaxed mb-5">
              {policyModal === 'privacy'
                ? 'Coffee House collects only the name and email address you provide when placing a pickup order or submitting a contact inquiry. We never sell or share guest details with third parties.'
                : 'If any espresso drink, cold brew, or pastry falls short of expectations, let our baristas know at the counter or via hello@coffeehousebd.com for an immediate remake or full refund.'}
            </p>
            <button
              type="button"
              onClick={() => setPolicyModal(null)}
              className="px-4 py-2 min-h-[40px] rounded-lg bg-[#1C1412] text-[#FAF8F6] text-xs font-semibold hover:bg-[#342622] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
