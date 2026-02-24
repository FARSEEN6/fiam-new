import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function HomeHero() {
    return (
        <section className="relative h-screen w-full overflow-hidden flex items-center justify-center">

            {/* Content */}
            <div className="relative z-10 container mx-auto px-6 h-full flex items-center justify-center text-center">
                <div className="max-w-4xl">
                    <motion.span
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="inline-block text-[9px] font-bold uppercase tracking-[0.4em] text-[#3B82F6] mb-4"
                    >
                        Precision Engineering
                    </motion.span>
                    <motion.h1
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="text-3xl md:text-5xl lg:text-6xl font-black text-white mb-6 leading-[1.1] tracking-tight uppercase font-heading"
                    >
                        FIAM <br /> AUTOMOTIVE
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className="text-zinc-400 text-[11px] md:text-xs max-w-lg mx-auto mb-10 leading-relaxed font-medium tracking-widest uppercase opacity-80"
                    >
                        Experience the pinnacle of automotive excellence with our curated collection of premium accessories and custom modifications.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.6 }}
                    >
                        <Link
                            to="/shop"
                            className="group relative inline-flex items-center gap-3 px-8 py-3 bg-[#3B82F6] text-white font-bold uppercase tracking-[0.3em] text-[9px] hover:bg-[#22D3EE] transition-all rounded-sm overflow-hidden"
                        >
                            <span className="relative z-10">Explore Inventory</span>
                            <ArrowRight size={12} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </motion.div>
                </div>
            </div>

            {/* Side Text Highlight */}
            <div className="absolute right-[-10%] top-1/2 -translate-y-1/2 select-none pointer-events-none opacity-[0.03] rotate-90 origin-center text-[25vw] font-black text-white whitespace-nowrap uppercase font-heading">
                FIAM ELITE
            </div>

        </section>
    );
}
