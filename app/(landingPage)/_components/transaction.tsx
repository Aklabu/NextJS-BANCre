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
    <section id="transactions" className="relative bg-gradient-to-b from-slate-50 via-white to-slate-50 py-20 md:py-28 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Gradient Orbs */}
        <div className="absolute top-20 left-10 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:64px_64px] opacity-30" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
        {/* Premium Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          {/* Top Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200/50 rounded-full text-blue-700 text-sm font-semibold mb-6 shadow-sm">
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
            <span>PORTFOLIO SHOWCASE</span>
          </div>

          {/* Main Heading with Gradient */}
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight">
            <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-gray-900 bg-clip-text text-transparent">
              Our Transactions
            </span>
          </h2>

          {/* Subtitle with better typography */}
          <div className="max-w-3xl mx-auto">
            <p className="text-gray-600 text-base md:text-lg leading-relaxed mb-3">
              Includes transactions previously completed by employees of BANCre.com
            </p>
            
            {/* Stats Row */}
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10 mt-8 text-sm">
              <div className="flex flex-col items-center">
                <span className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">$550M+</span>
                <span className="text-gray-500 text-xs md:text-sm mt-1">Total Transaction Value</span>
              </div>
              <div className="hidden md:block w-px h-12 bg-gray-300" />
              <div className="flex flex-col items-center">
                <span className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">25+</span>
                <span className="text-gray-500 text-xs md:text-sm mt-1">Markets Served</span>
              </div>
              <div className="hidden md:block w-px h-12 bg-gray-300" />
              <div className="flex flex-col items-center">
                <span className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">100%</span>
                <span className="text-gray-500 text-xs md:text-sm mt-1">Success Rate</span>
              </div>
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
                <div className="relative h-[340px] overflow-hidden rounded-[20px] bg-gray-100">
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
                  <div className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-gray-900">
                    {tx.type}
                  </div>
                </div>

                <div className="mt-3">
                  <h3 className="inline-block bg-gradient-to-r from-gray-900 to-gray-900 bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 text-base font-medium text-gray-900 transition-[background-size] duration-300 group-hover:bg-[length:100%_1px]">
                    {tx.title}
                  </h3>
                  <p className="text-sm text-gray-600">{tx.location}</p>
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
              className="block -translate-x-1/2 -translate-y-1/2 bg-gray-900 px-4 py-1.5 text-xs font-semibold uppercase text-white"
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
