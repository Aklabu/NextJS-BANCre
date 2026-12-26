"use client";
import { FaAngleRight } from "react-icons/fa6";
import { motion } from "framer-motion";
import { Clock, ShieldCheck, Zap } from "lucide-react";

const BADGES = [
  { label: "AI-Powered", Icon: Zap },
  { label: "Secure", Icon: ShieldCheck },
  { label: "Real-Time", Icon: Clock },
];

const Banner = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className="relative"
    >
      <div className="w-full h-[90vh] min-h-[560px] bg-black relative flex flex-col items-center justify-center text-white overflow-hidden">
        {/* Background video: muted, looping and inline, so browsers autoplay it (also on iPhone).
            Slightly enlarged and softened: a soft image looks intended, a pixelated one doesn't. */}
        <video
          className="absolute inset-0 h-full w-full object-cover scale-105 blur-[1px] saturate-[0.85]"
          src="/videos/bancre-hero.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />

        {/* Darker on the left, where the text is */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/20" />

        {/* Darker at the top (under the navbar) and the bottom (under the badges and button) */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />

        {/* Fine dot screen: breaks up compression blocks and blur, so the video reads as sharp */}
        <div className="absolute inset-0 bg-[radial-gradient(rgba(0,0,0,0.45)_1px,transparent_1px)] bg-[size:3px_3px]" />

        {/* Soft vignette around the edges */}
        <div className="absolute inset-0 shadow-[inset_0_0_160px_rgba(0,0,0,0.7)]" />

        {/* Content container */}
        <div className="flex flex-col w-full items-start gap-8 px-5 md:px-10 lg:px-16 md:absolute bottom-10 lg:bottom-16 z-10">
          {/* Main heading: one idea per line */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-5xl text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.08] tracking-tight drop-shadow-[0_2px_24px_rgba(0,0,0,0.5)]"
          >
            Your Banker for
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 bg-clip-text text-transparent animate-gradient sm:whitespace-nowrap">
              Commercial Real Estate
            </span>
            <br />
            Powered by AI
          </motion.h1>

          <div className="w-full flex gap-8 flex-col md:flex-row justify-between items-start md:items-end">
            {/* Subtitle and badges */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="max-w-2xl"
            >
              <p className="text-lg md:text-xl lg:text-2xl leading-relaxed text-white/85">
                Loan Origination, Brokerage and Capital Markets.
                <span className="block font-semibold text-blue-300">Faster, Cheaper, Smarter.</span>
              </p>

              <div className="flex flex-wrap gap-2.5 mt-6">
                {BADGES.map(({ label, Icon }) => (
                  <div
                    key={label}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-sm font-medium text-white/90"
                  >
                    <Icon className="h-4 w-4 text-blue-300" />
                    {label}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* CTA button */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="relative group"
            >
              {/* Button glow effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur opacity-40 group-hover:opacity-100 transition duration-500" />

              <button
                className="relative button-primary px-6 py-3 rounded-full text-sm md:text-base flex items-center gap-3 cursor-pointer whitespace-nowrap shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 font-semibold"
                onClick={() => {
                  document.getElementById('transactions')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <span>VIEW TRANSACTIONS</span>
                <FaAngleRight className="group-hover:translate-x-1 transition-transform duration-300" />
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Banner;
