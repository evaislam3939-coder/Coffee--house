import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { SITE_LINKS } from '../data/coffeeData';

interface ContactFormState {
  name: string;
  email: string;
  topic: string;
  message: string;
}

const INITIAL_FORM: ContactFormState = {
  name: '',
  email: '',
  topic: 'General Inquiry',
  message: '',
};

const CONTACT_DETAILS = [
  {
    icon: MapPin,
    label: 'Address',
    value: 'House 42, Road 11, Block F, Banani, Dhaka 1213, Bangladesh',
  },
  {
    icon: Mail,
    label: 'Email',
    value: 'hello@coffeehousebd.com',
  },
  {
    icon: Phone,
    label: 'Phone',
    value: '+880 1711-004829',
  },
  {
    icon: Clock,
    label: 'Saturday – Thursday',
    value: '8:00 AM – 10:00 PM',
  },
  {
    icon: Clock,
    label: 'Friday Hours',
    value: '2:30 PM – 11:00 PM',
  },
  {
    icon: MapPin,
    label: 'Landmark',
    value: '2 min walk from Banani Bridge & Road 11 Park',
  },
  {
    icon: Globe,
    label: 'Takeaway & Dispatch',
    value: 'Counter Pickup · Dhaka Express Delivery',
  },
];

export function ContactSection() {
  const [form, setForm] = useState<ContactFormState>(INITIAL_FORM);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [copiedWebsite, setCopiedWebsite] = useState(false);

  const handleCopyWebsite = async () => {
    try {
      await navigator.clipboard.writeText(SITE_LINKS.websiteUrl);
      setCopiedWebsite(true);
      window.setTimeout(() => setCopiedWebsite(false), 1800);
    } catch {
      setCopiedWebsite(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedMessage = form.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setErrorMsg('Please complete your name, email address, and message before submitting.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address so our team can reply.');
      return;
    }

    setErrorMsg(null);
    setSubmittedName(trimmedName);
    setForm(INITIAL_FORM);
  };

  return (
    <section id="contact" className="bg-[#FAF8F6] text-[#1C1412] py-16 sm:py-24">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C1412] mb-3"
            style={{ textWrap: 'balance' }}
          >
            Contact Us
          </h2>
          <div className="w-14 h-0.5 bg-[#D4882A] mx-auto mb-4" aria-hidden="true" />
          <p className="text-sm sm:text-base text-[#5C4E47]">
            Questions about wholesale beans, private events, or table reservations in Dhaka? Reach out anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Cafe Info */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 sm:p-8 border border-[#1C1412]/10">
            <h3 className="font-display text-xl font-semibold text-[#1C1412] mb-5">
              Visit Our Banani Café
            </h3>

            <ul className="divide-y divide-[#1C1412]/10">
              {CONTACT_DETAILS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.label} className="py-3.5 first:pt-0 flex items-start gap-3.5">
                    <Icon className="w-4 h-4 text-[#B56E18] mt-1 shrink-0" strokeWidth={1.8} />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#7A6B63]">{item.label}</p>
                      <p className="text-sm text-[#1C1412] font-medium mt-0.5 tabular-nums">
                        {item.value}
                      </p>
                    </div>
                  </li>
                );
              })}

              {/* Website Link */}
              <li className="pt-3.5 pb-0 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <Globe className="w-4 h-4 text-[#B56E18] mt-1 shrink-0" strokeWidth={1.8} />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#7A6B63]">Website</p>
                    <a
                      href={SITE_LINKS.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#B56E18] hover:text-[#1C1412] underline underline-offset-4 mt-0.5 break-all"
                    >
                      <span>Open Live Website</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyWebsite}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-md border border-[#1C1412]/15 hover:border-[#D4882A] text-xs font-medium text-[#1C1412] transition-colors shrink-0 cursor-pointer"
                >
                  {copiedWebsite ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1F7A4C]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </li>
            </ul>
          </div>

          {/* Right Column: Interactive Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-[#1C1412]/10">
            {submittedName ? (
              <div className="py-10 text-center max-w-md mx-auto">
                <CheckCircle2 className="w-10 h-10 text-[#1F7A4C] mx-auto mb-4" strokeWidth={1.7} />
                <h3 className="font-display text-2xl font-semibold text-[#1C1412] mb-2">
                  Message Received
                </h3>
                <p className="text-sm text-[#5C4E47] leading-relaxed mb-6">
                  Thank you, {submittedName}. Our café team has received your note and will reply within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedName(null)}
                  className="inline-flex items-center justify-center px-5 py-2.5 min-h-[42px] rounded-lg bg-[#1C1412] hover:bg-[#342622] text-[#FAF8F6] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-[#3D312C] mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Nusrat Jahan"
                      required
                      className="w-full h-11 px-3.5 rounded-lg border border-[#1C1412]/20 bg-[#FAF8F6] text-sm text-[#1C1412] placeholder:text-[#8C7A6F] focus:outline-none focus:border-[#D4882A] focus:ring-2 focus:ring-[#D4882A]/25"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-[#3D312C] mb-1.5"
                    >
                      Your Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="nusrat@example.com"
                      required
                      className="w-full h-11 px-3.5 rounded-lg border border-[#1C1412]/20 bg-[#FAF8F6] text-sm text-[#1C1412] placeholder:text-[#8C7A6F] focus:outline-none focus:border-[#D4882A] focus:ring-2 focus:ring-[#D4882A]/25"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-semibold text-[#3D312C] mb-1.5"
                  >
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={form.topic}
                    onChange={(e) => setForm((prev) => ({ ...prev, topic: e.target.value }))}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#1C1412]/20 bg-[#FAF8F6] text-sm text-[#1C1412] focus:outline-none focus:border-[#D4882A] focus:ring-2 focus:ring-[#D4882A]/25"
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Table Reservation">Table Reservation</option>
                    <option value="Weekly Cupping Session">Weekly Cupping Session</option>
                    <option value="Wholesale Beans">Wholesale Beans</option>
                    <option value="Private Catering">Private Catering</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-[#3D312C] mb-1.5"
                  >
                    Your Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                    placeholder="Tell us what you are planning or how we can help..."
                    required
                    className="w-full p-3.5 rounded-lg border border-[#1C1412]/20 bg-[#FAF8F6] text-sm text-[#1C1412] placeholder:text-[#8C7A6F] focus:outline-none focus:border-[#D4882A] focus:ring-2 focus:ring-[#D4882A]/25 resize-y"
                  />
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3 rounded-lg bg-[#FEE2E2] text-[#991B1B] text-xs font-medium"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-lg bg-[#D4882A] hover:bg-[#E59A38] text-[#1C1412] text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1412]"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
