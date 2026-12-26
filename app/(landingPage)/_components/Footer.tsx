"use client";
import Image from "next/image";
import Link from "next/link";
import { FaLinkedin, FaTwitter, FaYoutube } from "react-icons/fa6";

export default function Footer() {
  return (
    <footer className="relative bg-[#07101F] pt-16 pb-10 px-4 lg:px-6 font-inter border-t border-white/10">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />
      <div className="mx-auto w-full max-w-7xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="col-span-2 space-y-4">
          <div className="flex items-center space-x-2">
            <Link href="/">
              <Image
                src={"/logo/White_BANCre_hd.png"}
                alt={"logo"}
                width={150}
                height={50}
                className="h-auto w-[150px]"
              />
            </Link>
          </div>
          <div>
            <p className="text-slate-400 text-sm leading-relaxed">
              Transforming commercial real estate financing with
            </p>
            <p className="text-slate-400 text-sm leading-relaxed">
              AI- powered document analysis and lender connections.
            </p>
          </div>
          <div className="flex gap-3 pt-2">
            <a
              href="#"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/40 hover:bg-[#0D4DA5] hover:text-white"
            >
              <FaLinkedin className="text-base" />
            </a>
            <a
              href="#"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/40 hover:bg-[#0D4DA5] hover:text-white"
            >
              <FaTwitter className="text-base" />
            </a>
            <a
              href="#"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/40 hover:bg-[#0D4DA5] hover:text-white"
            >
              <FaYoutube className="text-base" />
            </a>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">Quick Links</h3>
          <ul className="space-y-3">
            <li>
              <a
                href="#"
                className="text-sm text-slate-400 hover:text-white transition-colors duration-300"
              >
                Features
              </a>
            </li>
            <li>
              <a
                href="#"
                className="text-sm text-slate-400 hover:text-white transition-colors duration-300"
              >
                Pricing
              </a>
            </li>
            <li>
              <a
                href="#"
                className="text-sm text-slate-400 hover:text-white transition-colors duration-300"
              >
                About
              </a>
            </li>
            <li>
              <Link
                href="/contact"
                className="text-sm text-slate-400 hover:text-white transition-colors duration-300"
              >
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">Legal</h3>
          <ul className="space-y-3">
            <li>
              <a
                href="#"
                className="text-sm text-slate-400 hover:text-white transition-colors duration-300"
              >
                Terms of Service
              </a>
            </li>
            <li>
              <a
                href="#"
                className="text-sm text-slate-400 hover:text-white transition-colors duration-300"
              >
                Privacy Policy
              </a>
            </li>
            <li>
              <a
                href="#"
                className="text-sm text-slate-400 hover:text-white transition-colors duration-300"
              >
                Cookie Policy
              </a>
            </li>
            <li>
              <a
                href="#"
                className="text-sm text-slate-400 hover:text-white transition-colors duration-300"
              >
                Security
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-7xl text-center text-slate-500 text-sm pt-8 mt-12 border-t border-white/10">
        <p>
          &copy; {new Date().getFullYear()} BANCRE CORPORATION. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
}
