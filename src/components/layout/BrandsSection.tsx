import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { brands as mockBrands } from "@/data/brands";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { brandService } from "@/lib/brandService";
import type { Brand } from "@/types/brand";

export default function BrandsSection() {
    const [brands, setBrands] = useState<Brand[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBrands = async () => {
            try {
                const liveBrands = await brandService.getBrands();
                if (liveBrands && liveBrands.length > 0) {
                    setBrands(liveBrands);
                } else {
                    setBrands(mockBrands);
                }
            } catch (error) {
                console.error("Error fetching live brands:", error);
                setBrands(mockBrands);
            } finally {
                setLoading(false);
            }
        };

        fetchBrands();
    }, []);

    if (loading) {
        return (
            <div className="py-32 bg-white flex justify-center items-center">
                <Loader2 className="animate-spin text-zinc-200" size={48} />
            </div>
        );
    }

    return (
        <section className="py-16 bg-[#0A0A0B] relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#3B82F6]/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[#3B82F6]/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="container mx-auto px-6 relative z-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-8">
                    <div>
                        <motion.span
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            className="text-[9px] font-bold tracking-[0.4em] uppercase text-[#3B82F6] mb-4 block"
                        >
                            Automotive Jurisdiction
                        </motion.span>
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            className="text-3xl md:text-5xl font-black tracking-tight uppercase leading-none text-[#F5F7FA]"
                        >
                            Elite <span className="text-[#16181D]">Brands</span>
                        </motion.h2>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, x: 10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                    >
                        <Link
                            to="/shop"
                            className="group flex items-center gap-4 text-[9px] font-bold uppercase tracking-[0.3em] text-[#9AA0A6] hover:text-[#F5F7FA] transition-all"
                        >
                            Explore Full Registry
                            <div className="w-8 h-8 rounded-full border border-[#262A30] flex items-center justify-center group-hover:bg-[#3B82F6] group-hover:text-white transition-all">
                                <ArrowUpRight size={12} />
                            </div>
                        </Link>
                    </motion.div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {brands.map((brand, index) => (
                        <motion.div
                            key={brand.slug}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: index * 0.1 }}
                            viewport={{ once: true }}
                            className="aspect-square relative group rounded-sm overflow-hidden border border-[#262A30] transition-all duration-500 bg-[#111214]"
                        >
                            <Link to={`/brand/${brand.slug}`} className="block w-full h-full relative">
                                {/* Full Background Image */}
                                <div className="absolute inset-0 flex items-center justify-center p-8">
                                    <img
                                        src={brand.logo}
                                        alt={brand.name}
                                        className="max-w-full max-h-full object-contain transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = `https://placehold.co/600x600/111/FFF?text=${brand.name}`;
                                        }}
                                    />
                                </div>

                                {/* Content Overlay */}
                                <div className="absolute inset-x-0 bottom-0 p-4 z-10 flex flex-col items-center justify-end h-full">
                                    <div className="relative overflow-hidden w-full">
                                        <h3 className="text-xs font-bold uppercase tracking-widest text-[#9AA0A6] group-hover:text-white text-center transition-colors duration-500">
                                            {brand.name}
                                        </h3>
                                    </div>

                                    {/* Reveal Button on Hover */}
                                    <div className="opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500 mt-2">
                                        <div className="flex items-center gap-1.5 text-[#3B82F6] text-[8px] font-bold uppercase tracking-[0.2em]">
                                            <span>Explore</span>
                                            <ArrowUpRight size={10} />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
