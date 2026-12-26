import FeaturesCard from "./FeaturesCard";
import { FaRobot } from "react-icons/fa6";
import { SiGoogledocs } from "react-icons/si";
import { FaHandshake } from "react-icons/fa";
import { GoGraph } from "react-icons/go";
import { FaShieldAlt } from "react-icons/fa";
import Headline from "@/components/Headline";
import Description from "@/components/Description";
import Button from "@/components/Button";
import Image from "next/image";

type Feature = {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  iconBgColor: string;
};

const Features = () => {
  const features: Feature[] = [
    {
      id: 6,
      title: "30 Years CRE Experience",
      description:
        "AI technologies combined with actual CRE experience accelerate going to market for the optimal financing. BANCre's network includes thousands of real lender relationships developed over years of closing deals.",
      icon: <FaHandshake className="text-blue-300" size={40} />,
      iconBgColor: "rgba(59,130,246,0.12)",
    },
    {
      id: 1,
      title: "Lender Tools fo Faster Quotes",
      description:
        "Lender view deals with Interactive Offering Memordums and can export rent rolls, operating statements, and property information directly into their own excel models to make quoting deals faster.",
      icon: <FaRobot className="text-blue-300" size={40} />,
      iconBgColor: "rgba(59,130,246,0.12)",
    },
    {
      id: 2,
      title: "Instant Offering Memorandums",
      description:
        "Upload rent rolls, leases or financials and let AI structure them to generate professional offering memorandums ready to distribute to Lenders. Go to market in minutes instead of weeks.",
      icon: <SiGoogledocs className="text-blue-300" size={40} />,
      iconBgColor: "rgba(59,130,246,0.12)",
    },
    {
      id: 4,
      title: "Save Time & Costs",
      description:
        "AI and BANCre partnerships will enable time and cost savings in origination and closing including, due diligence, KYC, third-party reports and legal.",
      icon: <GoGraph className="text-blue-300" size={40} />,
      iconBgColor: "rgba(59,130,246,0.12)",
    },
    {
      id: 3,
      title: "View Documents with BANCre AI Analyst",
      description:
        "View deals and do Q&A about property documents with our intelligent AI chatbot BANCre analyst 24/7.",
      icon: <FaHandshake className="text-blue-300" size={40} />,
      iconBgColor: "rgba(59,130,246,0.12)",
    },

    {
      id: 5,
      title: "Real-Time Loan Quote Comparison",
      description:
        "Receive and compare loan quotes from multiple qualified lenders in one centralized platform",
      icon: <FaShieldAlt className="text-blue-300" size={40} />,
      iconBgColor: "rgba(59,130,246,0.12)",
    },
  ];

  return (
    <div className="relative py-24 md:py-32 mx-auto max-w-7xl px-4">
      <div>
        {/* Section Header with Modern Design */}
        <div className="flex flex-col items-center text-center space-y-6">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/15 rounded-full text-blue-200 text-xs font-semibold tracking-[0.14em]">
            <span className="w-1.5 h-1.5 bg-sky-400 rounded-full" />
            <span>OUR ADVANTAGES</span>
          </div>

          {/* Decorative line */}
          <div className="flex items-center gap-4">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-blue-400/70" />
            <div className="flex text-white text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight">
              <h1 className="font-light">Why</h1>
              <h1 className="font-extrabold px-2 bg-gradient-to-r from-sky-300 via-blue-400 to-sky-300 bg-clip-text text-transparent tracking-tight">
                BANCre
              </h1>
              <h1 className="font-light">?</h1>
            </div>
            <div className="h-px w-12 bg-gradient-to-l from-transparent to-blue-400/70" />
          </div>

          {/* Description with better typography */}
          <Description 
            text="BANCre leverages technology to revolutionize the origination and closing process of commercial real estate loans." 
            className="!text-slate-300 text-lg md:text-xl max-w-3xl leading-relaxed text-center"
          />

          {/* Stats Bar - Optional Enhancement */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4 text-slate-300 text-sm">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">
              <div className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              <span>AI-Powered Analysis</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
              <span>30+ Years Experience</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Instant Processing</span>
            </div>
          </div>
        </div>
      </div>

      {/* Feature cards grid with enhanced spacing */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6 mt-16 justify-items-center">
        {features.map((feature, idx) => (
          <div key={idx} className="w-full flex justify-center">
            <FeaturesCard
              icon={feature.icon}
              iconBgColor={feature.iconBgColor}
              title={feature.title}
              description={feature.description}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Features;
