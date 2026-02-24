import { motion } from "framer-motion";

import { useCategories } from "@/hooks/useHomeContent";

interface BrandCategoriesProps {
    availableCategories: string[];
    onSelectCategory: (category: string) => void;
    activeCategory: string;
}

export default function BrandCategories({ availableCategories, onSelectCategory, activeCategory }: BrandCategoriesProps) {
    const { categories } = useCategories();

    // Filter global categories to only show ones that exist for this brand
    const brandRelevantCategories = categories.filter(cat =>
        availableCategories.some(ac => ac.toLowerCase() === cat.name.toLowerCase())
    );

    // Filter global categories to only show ones that exist for this brand
    // If no specific categories found in products, show global categories as options
    const displayCategories = brandRelevantCategories.length > 0
        ? brandRelevantCategories
        : categories.filter(c => c.enabled);

    return (
        <section className="py-24 bg-black border-t border-white/5">
            <div className="container mx-auto px-6">
                <div className="mb-16">
                    <span className="text-[10px] font-black tracking-[0.5em] uppercase text-zinc-600 mb-4 block text-center">
                        Archives by Department
                    </span>
                    <h2 className="text-4xl font-black uppercase tracking-tighter text-center">
                        Select <span className="text-zinc-800">Category</span>
                    </h2>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {/* "All" Category Card */}
                    <motion.button
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        onClick={() => onSelectCategory("all")}
                        className={`group relative aspect-square overflow-hidden rounded-[2rem] border transition-all duration-500 ${activeCategory === "all" ? "border-white" : "border-white/5"
                            }`}
                    >
                        <div className="absolute inset-0 bg-zinc-900 flex flex-col items-center justify-center p-8 text-center transition-transform duration-700 group-hover:scale-105">
                            <h3 className="text-sm font-black uppercase tracking-widest text-white mb-2">Complete Archive</h3>
                            <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-[0.2em]">All Products</span>
                        </div>
                    </motion.button>

                    {displayCategories.map((cat, index) => (
                        <motion.button
                            key={cat.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            onClick={() => onSelectCategory(cat.name.toLowerCase())}
                            className={`group relative aspect-square overflow-hidden rounded-[2rem] border transition-all duration-500 ${activeCategory === cat.name.toLowerCase() ? "border-white" : "border-white/5"
                                }`}
                        >
                            <img
                                src={cat.imageUrl}
                                alt={cat.name}
                                className="absolute inset-0 w-full h-full object-cover opacity-40 grayscale group-hover:grayscale-0 group-hover:opacity-60 transition-all duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                                <h3 className="text-sm font-black uppercase tracking-widest text-white mb-2">{cat.name}</h3>
                                <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-opacity">Explore Lineup</span>
                            </div>
                        </motion.button>
                    ))}
                </div>
            </div>
        </section>
    );
}
