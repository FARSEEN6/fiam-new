import { motion } from "framer-motion";
import type { Brand } from "@/types/brand";

interface BrandStoryProps {
    brand: Brand;
}

export default function BrandStory({ brand }: BrandStoryProps) {
    if (!brand.story) return null;

    return (
        <section className="py-32 bg-zinc-50 relative overflow-hidden">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        viewport={{ once: true }}
                    >
                        <span className="text-[10px] font-black tracking-[0.6em] uppercase text-zinc-400 mb-8 block">
                            Our Heritage
                        </span>
                        <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase mb-12 leading-[0.9] text-black">
                            The <span className="text-zinc-200">Legacy</span> of {brand.name}
                        </h2>
                        <div className="space-y-8">
                            <p className="text-zinc-600 text-lg leading-relaxed font-medium">
                                {brand.story}
                            </p>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1 }}
                        viewport={{ once: true }}
                        className="relative"
                    >
                        <div className="aspect-[4/5] overflow-hidden rounded-[3rem] border border-black/5">
                            <img
                                src={brand.storyImage || brand.hero.images[0]}
                                alt={`${brand.name} Story`}
                                className="w-full h-full object-cover grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-1000"
                            />
                        </div>

                        {/* Decorative Badge */}
                        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-black p-1 rounded-full flex items-center justify-center transform -rotate-12 shadow-2xl">
                            <div className="w-full h-full border-2 border-white/10 rounded-full flex flex-col items-center justify-center text-white">
                                <span className="text-[8px] font-black uppercase tracking-widest text-white/50">Est.</span>
                                <span className="text-xl font-black">Archive</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
