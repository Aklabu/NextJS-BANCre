"use client";
import React from 'react';
import { motion } from 'framer-motion';

type FeaturesCardProps = {
    title?: string;
    description?: string;
    icon?: React.ReactNode;
    iconBgColor?: string;
};

// Glass card for the navy "Why BANCre?" section: translucent fill, thin light border,
// a blue glow and top highlight on hover.
const FeaturesCard = ({
    title = "Feature Title",
    description = "Feature description goes here.",
    icon,
    iconBgColor = "rgba(59,130,246,0.12)",

}: FeaturesCardProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className='relative group w-full h-full'
        >
            <div className="relative h-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm transition-all duration-500 group-hover:-translate-y-1 group-hover:border-blue-400/40 group-hover:bg-white/[0.06] group-hover:shadow-[0_24px_60px_-24px_rgba(59,130,246,0.45)]">
                {/* Top highlight line */}
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                {/* Soft glow in the corner */}
                <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-blue-500/20 blur-3xl opacity-0 transition-opacity duration-700 group-hover:opacity-100" />

                <div className="relative flex h-full flex-col gap-5 p-7">
                    {/* Icon */}
                    <div
                        style={{ backgroundColor: iconBgColor }}
                        className='inline-flex h-14 w-14 items-center justify-center rounded-xl ring-1 ring-inset ring-blue-400/20 transition-transform duration-500 group-hover:scale-105'
                    >
                        <div className="scale-[0.65]">
                            {icon}
                        </div>
                    </div>

                    {/* Title */}
                    <h3 className='text-lg font-semibold leading-snug tracking-tight text-white'>
                        {title}
                    </h3>

                    {/* Description */}
                    <p className='flex-1 text-sm leading-relaxed text-slate-400 transition-colors duration-500 group-hover:text-slate-300'>
                        {description}
                    </p>

                    {/* Bottom link-style hint */}
                    <div className="flex items-center gap-2 text-xs font-medium text-sky-300 opacity-0 transition-all duration-500 translate-y-2 group-hover:translate-y-0 group-hover:opacity-100">
                        <span>Learn more</span>
                        <svg className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default FeaturesCard;
