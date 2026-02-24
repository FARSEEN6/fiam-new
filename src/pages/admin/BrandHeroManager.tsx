
import { useState, useEffect } from "react";
import AdminLayout from "@/components/layout/AdminLayout";
import { brandService } from "@/lib/brandService";
import { productService } from "@/lib/productService";
import type { Brand } from "@/types/brand";
import type { Product } from "@/types/product";
import {
    Search,
    Plus,
    Trash2,
    Loader2,
    ChevronRight,
    Layout,
    Package,
    ArrowLeft
} from "lucide-react";
import toast from "react-hot-toast";

export default function BrandHeroManager() {
    const [brands, setBrands] = useState<Brand[]>([]);
    const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
    const [allProducts, setAllProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [brandsData, productsData] = await Promise.all([
                    brandService.getBrands(),
                    productService.getProducts()
                ]);
                setBrands(brandsData);
                setAllProducts(productsData);
            } catch (error) {
                console.error("Error loading data:", error);
                toast.error("Failed to load management data");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const handleAddProductToHero = async (product: Product) => {
        if (!selectedBrand) return;

        const currentHeroProducts = selectedBrand.heroProducts || [];
        if (currentHeroProducts.some(p => p.id === product.id)) {
            toast.error("Product already in selection");
            return;
        }

        const updatedHeroProducts = [...currentHeroProducts, product];
        await updateBrandHero(selectedBrand.id, updatedHeroProducts);
    };

    const handleRemoveProductFromHero = async (productId: string) => {
        if (!selectedBrand) return;

        const updatedHeroProducts = (selectedBrand.heroProducts || []).filter(p => p.id !== productId);
        await updateBrandHero(selectedBrand.id, updatedHeroProducts);
    };

    const updateBrandHero = async (brandId: string, heroProducts: Product[]) => {
        setUpdating(true);
        try {
            await brandService.updateBrand(brandId, { heroProducts } as Partial<Brand>);

            // Update local state
            setBrands(brands.map(b => b.id === brandId ? { ...b, heroProducts } : b));
            setSelectedBrand(prev => prev ? { ...prev, heroProducts } : null);

            toast.success("Design sequence updated");
        } catch (error) {
            console.error("Update error:", error);
            toast.error("Failed to commit changes");
        } finally {
            setUpdating(false);
        }
    };

    const filteredProducts = allProducts.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <Loader2 className="animate-spin text-black" size={48} />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="min-h-screen bg-white text-black pb-32">
                <header className="mb-12 border-b border-zinc-100 pb-8">
                    <div className="flex items-center gap-4 mb-4">
                        {selectedBrand && (
                            <button onClick={() => setSelectedBrand(null)} className="p-2 hover:bg-zinc-50 rounded-full transition-colors">
                                <ArrowLeft size={20} />
                            </button>
                        )}
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-400">
                            Management / Cinematic Brand Identity
                        </span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter uppercase leading-none">
                        {selectedBrand ? `${selectedBrand.name} Hero` : "Brand Aesthetics"}
                    </h1>
                </header>

                {!selectedBrand ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {brands.map(brand => (
                            <button
                                key={brand.id}
                                onClick={() => setSelectedBrand(brand)}
                                className="group p-8 border border-zinc-100 hover:border-black transition-all text-left flex flex-col items-start gap-6 bg-white shadow-sm hover:shadow-xl"
                            >
                                <div className="h-16 w-32 bg-zinc-50 border border-zinc-100 p-4 rounded-xl flex items-center justify-center overflow-hidden">
                                    <img src={brand.logo} alt="" className="max-h-full max-w-full object-contain filter brightness-0" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black uppercase tracking-tight mb-2">{brand.name}</h3>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                                        {brand.heroProducts?.length || 0} Hero Products Assigned
                                    </p>
                                </div>
                                <div className="mt-auto w-full pt-6 border-t border-zinc-50 flex items-center justify-between">
                                    <span className="text-[9px] font-black uppercase tracking-widest group-hover:text-black transition-colors text-zinc-300">
                                        Configure Sequence
                                    </span>
                                    <ChevronRight size={16} className="text-zinc-300 group-hover:text-black group-hover:translate-x-1 transition-all" />
                                </div>
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                        {/* Selected Hero Products */}
                        <section>
                            <div className="flex items-center justify-between mb-8 border-b border-zinc-100 pb-4">
                                <h2 className="text-xs font-black uppercase tracking-[0.4em] text-zinc-400 flex items-center gap-3">
                                    <Layout size={16} /> Current Cinematic Selection
                                </h2>
                                <span className="text-[10px] font-black text-black bg-zinc-100 px-3 py-1 rounded-full">
                                    {selectedBrand.heroProducts?.length || 0} ITEMS
                                </span>
                            </div>

                            <div className="space-y-4">
                                {selectedBrand.heroProducts?.map(product => (
                                    <div key={product.id} className="p-4 border border-zinc-100 flex items-center gap-6 group hover:border-black transition-colors">
                                        <div className="h-20 w-20 bg-zinc-50 border border-zinc-100 overflow-hidden rounded-lg">
                                            <img src={product.images?.[0]} alt="" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-sm font-black uppercase tracking-wider">{product.name}</h4>
                                            <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400">{product.category}</p>
                                            <p className="text-xs font-bold mt-1 text-black">₹{product.prices?.IN?.toLocaleString()}</p>
                                        </div>
                                        <button
                                            onClick={() => handleRemoveProductFromHero(product.id)}
                                            className="h-10 w-10 flex items-center justify-center text-zinc-300 hover:text-red-600 transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))}

                                {(!selectedBrand.heroProducts || selectedBrand.heroProducts.length === 0) && (
                                    <div className="py-24 text-center border border-dashed border-zinc-100 rounded-2xl bg-zinc-50/30">
                                        <Package className="mx-auto text-zinc-200 mb-4" size={48} />
                                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Sequence is currently empty</p>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Search & Add Products */}
                        <section>
                            <div className="mb-8 border-b border-zinc-100 pb-4">
                                <h2 className="text-xs font-black uppercase tracking-[0.4em] text-zinc-400 flex items-center gap-3">
                                    <Search size={16} /> Inventory Ledger
                                </h2>
                            </div>

                            <div className="relative mb-6">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-300" size={18} />
                                <input
                                    type="text"
                                    placeholder="SEARCH CATALOG DESIGNATION..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full h-14 bg-zinc-50 border border-zinc-100 pl-12 pr-6 text-xs font-black tracking-widest uppercase focus:border-black transition-colors outline-none"
                                />
                            </div>

                            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-zinc-200">
                                {filteredProducts.map(product => (
                                    <div key={product.id} className="p-4 border border-zinc-100 flex items-center gap-6 group hover:border-black transition-colors bg-white">
                                        <div className="h-16 w-16 bg-zinc-50 border border-zinc-100 overflow-hidden rounded-lg">
                                            <img src={product.images?.[0]} alt="" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-xs font-black uppercase tracking-wider">{product.name}</h4>
                                            <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400">{product.category}</p>
                                        </div>
                                        <button
                                            onClick={() => handleAddProductToHero(product)}
                                            disabled={updating || selectedBrand.heroProducts?.some(p => p.id === product.id)}
                                            className="h-10 px-4 flex items-center gap-2 bg-black text-white text-[9px] font-black uppercase tracking-[0.2em] hover:bg-zinc-800 transition-all disabled:bg-zinc-100 disabled:text-zinc-400"
                                        >
                                            <Plus size={14} /> {selectedBrand.heroProducts?.some(p => p.id === product.id) ? "Assigned" : "Assign"}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
