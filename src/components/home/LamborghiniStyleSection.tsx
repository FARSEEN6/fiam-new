import { motion } from "framer-motion";
import { ArrowRight, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getLamborghiniStyleSection } from "@/lib/homeContentService";
import type { LamborghiniStyleSection } from "@/types/home";

export default function LamborghiniStyleSection() {
    const [sectionData, setSectionData] = useState<LamborghiniStyleSection | null>(null);

    useEffect(() => {
        getLamborghiniStyleSection().then(setSectionData);
    }, []);

    // Defaults if no data
    const data = sectionData || {
        heading: "UNLEASH YOUR TRUE STYLE",
        subHeading: "FIAM PREMIUM",
        imageUrl: "https://images.unsplash.com/photo-1621135802920-133df287f89c?q=80&w=2574&auto=format&fit=crop",
        ctaText: "Explore The Collection",
        ctaLink: "/shop",
        secondaryCtaText: "Download Brochure",
        titleColor: "#F5F7FA",
        descriptionColor: "#9AA0A6",
        textAlign: "center",
        fontSize: "large",
        grayscale: true,
        brightness: 100,
        contrast: 125,
        imageHeight: "auto",
        imageWidth: "100%",
        imagePosition: "center"
    };

    const getImageFilter = () => {
        const filters = [];
        if (data.grayscale) filters.push("grayscale(100%)");
        if (data.brightness && data.brightness !== 100) filters.push(`brightness(${data.brightness}%)`);
        if (data.contrast && data.contrast !== 100) filters.push(`contrast(${data.contrast}%)`);
        return filters.join(" ");
    };

    const getHeadingSize = () => {
        switch (data.fontSize) {
            case 'small': return "text-xl md:text-2xl";
            case 'medium': return "text-2xl md:text-3xl";
            case 'large': default: return "text-2xl md:text-4xl";
        }
    };

    return (
        <section className="relative w-full text-[#F5F7FA] py-16 md:py-20 overflow-hidden border-t border-[#262A30]">
            {/* Background Text - Subtle & Clean */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02] select-none">
                <span
                    className="text-[6rem] md:text-[10rem] font-black uppercase tracking-tighter whitespace-nowrap"
                    style={{ color: data.descriptionColor }}
                >
                    {data.subHeading}
                </span>
            </div>

            <div className="container mx-auto px-6 relative z-10">
                <div
                    className="flex flex-col items-center"
                    style={{ textAlign: data.textAlign || 'center' }}
                >

                    {/* Main Headline */}
                    <motion.h2
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className={`${getHeadingSize()} font-bold font-heading uppercase tracking-tight mb-8`}
                        style={{ color: data.titleColor }}
                    >
                        {data.heading}
                    </motion.h2>

                    {/* Car Image (Side Profile) */}
                    <motion.div
                        initial={{ x: 100, opacity: 0 }}
                        whileInView={{ x: 0, opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="relative w-full max-w-5xl mb-12"
                    >

                        <img
                            src={data.imageUrl}
                            alt="Premium Feature"
                            className="relative drop-shadow-2xl z-10 block mx-auto"
                            style={{
                                filter: getImageFilter(),
                                height: data.imageHeight !== 'auto' ? data.imageHeight : undefined,
                                width: data.imageWidth,
                                objectFit: 'contain',
                                objectPosition: data.imagePosition
                            }}
                        />
                    </motion.div>

                    {/* Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className="flex flex-col sm:flex-row gap-4"
                    >
                        <Link
                            to={data.ctaLink}
                            className="bg-[#3B82F6] text-white px-6 py-2.5 text-[9px] font-bold uppercase tracking-[0.2em] hover:bg-[#22D3EE] transition-all rounded-sm shadow-lg shadow-blue-900/10"
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                {data.ctaText} <ArrowRight size={12} />
                            </span>
                        </Link>

                        {data.secondaryCtaText && (
                            <button
                                className="px-6 py-2.5 text-[9px] font-bold uppercase tracking-[0.2em] border border-[#262A30] text-[#F5F7FA] hover:bg-[#F5F7FA] hover:text-[#0A0A0B] transition-all rounded-sm"
                            >
                                <span className="flex items-center gap-2">
                                    {data.secondaryCtaText} <Download size={12} />
                                </span>
                            </button>
                        )}
                    </motion.div>

                </div>
            </div>
        </section>
    );
}
