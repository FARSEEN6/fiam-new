import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { useProductStore } from '@/store/useProductStore';
import type { Product } from '@/types/product';
import ProductCard from '@/components/shop/ProductCard';
import { Search } from "lucide-react";
import SEO from "@/components/common/SEO";
import { useCategories } from "@/hooks/useHomeContent";

const MOCK_PRODUCTS: Product[] = [
    {
        id: "mock-1",
        name: "Premium Leather Seat Covers",
        price: 15999,
        discountPrice: 12999,
        images: ["https://images.unsplash.com/photo-1503376763036-066120622c74?q=80&w=2070&auto=format&fit=crop"],
        category: "Seat Covers",
        description: "High-quality leather seat covers for premium comfort.",
        isNew: true,
        stock: 10,
        createdAt: Date.now(),
        updatedAt: Date.now()
    },
    {
        id: "mock-2",
        name: "Carbon Fiber Steering Wheel",
        price: 25000,
        images: ["https://images.unsplash.com/photo-1616422285623-13ff0162193c?q=80&w=1931&auto=format&fit=crop"],
        category: "Steering Wheel Covers",
        description: "Real carbon fiber steering wheel with ergonomic grip.",
        stock: 5,
        createdAt: Date.now(),
        updatedAt: Date.now()
    },
    {
        id: "mock-3",
        name: "LED Headlight Kit",
        price: 8500,
        discountPrice: 6999,
        images: ["https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?q=80&w=2072&auto=format&fit=crop"],
        category: "LED Lights",
        description: "Bright LED headlights for better night visibility.",
        isNew: true,
        stock: 20,
        createdAt: Date.now(),
        updatedAt: Date.now()
    },
    {
        id: "mock-4",
        name: "Performance Exhaust System",
        price: 45000,
        images: ["https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?q=80&w=2070&auto=format&fit=crop"],
        category: "Spoilers",
        description: "Enhance your car's sound and performance.",
        stock: 3,
        createdAt: Date.now(),
        updatedAt: Date.now()
    },
    {
        id: "mock-5",
        name: "All-Weather Floor Mats",
        price: 4500,
        images: ["https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=1887&auto=format&fit=crop"],
        category: "Floor Mats",
        description: "Durable floor mats to protect your car's carpet.",
        stock: 15,
        createdAt: Date.now(),
        updatedAt: Date.now()
    },
    {
        id: "mock-6",
        name: "Ceramic Coating Kit",
        price: 3500,
        images: ["https://images.unsplash.com/photo-1601362840469-51e4d8d58785?q=80&w=2070&auto=format&fit=crop"],
        category: "Cleaning Kits",
        description: "Professional grade ceramic coating for long lasting shine.",
        stock: 50,
        createdAt: Date.now(),
        updatedAt: Date.now()
    }
];

export default function Shop() {
    console.log("Shop component rendering");
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const searchQuery = searchParams.get('search') || "";
    const categoryQuery = searchParams.get('category') || "";
    const modelQuery = searchParams.get('model') || "";

    const [searchTerm, setSearchTerm] = useState(searchQuery);
    const hookResult = useCategories();
    // Safety check for hookResult
    const categories = hookResult?.categories.length ? hookResult.categories : [
        { id: '1', name: 'Seat Covers', enabled: true, imageUrl: '', order: 0, createdAt: 0, updatedAt: 0 },
        { id: '2', name: 'Steering Wheel Covers', enabled: true, imageUrl: '', order: 1, createdAt: 0, updatedAt: 0 },
        { id: '3', name: 'LED Lights', enabled: true, imageUrl: '', order: 2, createdAt: 0, updatedAt: 0 },
        { id: '4', name: 'Spoilers', enabled: true, imageUrl: '', order: 3, createdAt: 0, updatedAt: 0 },
        { id: '5', name: 'Floor Mats', enabled: true, imageUrl: '', order: 4, createdAt: 0, updatedAt: 0 },
        { id: '6', name: 'Cleaning Kits', enabled: true, imageUrl: '', order: 5, createdAt: 0, updatedAt: 0 },
    ] as import("@/types/home").Category[];
    console.log("Shop categories:", categories);

    const { fetchProducts } = useProductStore();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadAndFilterProducts = async () => {
            setLoading(true);
            await fetchProducts();

            const allProducts = Object.values(useProductStore.getState().products);
            let filtered = allProducts.length > 0 ? allProducts : MOCK_PRODUCTS;

            // Filter by search query
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                filtered = filtered.filter(p =>
                    p.name.toLowerCase().includes(query) ||
                    p.category.toLowerCase().includes(query) ||
                    p.description.toLowerCase().includes(query)
                );
            }

            // Filter by category
            if (categoryQuery) {
                filtered = filtered.filter(p =>
                    p.category.toLowerCase() === categoryQuery.toLowerCase()
                );
            }

            // Filter by model (if product has a model field)
            if (modelQuery) {
                filtered = filtered.filter(p =>
                    p.model?.toLowerCase() === modelQuery.toLowerCase()
                );
            }

            setProducts(filtered);
            setLoading(false);
        };

        loadAndFilterProducts();
    }, [searchQuery, categoryQuery, modelQuery, fetchProducts]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams(searchParams);
        if (searchTerm.trim()) {
            params.set('search', searchTerm);
        } else {
            params.delete('search');
        }
        // Keep category if it exists? Or clear it? Let's keep it for drill-down, or user can clear.
        // Usually searching searches *everything*, so maybe clear category?
        // Let's keep it simple: Search is global.
        params.delete('category');
        navigate(`/shop?${params.toString()}`);
    };

    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const category = e.target.value;
        const params = new URLSearchParams(searchParams);
        if (category) {
            params.set('category', category);
        } else {
            params.delete('category');
        }
        navigate(`/shop?${params.toString()}`);
    }

    return (
        <div className="pt-32 min-h-screen bg-[#0A0A0B] selection:bg-[#3B82F6] selection:text-white">
            <SEO
                title={searchQuery ? `Search Results for "${searchQuery}"` : modelQuery ? `${modelQuery.charAt(0).toUpperCase()}${modelQuery.slice(1)} Accessories` : categoryQuery ? `${categoryQuery} Accessories` : "Shop All Accessories"}
                description="Browse our complete collection of premium car accessories."
                url="/shop"
            />
            <div className="container mx-auto px-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 mb-20">
                    <div className="max-w-2xl">
                        <span className="text-[10px] font-black uppercase tracking-[0.5em] text-[#3B82F6] mb-6 block">Elite Inventory</span>
                        <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-[0.9] text-[#F5F7FA] mb-6">
                            {searchQuery
                                ? <><span className="text-[#52525B]">Search</span> "{searchQuery}"</>
                                : modelQuery
                                    ? <><span className="text-[#52525B]">{modelQuery.charAt(0).toUpperCase()}${modelQuery.slice(1)}</span> Archive</>
                                    : categoryQuery
                                        ? <><span className="text-[#52525B]">{categoryQuery}</span> Discipline</>
                                        : "The Collection"}
                        </h1>
                        <p className="text-[#9AA0A6] text-xs font-black uppercase tracking-[0.3em]">
                            {products.length} {products.length === 1 ? 'MASTERPIECE' : 'MASTERPIECES'} DISCOVERED
                        </p>
                    </div>

                    {/* Search & Filter Controls */}
                    <div className="flex flex-col sm:flex-row gap-6 w-full md:w-auto">
                        <div className="relative group">
                            <select
                                value={categoryQuery}
                                onChange={handleCategoryChange}
                                className="appearance-none w-full sm:w-72 h-16 pl-10 pr-16 bg-[#111214] border border-[#262A30] rounded-2xl text-[10px] font-black uppercase tracking-widest text-[#F5F7FA] focus:outline-none focus:border-[#3B82F6]/50 focus:ring-0 transition-all cursor-pointer shadow-sm"
                            >
                                <option value="">Global Inventory</option>
                                {categories.filter((c: import("@/types/home").Category) => c.enabled).map((cat: import("@/types/home").Category) => (
                                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                                ))}
                            </select>
                            <div className="absolute right-6 top-1/2 -translate-y-1/2 text-[#9AA0A6] pointer-events-none group-hover:text-[#F5F7FA] transition-colors">
                                <Search size={14} />
                            </div>
                        </div>

                        <form onSubmit={handleSearch} className="relative w-full sm:w-96 group">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Locate specific artifact..."
                                className="w-full h-16 pl-14 pr-10 bg-[#111214] border border-[#262A30] rounded-2xl text-[10px] font-black uppercase tracking-widest text-[#F5F7FA] placeholder:text-[#52525B] focus:outline-none focus:border-[#3B82F6]/50 focus:ring-0 transition-all shadow-sm"
                            />
                            <div className="absolute left-6 top-1/2 -translate-y-1/2 text-[#52525B] group-focus-within:text-[#F5F7FA] transition-colors">
                                <Search size={18} />
                            </div>
                        </form>
                    </div>
                </div>

                {/* Grid */}
                {loading ? (
                    <div className="flex justify-center py-32">
                        <div className="w-12 h-12 border-2 border-[#262A30] border-t-[#3B82F6] rounded-full animate-spin"></div>
                    </div>
                ) : products.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 pb-32">
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-40 bg-[#111214] rounded-[3rem] border border-[#262A30] mb-32">
                        <div className="max-w-md mx-auto space-y-8">
                            <div className="w-20 h-20 bg-[#16181D] shadow-sm rounded-full flex items-center justify-center mx-auto border border-[#262A30]">
                                <Search size={32} strokeWidth={1} className="text-[#52525B]" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black uppercase tracking-tight text-[#F5F7FA] mb-4">Zero Matches Found</h3>
                                <p className="text-[#9AA0A6] text-[10px] font-black uppercase tracking-[0.3em] leading-relaxed">
                                    Our archives currently do not contain records matching your specific request parameters.
                                </p>
                            </div>
                            <button
                                onClick={() => {
                                    setSearchTerm("");
                                    navigate("/shop");
                                }}
                                className="inline-block px-12 h-16 bg-[#3B82F6] text-white text-[10px] font-black uppercase tracking-[0.4em] rounded-full hover:bg-[#22D3EE] transition-all shadow-xl hover:shadow-[0_0_20px_rgba(59,130,246,0.4)]"
                            >
                                Reset Protocols
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
