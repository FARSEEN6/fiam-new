import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { brandService } from "@/lib/brandService";
import { productService } from "@/lib/productService";
import type { Brand } from "@/types/brand";
import type { Product } from "@/types/product";
import AdminLayout from "@/components/layout/AdminLayout";
import { uploadImage } from "@/lib/uploadImage";
import {
    Save,
    Trash2,
    Plus,
    Image as ImageIcon,
    ArrowLeft,
    Loader2,
    Box,
    Tag,
    Search,
    Edit3,
    Upload,
} from "lucide-react";
import toast from "react-hot-toast";
import { useRef } from "react";

export default function AdminBrandPage() {
    const { brandId } = useParams<{ brandId: string }>();
    const navigate = useNavigate();

    const [brand, setBrand] = useState<Brand | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Brand Form State
    const [name, setName] = useState("");
    const [logo, setLogo] = useState("");
    const [heroTitle, setHeroTitle] = useState("");
    const [heroTagline, setHeroTagline] = useState("");
    const [heroImages, setHeroImages] = useState<string[]>([]);
    const [cardImage, setCardImage] = useState("");

    // Upload state
    const [logoUploading, setLogoUploading] = useState(false);
    const [logoProgress, setLogoProgress] = useState(0);
    const logoInputRef = useRef<HTMLInputElement>(null);

    const [heroUploading, setHeroUploading] = useState(false);
    const [heroProgress, setHeroProgress] = useState(0);
    const heroInputRef = useRef<HTMLInputElement>(null);

    const [cardUploading, setCardUploading] = useState(false);
    const [cardProgress, setCardProgress] = useState(0);
    const cardInputRef = useRef<HTMLInputElement>(null);

    // Product List State
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        if (!brandId) return;

        const loadData = async () => {
            try {
                const b = await brandService.getBrandById(brandId);
                if (!b) {
                    toast.error("Brand registry entry not found");
                    navigate("/admin");
                    return;
                }
                setBrand(b);
                setName(b.name);
                setLogo(b.logo);
                setHeroTitle(b.hero.title);
                setHeroTagline(b.hero.tagline);
                setHeroImages(b.hero.images || []);
                setCardImage(b.cardImage || "");


                const allProducts = await productService.getProducts();
                setProducts(allProducts.filter((p: Product) => p.brandId === brandId));
            } catch (error) {
                console.error("Error loading brand workspace:", error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [brandId, navigate]);

    const handleSaveBrand = async () => {
        if (!brandId) return;
        setSaving(true);
        try {
            await brandService.updateBrand(brandId, {
                name,
                logo,
                hero: {
                    title: heroTitle,
                    tagline: heroTagline,
                    images: heroImages
                },
                cardImage,

            });
            toast.success("Brand parameters archived successfully");
        } catch {
            toast.error("Failed to commit brand changes");
        } finally {
            setSaving(false);
        }
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setLogoUploading(true);
        setLogoProgress(0);
        try {
            const result = await uploadImage({
                file,
                folder: "brands/logos",
                onProgress: (p) => setLogoProgress(p),
            });
            setLogo(result.url);
            toast.success("Logo uploaded!");
        } catch (error) {
            console.error("Logo upload error:", error);
            toast.error("Failed to upload logo");
        } finally {
            setLogoUploading(false);
            setLogoProgress(0);
            if (logoInputRef.current) logoInputRef.current.value = "";
        }
    };

    const handleHeroImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setHeroUploading(true);
        setHeroProgress(0);

        const totalFiles = files.length;
        let uploadedCount = 0;
        const newUrls: string[] = [];

        try {
            for (let i = 0; i < totalFiles; i++) {
                const file = files[i];
                const result = await uploadImage({
                    file,
                    folder: "brands/hero",
                    onProgress: (p) => {
                        const overallProgress = Math.round(
                            ((uploadedCount + p / 100) / totalFiles) * 100
                        );
                        setHeroProgress(overallProgress);
                    },
                });
                newUrls.push(result.url);
                uploadedCount++;
            }
            setHeroImages(prev => [...prev, ...newUrls]);
            toast.success("Hero images uploaded!");
        } catch (error) {
            console.error("Hero image upload error:", error);
            toast.error("Failed to upload hero images");
        } finally {
            setHeroUploading(false);
            setHeroProgress(0);
            if (heroInputRef.current) heroInputRef.current.value = "";
        }
    };

    const handleCardImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setCardUploading(true);
        setCardProgress(0);
        try {
            const result = await uploadImage({
                file,
                folder: "brands/cards",
                onProgress: (p) => setCardProgress(p),
            });
            setCardImage(result.url);
            toast.success("Card background uploaded!");
        } catch (error) {
            console.error("Card image upload error:", error);
            toast.error("Failed to upload card background");
        } finally {
            setCardUploading(false);
            setCardProgress(0);
            if (cardInputRef.current) cardInputRef.current.value = "";
        }
    };

    const handleDeleteBrand = async () => {
        if (!brandId || !brand) return;
        if (products.length > 0) {
            toast.error("Cannot decommission brand with active product inventory");
            return;
        }

        if (!window.confirm(`Confirm decommissioning of ${brand.name}? This action is permanent.`)) return;

        try {
            await brandService.deleteBrand(brandId);
            toast.success("Brand registry entry purged");
            navigate("/admin");
        } catch {
            toast.error("Decommissioning sequence failed");
        }
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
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

    if (!brand) return null;

    return (
        <AdminLayout>
            <div className="min-h-screen bg-white text-black pb-32">
                <header className="mb-16 border-b border-zinc-100 pb-12">
                    <div className="flex items-center gap-4 mb-6">
                        <button onClick={() => navigate("/admin")} className="p-2 hover:bg-zinc-50 rounded-full transition-colors">
                            <ArrowLeft size={20} />
                        </button>
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-400">
                            Brand Workspace / {brand.name}
                        </span>
                    </div>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
                        <div>
                            <h1 className="text-6xl font-black tracking-tighter uppercase leading-none mb-4">
                                {name || "Untitled Brand"}
                            </h1>
                            <div className="flex items-center gap-6">
                                <div className="h-12 w-12 bg-zinc-50 border border-zinc-100 p-2 rounded-xl">
                                    <img src={logo} alt="" className="w-full h-full object-contain filter brightness-0" />
                                </div>
                                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                                    SLUG: <span className="text-black">{brand.slug}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={handleDeleteBrand}
                                className="px-8 py-5 border border-zinc-200 text-[10px] font-black uppercase tracking-[0.3em] hover:bg-red-50 hover:border-red-500 hover:text-red-500 transition-all flex items-center gap-3"
                            >
                                <Trash2 size={16} /> Decommission
                            </button>
                            <button
                                onClick={handleSaveBrand}
                                disabled={saving}
                                className="px-10 py-5 bg-black text-white text-[10px] font-black uppercase tracking-[0.3em] hover:bg-zinc-800 transition-all flex items-center gap-3 shadow-xl disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                                Synchronize Protocol
                            </button>
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                    {/* Left Column: Brand & Hero Configuration */}
                    <div className="lg:col-span-1 space-y-16">
                        <section>
                            <h2 className="text-xs font-black uppercase tracking-[0.4em] text-zinc-400 mb-8 flex items-center gap-3">
                                <Tag size={16} /> Initial Parameters
                            </h2>
                            <div className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-2 block">Brand Designation</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full h-14 bg-zinc-50 border border-zinc-100 px-6 font-bold focus:border-black transition-colors outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-4 block">Corporate Identity (Logo)</label>
                                    <div className="relative h-32 border border-zinc-100 rounded-xl bg-zinc-50 flex items-center justify-center p-4 group overflow-hidden">
                                        {logo ? (
                                            <>
                                                <img src={logo} alt="" className="max-h-full max-w-full object-contain filter brightness-0" />
                                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => logoInputRef.current?.click()} className="p-2 bg-white text-black rounded-full hover:bg-black hover:text-white transition-all">
                                                        <Upload size={16} />
                                                    </button>
                                                </div>
                                            </>
                                        ) : (
                                            <button onClick={() => logoInputRef.current?.click()} className="flex flex-col items-center gap-2 text-zinc-400 hover:text-black transition-colors">
                                                <Plus size={24} />
                                                <span className="text-[9px] font-black uppercase tracking-widest">Upload Logo</span>
                                            </button>
                                        )}
                                        {logoUploading && (
                                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-zinc-200">
                                                <div className="h-full bg-black transition-all" style={{ width: `${logoProgress}%` }} />
                                            </div>
                                        )}
                                    </div>
                                    <input ref={logoInputRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                                </div>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-xs font-black uppercase tracking-[0.4em] text-zinc-400 mb-8 flex items-center gap-3">
                                <ImageIcon size={16} /> Cinematic Identity
                            </h2>
                            <div className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-2 block">Hero Narrative Title</label>
                                    <input
                                        type="text"
                                        value={heroTitle}
                                        onChange={(e) => setHeroTitle(e.target.value)}
                                        className="w-full h-14 bg-zinc-50 border border-zinc-100 px-6 font-bold focus:border-black transition-colors outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-2 block">Hero Tagline / Subtext</label>
                                    <textarea
                                        value={heroTagline}
                                        onChange={(e) => setHeroTagline(e.target.value)}
                                        className="w-full h-32 bg-zinc-50 border border-zinc-100 p-6 font-bold focus:border-black transition-colors outline-none resize-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-4 block">Visual Archive (Images)</label>
                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                        {heroImages.map((img, i) => (
                                            <div key={i} className="relative aspect-video group overflow-hidden border border-zinc-100 rounded-xl bg-zinc-50">
                                                <img src={img} alt="" className="w-full h-full object-cover" />
                                                <button
                                                    onClick={() => setHeroImages(heroImages.filter((_, idx) => idx !== i))}
                                                    className="absolute inset-0 bg-red-600/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <Trash2 size={20} />
                                                </button>
                                            </div>
                                        ))}

                                        {heroUploading && (
                                            <div className="aspect-video border border-zinc-100 rounded-xl bg-zinc-50 flex flex-col items-center justify-center p-4">
                                                <Loader2 className="animate-spin text-zinc-400 mb-2" size={20} />
                                                <div className="w-full h-1 bg-zinc-200 rounded-full overflow-hidden">
                                                    <div className="h-full bg-black transition-all" style={{ width: `${heroProgress}%` }} />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            onClick={() => heroInputRef.current?.click()}
                                            disabled={heroUploading}
                                            className="h-14 border border-zinc-200 border-dashed text-[10px] font-black uppercase tracking-[0.3em] hover:border-black transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                                        >
                                            <Upload size={16} /> Local Upload
                                        </button>
                                        <button
                                            onClick={() => {
                                                const url = window.prompt("Enter Hero Image URL");
                                                if (url) setHeroImages([...heroImages, url]);
                                            }}
                                            className="h-14 border border-zinc-200 border-dashed text-[10px] font-black uppercase tracking-[0.3em] hover:border-black transition-all flex items-center justify-center gap-3"
                                        >
                                            <Plus size={16} /> Append URL
                                        </button>
                                    </div>
                                    <input ref={heroInputRef} type="file" accept="image/*" multiple onChange={handleHeroImagesUpload} className="hidden" />
                                </div>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-xs font-black uppercase tracking-[0.4em] text-zinc-400 mb-8 flex items-center gap-3">
                                <ImageIcon size={16} /> Elite Card Identity
                            </h2>
                            <div className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-2 block">Card Background Image (Cover)</label>
                                    <div className="relative aspect-[3/4] border border-zinc-100 rounded-xl bg-zinc-50 overflow-hidden group">
                                        {cardImage ? (
                                            <>
                                                <img src={cardImage} alt="" className="w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => cardInputRef.current?.click()} className="p-3 bg-white text-black rounded-full hover:bg-black hover:text-white transition-all">
                                                        <Upload size={20} />
                                                    </button>
                                                    <button onClick={() => setCardImage("")} className="p-3 bg-white text-red-600 rounded-full hover:bg-red-600 hover:text-white transition-all">
                                                        <Trash2 size={20} />
                                                    </button>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                                                <button
                                                    onClick={() => cardInputRef.current?.click()}
                                                    className="flex flex-col items-center gap-2 text-zinc-400 hover:text-black transition-colors"
                                                >
                                                    <Upload size={24} />
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-center px-4">Local Upload</span>
                                                </button>
                                                <div className="h-[1px] w-12 bg-zinc-100" />
                                                <button
                                                    onClick={() => {
                                                        const url = window.prompt("Enter Card Background URL");
                                                        if (url) setCardImage(url);
                                                    }}
                                                    className="text-[9px] font-black uppercase tracking-widest text-zinc-400 hover:text-black transition-colors"
                                                >
                                                    Use URL
                                                </button>
                                            </div>
                                        )}
                                        {cardUploading && (
                                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-zinc-200">
                                                <div className="h-full bg-black transition-all" style={{ width: `${cardProgress}%` }} />
                                            </div>
                                        )}
                                    </div>
                                    <input ref={cardInputRef} type="file" accept="image/*" onChange={handleCardImageUpload} className="hidden" />
                                </div>

                            </div>
                        </section>
                    </div>

                    {/* Right Column: Inventory Management */}
                    <div className="lg:col-span-2 space-y-12 border-l border-zinc-100 pl-8 lg:pl-16">
                        <section>
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                                <div>
                                    <h2 className="text-3xl font-black tracking-tight uppercase mb-2">Inventory Ledger</h2>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Managing {products.length} exclusive listings for this brand</p>
                                </div>
                                <button
                                    onClick={() => navigate(`/admin/add-product?brandId=${brandId}`)}
                                    className="h-16 px-8 bg-black text-white text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3 hover:bg-zinc-800 transition-all rounded-full"
                                >
                                    <Plus size={18} /> Catalog New Entry
                                </button>
                            </div>

                            <div className="relative mb-8">
                                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-300" size={20} />
                                <input
                                    type="text"
                                    placeholder="SEARCH INVENTORY DESIGNATION..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full h-16 bg-zinc-50 border border-zinc-100 pl-16 pr-6 font-black tracking-widest text-xs focus:border-black transition-colors outline-none uppercase"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                {filteredProducts.map((product) => (
                                    <div key={product.id} className="group bg-white border border-zinc-100 hover:border-black p-6 flex items-center justify-between transition-all">
                                        <div className="flex items-center gap-6">
                                            <div className="h-16 w-16 bg-zinc-50 border border-zinc-100 overflow-hidden rounded-lg">
                                                <img src={product.images?.[0]} alt="" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-black uppercase tracking-wider mb-1 group-hover:text-black transition-colors">{product.name}</h3>
                                                <div className="flex items-center gap-4">
                                                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400">{product.category}</span>
                                                    <div className="h-1 w-1 bg-zinc-200 rounded-full" />
                                                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-black">IN: ₹{product.prices?.IN?.toLocaleString('en-IN') ?? 'N/A'}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Link
                                                to={`/admin/edit-product/${product.id}`}
                                                className="h-12 w-12 bg-zinc-50 text-zinc-400 hover:bg-black hover:text-white flex items-center justify-center transition-all rounded-full"
                                            >
                                                <Edit3 size={18} />
                                            </Link>
                                            <button
                                                onClick={async () => {
                                                    if (!window.confirm("Purge this listing?")) return;
                                                    await productService.deleteProduct(product.id);
                                                    setProducts(products.filter(p => p.id !== product.id));
                                                    toast.success("Listing purged");
                                                }}
                                                className="h-12 w-12 bg-zinc-50 text-zinc-400 hover:bg-red-600 hover:text-white flex items-center justify-center transition-all rounded-full"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                {filteredProducts.length === 0 && (
                                    <div className="py-24 text-center border border-dashed border-zinc-100 rounded-[2rem] bg-zinc-50/50">
                                        <Box className="mx-auto text-zinc-200 mb-6" size={48} strokeWidth={1} />
                                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Archive contains no matching entries</p>
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
