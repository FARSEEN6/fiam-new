import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { brandService } from "@/lib/brandService";
import type { BrandFormData } from "../../types/brand";
import AdminLayout from "@/components/layout/AdminLayout";
import { uploadImage } from "@/lib/uploadImage";
import {
    Save,
    ArrowLeft,
    Loader2,
    Plus,
    Image as ImageIcon,
    Type,
    Link as LinkIcon,
    Upload,
    X,
    Trash2
} from "lucide-react";
import toast from "react-hot-toast";

export default function AddBrand() {
    const navigate = useNavigate();
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState<BrandFormData>({
        name: "",
        slug: "",
        logo: "",
        hero: {
            title: "",
            tagline: "",
            images: []
        }
    });

    // Logo upload state
    const [logoUploading, setLogoUploading] = useState(false);
    const [logoProgress, setLogoProgress] = useState(0);
    const logoInputRef = useRef<HTMLInputElement>(null);

    // Hero images upload state
    const [heroUploading, setHeroUploading] = useState(false);
    const [heroProgress, setHeroProgress] = useState(0);
    const heroInputRef = useRef<HTMLInputElement>(null);

    // Card images upload state
    const [cardUploading, setCardUploading] = useState(false);
    const [cardProgress, setCardProgress] = useState(0);
    const cardInputRef = useRef<HTMLInputElement>(null);



    const handleNameChange = (name: string) => {
        const slug = name.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");
        setFormData(prev => ({
            ...prev,
            name,
            slug
        }));
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select an image file");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be under 5MB");
            return;
        }

        setLogoUploading(true);
        setLogoProgress(0);
        try {
            const result = await uploadImage({
                file,
                folder: "brands/logos",
                onProgress: (p) => setLogoProgress(p),
            });
            setFormData(prev => ({ ...prev, logo: result.url }));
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
                if (!file.type.startsWith("image/")) {
                    toast.error(`"${file.name}" is not an image, skipped`);
                    continue;
                }
                if (file.size > 5 * 1024 * 1024) {
                    toast.error(`"${file.name}" exceeds 5MB, skipped`);
                    continue;
                }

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

            if (newUrls.length > 0) {
                setFormData(prev => ({
                    ...prev,
                    hero: { ...prev.hero, images: [...prev.hero.images, ...newUrls] }
                }));
                toast.success(`${newUrls.length} image${newUrls.length > 1 ? "s" : ""} uploaded!`);
            }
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
            setFormData(prev => ({ ...prev, cardImage: result.url }));
            toast.success("Card background uploaded!");
        } catch (error) {
            console.error("Card image upload error:", error);
            toast.error("Failed to upload card background");
        } finally {
            setCardUploading(false);
            setCardProgress(0);
        }
    };



    const removeHeroImage = (index: number) => {
        setFormData(prev => ({
            ...prev,
            hero: { ...prev.hero, images: prev.hero.images.filter((_, idx) => idx !== index) }
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.logo || !formData.hero.title) {
            toast.error("All mission-critical fields must be populated");
            return;
        }

        setSaving(true);
        try {
            const brandId = await brandService.addBrand(formData);
            toast.success("New brand registry entry created");
            navigate(`/admin/brand/${brandId}`);
        } catch (error) {
            console.error("Error creating brand entry:", error);
            toast.error("Registry initialization failed");
        } finally {
            setSaving(false);
        }
    };

    return (
        <AdminLayout>
            <div className="min-h-screen bg-white text-black pb-32">
                <header className="mb-16 border-b border-zinc-100 pb-12">
                    <div className="flex items-center gap-4 mb-6">
                        <button onClick={() => navigate("/admin")} className="p-2 hover:bg-zinc-50 rounded-full transition-colors text-zinc-400 hover:text-black">
                            <ArrowLeft size={20} />
                        </button>
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-400">
                            Brand Registry Initialization
                        </span>
                    </div>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
                        <div>
                            <h1 className="text-6xl font-black tracking-tighter uppercase leading-none mb-4">
                                Catalog New Brand
                            </h1>
                            <p className="text-zinc-500 font-medium tracking-tight">Establish a new automotive jurisdiction in the platform infrastructure.</p>
                        </div>
                    </div>
                </header>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                    {/* Left: Identity Setup */}
                    <div className="lg:col-span-1 space-y-12">
                        <section className="bg-zinc-50 p-10 border border-zinc-100">
                            <h2 className="text-xs font-black uppercase tracking-[0.4em] text-zinc-400 mb-10 flex items-center gap-3">
                                <Type size={16} /> Identity Protocol
                            </h2>

                            <div className="space-y-8">
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-3 block">Formal Brand Designation</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., MARUTI SUZUKI"
                                        value={formData.name}
                                        onChange={(e) => handleNameChange(e.target.value)}
                                        className="w-full h-16 bg-white border border-zinc-200 px-8 font-black tracking-widest text-xs focus:border-black outline-none transition-all uppercase"
                                    />
                                </div>

                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-3 block">System URL Identifier (Slug)</label>
                                    <div className="flex h-16 bg-zinc-100 border border-zinc-200 px-8 items-center gap-3">
                                        <LinkIcon size={14} className="text-zinc-400" />
                                        <span className="font-mono text-xs font-bold text-zinc-500">{formData.slug}</span>
                                    </div>
                                </div>

                                {/* Logo Upload */}
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-3 block">Corporate Identity (Logo)</label>

                                    {formData.logo ? (
                                        <div className="relative group">
                                            <div className="p-6 bg-white border border-zinc-200 rounded-xl flex items-center justify-center h-36">
                                                <img src={formData.logo} alt="Brand Logo" className="max-h-full max-w-full object-contain filter brightness-0" />
                                            </div>
                                            <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    type="button"
                                                    onClick={() => logoInputRef.current?.click()}
                                                    className="p-2 bg-black/80 text-white rounded-full hover:bg-black transition-colors"
                                                    title="Replace"
                                                >
                                                    <Upload size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setFormData(prev => ({ ...prev, logo: "" }))}
                                                    className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                                                    title="Remove"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => logoInputRef.current?.click()}
                                            disabled={logoUploading}
                                            className="w-full h-36 border-2 border-dashed border-zinc-300 rounded-xl flex flex-col items-center justify-center gap-3 hover:border-black hover:bg-zinc-50 transition-all group disabled:opacity-50"
                                        >
                                            {logoUploading ? (
                                                <>
                                                    <Loader2 size={24} className="animate-spin text-zinc-400" />
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                                                        Uploading {logoProgress}%
                                                    </span>
                                                    <div className="w-32 h-1 bg-zinc-200 rounded-full overflow-hidden">
                                                        <div className="h-full bg-black rounded-full transition-all" style={{ width: `${logoProgress}%` }} />
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors">
                                                        <Upload size={20} />
                                                    </div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 group-hover:text-black transition-colors">
                                                        Upload Logo
                                                    </span>
                                                </>
                                            )}
                                        </button>
                                    )}

                                    <input
                                        ref={logoInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleLogoUpload}
                                        className="hidden"
                                    />

                                    {/* Upload progress bar when logo exists and re-uploading */}
                                    {logoUploading && formData.logo && (
                                        <div className="mt-3">
                                            <div className="w-full h-1 bg-zinc-200 rounded-full overflow-hidden">
                                                <div className="h-full bg-black rounded-full transition-all" style={{ width: `${logoProgress}%` }} />
                                            </div>
                                            <p className="text-[10px] text-zinc-400 mt-1 text-right">{logoProgress}%</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Right: Narrative & Visuals */}
                    <div className="lg:col-span-2 space-y-12">
                        <section className="bg-zinc-50 p-10 border border-zinc-100">
                            <h2 className="text-xs font-black uppercase tracking-[0.4em] text-zinc-400 mb-10 flex items-center gap-3">
                                <ImageIcon size={16} /> Cinematic Presentation (Hero)
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-3 block">Narrative Headline</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., THE ELITE SELECTION"
                                        value={formData.hero.title}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            hero: { ...prev.hero, title: e.target.value }
                                        }))}
                                        className="w-full h-16 bg-white border border-zinc-200 px-8 font-black tracking-widest text-xs focus:border-black outline-none transition-all uppercase"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-3 block">Promotional Synopsis</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., CURATED EXCELLENCE FOR YOUR DRIVE."
                                        value={formData.hero.tagline}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            hero: { ...prev.hero, tagline: e.target.value }
                                        }))}
                                        className="w-full h-16 bg-white border border-zinc-200 px-8 font-bold text-xs focus:border-black outline-none transition-all uppercase"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-6 block">Visual Archive (Hero Images)</label>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                    {formData.hero.images.map((img, i) => (
                                        <div key={i} className="relative aspect-video border border-zinc-200 rounded-2xl overflow-hidden bg-white group">
                                            <img src={img} alt="" className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => removeHeroImage(i)}
                                                className="absolute top-2 right-2 w-8 h-8 bg-black/80 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}

                                    {/* Upload button */}
                                    <button
                                        type="button"
                                        onClick={() => heroInputRef.current?.click()}
                                        disabled={heroUploading}
                                        className="aspect-video border-2 border-dashed border-zinc-200 rounded-2xl flex flex-col items-center justify-center gap-4 hover:border-black transition-all bg-white group disabled:opacity-50"
                                    >
                                        {heroUploading ? (
                                            <>
                                                <Loader2 size={24} className="animate-spin text-zinc-400" />
                                                <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">
                                                    Uploading {heroProgress}%
                                                </span>
                                                <div className="w-24 h-1 bg-zinc-200 rounded-full overflow-hidden">
                                                    <div className="h-full bg-black rounded-full transition-all" style={{ width: `${heroProgress}%` }} />
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <div className="w-12 h-12 rounded-full bg-zinc-50 flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors">
                                                    <Plus size={20} />
                                                </div>
                                                <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400 group-hover:text-black transition-colors">
                                                    Upload Images
                                                </span>
                                            </>
                                        )}
                                    </button>
                                </div>

                                <input
                                    ref={heroInputRef}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleHeroImagesUpload}
                                    className="hidden"
                                />
                            </div>
                        </section>

                        <section className="bg-zinc-50 p-10 border border-zinc-100">
                            <h2 className="text-xs font-black uppercase tracking-[0.4em] text-zinc-400 mb-10 flex items-center gap-3">
                                <ImageIcon size={16} /> Elite Card Presentation
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-3 block">Card Background Image (Cover)</label>
                                    <div className="relative aspect-[3/4] border-2 border-dashed border-zinc-200 rounded-2xl overflow-hidden bg-white group">
                                        {formData.cardImage ? (
                                            <>
                                                <img src={formData.cardImage} alt="" className="w-full h-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => setFormData(prev => ({ ...prev, cardImage: "" }))}
                                                    className="absolute top-2 right-2 w-8 h-8 bg-black/80 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => cardInputRef.current?.click()}
                                                disabled={cardUploading}
                                                className="w-full h-full flex flex-col items-center justify-center gap-4 hover:bg-zinc-50 transition-all disabled:opacity-50"
                                            >
                                                {cardUploading ? (
                                                    <div className="flex flex-col items-center gap-3">
                                                        <Loader2 size={24} className="animate-spin text-zinc-400" />
                                                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                                                            Uploading {cardProgress}%
                                                        </span>
                                                        <div className="w-32 h-1 bg-zinc-200 rounded-full overflow-hidden">
                                                            <div className="h-full bg-black rounded-full transition-all" style={{ width: `${cardProgress}%` }} />
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col items-center gap-4">
                                                        <Plus size={24} className="text-zinc-300" />
                                                        <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Upload Background</span>
                                                    </div>
                                                )}
                                            </button>
                                        )}
                                        <input ref={cardInputRef} type="file" accept="image/*" onChange={handleCardImageUpload} className="hidden" />
                                    </div>
                                </div>

                            </div>
                        </section>

                        <div className="flex justify-end pt-8">
                            <button
                                type="submit"
                                disabled={saving || logoUploading || heroUploading}
                                className="h-20 px-16 bg-black text-white text-[11px] font-black uppercase tracking-[0.4em] hover:bg-zinc-800 transition-all rounded-full flex items-center gap-4 shadow-[0_20px_50px_rgba(0,0,0,0.2)] disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                Initialize Brand Protocol
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
