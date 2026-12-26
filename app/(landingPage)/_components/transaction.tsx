"use client";
import React from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Keyboard, Mousewheel } from "swiper/modules";
import { motion, useMotionValue, useSpring } from "framer-motion";
import "swiper/css";

const transactions = [
  {
    id: 1,
    title: "Sheraton Miami Freedom Park",
    location: "Miami, FL",
    image: "/images/img2.jpg",
    type: "Hospitality",
    value: "$125M",
    status: "Closed"
  },
  {
    id: 2,
    title: "Sheraton Miami Freedom Park",
    location: "Miami, FL",
    image: "/images/img3.jpg",
    type: "Mixed-Use",
    value: "$89M",
    status: "Closed"
  },
  {
    id: 3,
    title: "945 Bryant",
    location: "San Francisco, CA",
    image: "/images/img2.jpg",
    type: "Office",
    value: "$156M",
    status: "Closed"
  },
  {
    id: 4,
    title: "Marram Montauk",
    location: "Montauk, NY",
    image: "/images/img3.jpg",
    type: "Hospitality",
    value: "$42M",
    status: "Closed"
  },
  {
    id: 5,
    title: "Pioneer Building",
    location: "San Francisco, CA",
    image: "/images/img2.jpg",
    type: "Office",
    value: "$78M",
    status: "Closed"
  },
  {
    id: 6,
    title: "Sycamore Haus",
    location: "West Hollywood, CA",
    image: "/images/img3.jpg",
    type: "Multifamily",
    value: "$63M",
    status: "Closed"
  },
];

const Transaction = () => {
  // "Drag" label that follows the mouse over the slider. It uses motion values,
  // not state, because re-rendering makes Swiper update in the middle of a drag.
  const labelOpacity = useMotionValue(0);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const labelX = useSpring(pointerX, { stiffness: 500, damping: 40 });
  const labelY = useSpring(pointerY, { stiffness: 500, damping: 40 });

  const moveDragLabel = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    pointerX.set(x);
    pointerY.set(y);
    if (labelOpacity.get() === 0) {
      // Start at the mouse instead of flying in from the last position
      labelX.jump(x);
      labelY.jump(y);
      labelOpacity.set(1);
    }
  };

  return (
    <section id="transactions" className="relative scroll-mt-20 border-t border-white/5 bg-[#0C1B33] py-20 md:py-28 overflow-hidden">

      <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
        {/* Premium Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 ring-1 ring-white/15 rounded-full text-blue-200 text-xs font-semibold tracking-[0.14em] mb-6">
            <span className="w-1.5 h-1.5 bg-sky-400 rounded-full" />
            <span>PORTFOLIO SHOWCASE</span>
          </div>

          {/* Main Heading */}
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-5 tracking-tight text-white">
            Our Transactions
          </h2>

          {/* Subtitle */}
          <div className="max-w-3xl mx-auto">
            <p className="text-slate-400 text-base md:text-lg leading-relaxed">
              Includes transactions previously completed by employees of BANCre.com
            </p>

            {/* Stats Row */}
            <div className="mt-10 grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm">
              {[
                { value: "$550M+", label: "Total Transaction Value" },
                { value: "25+", label: "Markets Served" },
                { value: "100%", label: "Success Rate" },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col items-center px-3 py-5 md:py-6">
                  <span className="text-2xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-sky-300 to-blue-400 bg-clip-text text-transparent">{stat.value}</span>
                  <span className="text-slate-400 text-xs md:text-sm mt-1">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

      </div>

      <div className="relative mx-auto max-w-[1520px] px-5 md:px-10">
        {/* Drag Slider */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative select-none"
          onPointerMove={moveDragLabel}
          onPointerLeave={() => labelOpacity.set(0)}
        >
          <Swiper
            modules={[Keyboard, Mousewheel]}
            slidesPerView="auto"
            spaceBetween={24}
            speed={600}
            longSwipesRatio={0.15}
            keyboard={{ enabled: true, onlyInViewport: true }}
            mousewheel={{ forceToAxis: true }}
            className="[&_.swiper-wrapper]:!ease-[cubic-bezier(0.25,1,0.5,1)] md:[mask-image:linear-gradient(270deg,transparent_0%,black_16%)]"
          >
            {transactions.map((tx) => (
              <SwiperSlide key={tx.id} className="group md:!w-[450px]">
                <div className="relative h-[340px] overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.6)]">
                  <Image
                    src={tx.image}
                    alt={tx.title}
                    fill
                    sizes="(min-width: 768px) 510px, 100vw"
                    // Swiper cancels a drag when an image finishes loading, so load early
                    loading="eager"
                    draggable={false}
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/30 to-transparent" />
                  <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm backdrop-blur">
                    {tx.type}
                  </div>
                </div>

                <div className="mt-4">
                  <h3 className="inline-block bg-gradient-to-r from-sky-300 to-sky-300 bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 text-base font-semibold text-white transition-[background-size,color] duration-300 group-hover:bg-[length:100%_1px] group-hover:text-sky-300">
                    {tx.title}
                  </h3>
                  <p className="text-sm text-slate-400">{tx.location}</p>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          <motion.div
            aria-hidden
            style={{ x: labelX, y: labelY, opacity: labelOpacity }}
            className="pointer-events-none absolute left-0 top-0 z-20"
          >
            <span
              className="block -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0D4DA5] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white shadow-lg"
            >
              Drag
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Transaction;
