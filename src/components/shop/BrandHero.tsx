import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Brand } from "@/types/brand";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface BrandHeroProps {
    brand: Brand;
}

export default function BrandHero({ brand }: BrandHeroProps) {
    const images = brand.hero.images || [brand.logo];
    const [currentIndex, setCurrentIndex] = useState(0);

    const nextSlide = () => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
    };

    const prevSlide = () => {
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    useEffect(() => {
        if (images.length <= 1) return;
        const interval = setInterval(nextSlide, 8000);
        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [images.length]);

    return (
        <section className="relative h-screen w-full overflow-hidden">
            {/* Background Images - Carousel */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0, scale: 1.1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className="absolute inset-0"
                >
                    <img
                        src={images[currentIndex]}
                        alt={brand.name}
                        className="w-full h-full object-cover"
                    />
                </motion.div>
            </AnimatePresence>

            {/* Content Overflowing Sidebar Style */}
            <div className="container mx-auto px-6 h-full flex items-center justify-center relative z-10">
                <div className="max-w-5xl text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                    >
                        <span className="inline-block text-[10px] font-black uppercase tracking-[0.5em] text-[#3B82F6] mb-6">
                            Official Archive
                        </span>
                        <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white mb-8 leading-[0.85] tracking-tighter uppercase font-heading">
                            {brand.hero.title || brand.name}
                        </h1>
                        <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed font-medium">
                            {brand.hero.tagline}
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* Navigation Arrows */}
            {images.length > 1 && (
                <>
                    <button
                        onClick={prevSlide}
                        className="absolute left-8 top-1/2 -translate-y-1/2 w-16 h-16 bg-black/40 backdrop-blur-2xl border border-white/10 text-white rounded-full flex items-center justify-center hover:bg-[#3B82F6] transition-all z-20 shadow-xl"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <button
                        onClick={nextSlide}
                        className="absolute right-8 top-1/2 -translate-y-1/2 w-16 h-16 bg-black/40 backdrop-blur-2xl border border-white/10 text-white rounded-full flex items-center justify-center hover:bg-[#3B82F6] transition-all z-20 shadow-xl"
                    >
                        <ChevronRight size={24} />
                    </button>

                    {/* Dots */}
                    <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-3 z-20">
                        {images.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrentIndex(i)}
                                className={`w-12 h-1 rounded-full transition-all shadow-sm ${currentIndex === i ? 'bg-[#3B82F6]' : 'bg-white/20 hover:bg-white/40'}`}
                            />
                        ))}
                    </div>
                </>
            )}

            {/* Side Branding */}
            <div className="absolute right-[-10%] top-1/2 -translate-y-1/2 select-none pointer-events-none opacity-[0.05] rotate-90 origin-center text-[20vw] font-black text-white whitespace-nowrap uppercase font-heading">
                {brand.name}
            </div>

            {/* Guaranteed Marquee */}
            <div className="absolute bottom-0 left-0 right-0 h-14 bg-black/80 backdrop-blur-md border-t border-white/10 z-30 flex items-center overflow-hidden">
                <div className="animate-marquee whitespace-nowrap flex items-center">
                    {Array(20).fill("").map((_, i) => (
                        <div key={i} className="flex items-center gap-12 px-6">
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Premium Quality</span>
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#3B82F6]">•</span>
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">Premium Quality</span>
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#3B82F6]">•</span>
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">Premium Quality</span>
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#3B82F6]">•</span>
                        </div>
                    ))}
                </div>
            </div>
        </section >
    );
}