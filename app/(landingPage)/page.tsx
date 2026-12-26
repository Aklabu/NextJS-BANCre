import Banner from "./_components/Banner";
import { FaArrowRight } from "react-icons/fa6";
import Headline from "@/components/Headline";
import Description from "@/components/Description";
import Features from "./_components/Features";
import ComponentAnimation from "./_components/Animation";
import Partners from "./_components/Partners";
import Transaction from "./_components/transaction";

// Homepage palette: navy everywhere (no white section backgrounds). Base #0A1628, alternate #0C1B33,
// footer #07101F. White text, slate-300/400 body text, sky-300/blue-400 highlights, brand blue #0D4DA5
// for buttons. Sections are separated by soft blue glows and thin white/5 lines.

const TRUST_POINTS = ["Secure Platform", "24/7 Support", "Free to Start"];

const page = () => {
  return (
    <div className="overflow-hidden bg-[#0A1628] text-white">
      {/* Hero Section */}
      <Banner />

      {/* AI Document Viewer Section */}
      <section className="relative bg-[#0A1628] py-10 lg:py-16">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(60%_100%_at_50%_0%,rgba(59,130,246,0.18),transparent)]" />
        <div className="relative">
          <ComponentAnimation />
        </div>
      </section>

      {/* Transactions Section */}
      <Transaction />

      {/* Features Section */}
      <section className="relative z-0 overflow-hidden border-t border-white/5 bg-[#0A1628]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_0%,rgba(59,130,246,0.22),transparent)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
        <Features />
      </section>

      {/* Partners Section */}
      <section className="relative overflow-hidden border-t border-white/5 bg-[#0C1B33] pt-20 md:pt-24 pb-20 text-center">
        <div className="relative z-10 px-4">
          <div className="mx-auto mb-5 h-1 w-12 rounded-full bg-gradient-to-r from-sky-400 to-blue-500" />
          <Headline
            text="Our Network of Partners"
            className="text-3xl md:text-4xl !text-white tracking-tight"
          />
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-400">
            Trusted by leading institutions and organizations across the commercial real estate industry
          </p>
        </div>

        <div className="relative z-10 mt-12">
          <Partners />
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative border-t border-white/5 bg-[#0A1628] px-4 py-20 md:py-28">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#12264A] to-[#0C1B33] px-6 py-16 md:px-16 md:py-20 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]">
          {/* Glow and grid inside the card */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(59,130,246,0.30),transparent)]" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(60%_70%_at_50%_30%,black,transparent)]" />

          <div className="relative space-y-6 text-center">
            {/* Badge */}
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-blue-200">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              Join Our Network
            </div>

            <Headline
              text="Join the BANCre Capital Markets Network"
              className="mx-auto max-w-3xl text-3xl md:text-5xl !text-white tracking-tight leading-tight"
            />

            <Description
              text="Become a BANCre broker and leverage technology to build your own capital markets
                  origination business."
              className="mx-auto max-w-2xl text-center text-lg md:text-xl !text-slate-300 leading-relaxed"
            />

            {/* Contact Button */}
            <div className="flex items-center justify-center pt-6">
              <a
                href="/contact"
                className="group inline-flex items-center gap-3 rounded-full bg-[#0D4DA5] px-8 py-4 text-base font-semibold text-white shadow-lg shadow-blue-900/50 ring-1 ring-inset ring-white/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-600 md:text-lg"
              >
                <span>Contact Us</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white transition-transform duration-300 group-hover:translate-x-1">
                  <FaArrowRight className="h-3 w-3" />
                </span>
              </a>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 pt-8 text-sm text-slate-300">
              {TRUST_POINTS.map((point) => (
                <div key={point} className="flex items-center gap-2">
                  <svg className="h-5 w-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default page;
