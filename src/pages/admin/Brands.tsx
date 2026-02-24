import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { brandService } from "@/lib/brandService";
import type { Brand } from "@/types/brand";
import AdminLayout from "@/components/layout/AdminLayout";
import {
    Plus,
    Search,
    ArrowRight,
    Loader2,
    Settings,
    Box,
    ExternalLink,
    Car
} from "lucide-react";

export default function Brands() {
    const [brands, setBrands] = useState<Brand[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchBrands = async () => {
            try {
                const data = await brandService.getBrands();
                setBrands(data);
            } catch (error) {
                console.error("Error fetching brands:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBrands();
    }, []);

    const filteredBrands = brands.filter(b =>
        b.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <AdminLayout>
            <div className="min-h-screen bg-white text-black pb-32">
                <header className="mb-16 flex flex-col md:flex-row justify-between items-start md:items-end gap-8 border-b border-zinc-100 pb-12">
                    <div>
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-400 mb-2 block">
                            Registry Protocol
                        </span>
                        <h1 className="text-6xl font-black tracking-tighter uppercase leading-none">
                            Automotive <span className="text-zinc-300">Brands</span>
                        </h1>
                    </div>
                    <Link
                        to="/admin/add-brand"
                        className="h-16 px-10 bg-black text-white text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3 hover:bg-zinc-800 transition-all rounded-full shadow-2xl"
                    >
                        <Plus size={18} /> Initialize New Brand
                    </Link>
                </header>

                <div className="relative mb-12">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-300" size={20} />
                    <input
                        type="text"
                        placeholder="SEARCH BRAND REGISTRY..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full h-20 bg-zinc-50 border border-zinc-100 pl-16 pr-8 font-black tracking-widest text-xs focus:border-black outline-none transition-all uppercase"
                    />
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32">
                        <Loader2 className="animate-spin text-zinc-200 mb-4" size={48} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Accessing Archives</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredBrands.map((brand) => (
                            <div
                                key={brand.id}
                                className="group relative bg-white border border-zinc-100 p-8 hover:border-black transition-all duration-500 overflow-hidden"
                            >
                                <div className="flex justify-between items-start mb-8 relative z-10">
                                    <div className="h-16 w-16 bg-zinc-50 border border-zinc-100 p-3 rounded-2xl flex items-center justify-center">
                                        <img src={brand.logo} alt="" className="max-h-full object-contain filter brightness-0" />
                                    </div>
                                    <div className="flex gap-2">
                                        <a
                                            href={`/brand/${brand.slug}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-10 h-10 bg-zinc-50 text-zinc-400 hover:bg-black hover:text-white flex items-center justify-center transition-all rounded-full"
                                        >
                                            <ExternalLink size={16} />
                                        </a>
                                        <Link
                                            to={`/admin/brand/${brand.id}`}
                                            className="w-10 h-10 bg-zinc-50 text-zinc-400 hover:bg-black hover:text-white flex items-center justify-center transition-all rounded-full"
                                        >
                                            <Settings size={16} />
                                        </Link>
                                    </div>
                                </div>

                                <div className="relative z-10">
                                    <h3 className="text-2xl font-black uppercase tracking-tight mb-2 group-hover:text-black transition-colors">{brand.name}</h3>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-8">SLUG: <span className="text-black">{brand.slug}</span></p>

                                    <div className="flex items-center justify-between pt-8 border-t border-zinc-50">
                                        <div className="flex items-center gap-3">
                                            <Box size={14} className="text-zinc-300" />
                                            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Live Inventory</span>
                                        </div>
                                        <button
                                            onClick={() => navigate(`/admin/brand/${brand.id}`)}
                                            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 group-hover:text-black transition-colors"
                                        >
                                            Manage <ArrowRight size={14} />
                                        </button>
                                    </div>
                                </div>

                                {/* Background Decor */}
                                <div className="absolute top-0 right-0 w-32 h-32 bg-zinc-50 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-zinc-100 transition-colors" />
                                <Car className="absolute bottom-[-20px] right-[-20px] text-zinc-50 rotate-[-15deg] group-hover:text-zinc-100 transition-colors pointer-events-none" size={120} strokeWidth={0.5} />
                            </div>
                        ))}

                        {filteredBrands.length === 0 && (
                            <div className="col-span-full py-32 text-center border border-dashed border-zinc-100 rounded-[3rem] bg-zinc-50/50">
                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">No matching brand jurisdictions found</span>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
