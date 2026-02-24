import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, Save, Loader2, X, Plus } from "lucide-react";
import AdminLayout from "@/components/layout/AdminLayout";
import { useCategories } from "@/hooks/useHomeContent";
import { useCarModels } from "@/hooks/useCarModels";
import type { ProductFormData } from "@/types/product";
import { getProductById, updateProduct } from "@/lib/productService";
import { brandService } from "@/lib/brandService";
import type { Brand } from "@/types/brand";
import PhotoGallery from "@/components/admin/PhotoGallery";

export default function EditProductPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { categories } = useCategories();
    const { models, loading: modelsLoading } = useCarModels();
    const [brands, setBrands] = useState<Brand[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isGalleryOpen, setIsGalleryOpen] = useState(false);
    const [galleryMode, setGalleryMode] = useState<"product" | "character">("product");

    const [formData, setFormData] = useState<ProductFormData>({
        name: "",
        brandId: "",
        description: "",
        price: 0,
        prices: { IN: 0, AE: 0, OM: 0 },
        availableCountries: { IN: true, AE: true, OM: true },
        discountPrice: 0,
        discountPrices: { IN: 0, AE: 0, OM: 0 },
        stock: 0,
        stockStatus: { IN: true, AE: true, OM: true },
        category: "",
        model: "",
        images: [],
        isNew: false,
        isFeatured: false,
    });

    useEffect(() => {
        const loadInitialData = async () => {
            if (!id) return;
            try {
                // Fetch Brands
                const availableBrands = await brandService.getBrands();
                setBrands(availableBrands);

                // Fetch Product
                const product = await getProductById(id);
                if (product) {
                    setFormData({
                        name: product.name,
                        brandId: product.brandId || "",
                        description: product.description,
                        price: product.price,
                        prices: product.prices || { IN: product.price, AE: 0, OM: 0 },
                        availableCountries: product.availableCountries || { IN: true, AE: true, OM: true },
                        discountPrice: product.discountPrice || 0,
                        discountPrices: product.discountPrices || { IN: product.discountPrice || 0, AE: 0, OM: 0 },
                        stock: product.stock,
                        stockStatus: product.stockStatus || { IN: product.stock > 0, AE: product.stock > 0, OM: product.stock > 0 },
                        category: product.category,
                        model: product.model || "",
                        images: product.images || [],
                        isNew: product.isNew || false,
                        isFeatured: product.isFeatured || false,
                        characterImage: product.characterImage || "",
                    });
                } else {
                    toast.error("Product not found");
                    navigate("/admin/products");
                }
            } catch (error) {
                console.error("Error fetching data:", error);
                toast.error("Failed to load environment");
            } finally {
                setLoading(false);
            }
        };

        loadInitialData();
    }, [id, navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Check if at least one price is set
        const hasPrice = formData.prices.IN > 0 || formData.prices.AE > 0 || formData.prices.OM > 0;

        if (!formData.name || !formData.description || !hasPrice) {
            toast.error("Please fill in all required fields and set at least one price");
            return;
        }

        if (formData.images.length === 0) {
            toast.error("Please select at least one image");
            return;
        }

        setSaving(true);

        try {
            if (id) {
                // Determine if item is in stock globally (if any country has stock)
                const isInStock = formData.stockStatus.IN || formData.stockStatus.AE || formData.stockStatus.OM;

                // Set base price to IN price for compatibility if 0
                const productData = {
                    ...formData,
                    stock: isInStock ? 100 : 0, // Set global stock based on country availability
                    price: formData.prices.IN || 0
                };
                await updateProduct(id, productData);
                toast.success("Product updated successfully!");
                navigate("/admin/products");
            }
        } catch (error) {
            console.error("Error updating product:", error);
            toast.error("Failed to update product");
        } finally {
            setSaving(false);
        }
    };

    const removeImage = (index: number) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <Loader2 className="animate-spin" size={32} />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => navigate("/admin/products")}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Edit Product</h1>
                        <p className="text-gray-500 text-sm">Update product details</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Basic Info */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-6">
                        <h2 className="text-lg font-bold uppercase tracking-wide border-b border-gray-100 pb-4">
                            Basic Information
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold uppercase tracking-wider mb-2">
                                    Automotive Brand (Jurisdiction) *
                                </label>
                                <select
                                    value={formData.brandId}
                                    onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0 transition-colors"
                                    required
                                >
                                    <option value="" disabled>Select Brand Jurisdiction</option>
                                    {brands.map((brand) => (
                                        <option key={brand.id} value={brand.id}>
                                            {brand.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold uppercase tracking-wider mb-2">
                                    Product Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0 transition-colors"
                                    required
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold uppercase tracking-wider mb-2">
                                    Description *
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0 transition-colors h-32"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold uppercase tracking-wider mb-2">
                                    Category *
                                </label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0 transition-colors"
                                    required
                                >
                                    <option value="" disabled>Select Category</option>
                                    {categories.filter(c => c.enabled).map((cat) => (
                                        <option key={cat.id} value={cat.name}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>



                            <div>
                                <label className="block text-sm font-bold uppercase tracking-wider mb-2">
                                    Car Model <span className="text-gray-400 font-normal normal-case">(Optional)</span>
                                </label>
                                <select
                                    value={formData.model || ""}
                                    onChange={(e) => setFormData({ ...formData, model: e.target.value || undefined })}
                                    className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0 transition-colors"
                                    disabled={modelsLoading}
                                >
                                    <option value="">All Models (Universal)</option>
                                    {models.map((model) => (
                                        <option key={model.id} value={model.id}>
                                            {model.name}
                                        </option>
                                    ))}
                                </select>
                                <p className="text-xs text-gray-500 mt-1">
                                    Select if this product is compatible with a specific car model
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Multi-Country Pricing */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-8">
                        <div>
                            <h2 className="text-lg font-bold uppercase tracking-wide border-b border-gray-100 pb-4">
                                Global Availability & Pricing
                            </h2>
                            <p className="text-xs text-gray-500 mt-2">Set prices and toggle visibility for each operational region.</p>
                        </div>

                        <div className="space-y-8">
                            {/* India */}
                            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl">🇮🇳</span>
                                        <h3 className="font-bold text-sm uppercase">India (INR)</h3>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <span className={`text-xs font-bold uppercase tracking-tight ${formData.stockStatus.IN ? 'text-green-600' : 'text-red-500'} `}>
                                                {formData.stockStatus.IN ? 'In Stock' : 'Out of Stock'}
                                            </span>
                                            <input
                                                type="checkbox"
                                                checked={formData.stockStatus.IN}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    stockStatus: { ...formData.stockStatus, IN: e.target.checked }
                                                })}
                                                className="w-4 h-4 accent-black"
                                                disabled={!formData.availableCountries.IN}
                                            />
                                        </label>
                                        <div className="w-px h-4 bg-gray-300"></div>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <span className="text-xs font-bold uppercase tracking-tight text-gray-500">Available</span>
                                            <input
                                                type="checkbox"
                                                checked={formData.availableCountries.IN}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    availableCountries: { ...formData.availableCountries, IN: e.target.checked }
                                                })}
                                                className="w-4 h-4"
                                            />
                                        </label>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input
                                        type="number"
                                        placeholder="Regular Price (₹)"
                                        value={formData.prices.IN || ""}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            prices: { ...formData.prices, IN: parseFloat(e.target.value) || 0 }
                                        })}
                                        className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0 transition-colors bg-white"
                                        disabled={!formData.availableCountries.IN}
                                    />
                                    <input
                                        type="number"
                                        placeholder="Discount Price (₹)"
                                        value={formData.discountPrices?.IN || ""}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            discountPrices: { ...formData.discountPrices || { IN: 0, AE: 0, OM: 0 }, IN: parseFloat(e.target.value) || 0 }
                                        })}
                                        className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0 transition-colors bg-white"
                                        disabled={!formData.availableCountries.IN}
                                    />
                                </div>
                            </div>

                            {/* UAE */}
                            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl">🇦🇪</span>
                                        <h3 className="font-bold text-sm uppercase">UAE (AED)</h3>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <span className={`text-xs font-bold uppercase tracking-tight ${formData.stockStatus.AE ? 'text-green-600' : 'text-red-500'} `}>
                                                {formData.stockStatus.AE ? 'In Stock' : 'Out of Stock'}
                                            </span>
                                            <input
                                                type="checkbox"
                                                checked={formData.stockStatus.AE}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    stockStatus: { ...formData.stockStatus, AE: e.target.checked }
                                                })}
                                                className="w-4 h-4 accent-black"
                                                disabled={!formData.availableCountries.AE}
                                            />
                                        </label>
                                        <div className="w-px h-4 bg-gray-300"></div>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <span className="text-xs font-bold uppercase tracking-tight text-gray-500">Available</span>
                                            <input
                                                type="checkbox"
                                                checked={formData.availableCountries.AE}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    availableCountries: { ...formData.availableCountries, AE: e.target.checked }
                                                })}
                                                className="w-4 h-4"
                                            />
                                        </label>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input
                                        type="number"
                                        placeholder="Regular Price (AED)"
                                        value={formData.prices.AE || ""}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            prices: { ...formData.prices, AE: parseFloat(e.target.value) || 0 }
                                        })}
                                        className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0 transition-colors bg-white"
                                        disabled={!formData.availableCountries.AE}
                                    />
                                    <input
                                        type="number"
                                        placeholder="Discount Price (AED)"
                                        value={formData.discountPrices?.AE || ""}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            discountPrices: { ...formData.discountPrices || { IN: 0, AE: 0, OM: 0 }, AE: parseFloat(e.target.value) || 0 }
                                        })}
                                        className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0 transition-colors bg-white"
                                        disabled={!formData.availableCountries.AE}
                                    />
                                </div>
                            </div>

                            {/* Oman */}
                            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl">🇴🇲</span>
                                        <h3 className="font-bold text-sm uppercase">Oman (OMR)</h3>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <span className={`text-xs font-bold uppercase tracking-tight ${formData.stockStatus.OM ? 'text-green-600' : 'text-red-500'} `}>
                                                {formData.stockStatus.OM ? 'In Stock' : 'Out of Stock'}
                                            </span>
                                            <input
                                                type="checkbox"
                                                checked={formData.stockStatus.OM}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    stockStatus: { ...formData.stockStatus, OM: e.target.checked }
                                                })}
                                                className="w-4 h-4 accent-black"
                                                disabled={!formData.availableCountries.OM}
                                            />
                                        </label>
                                        <div className="w-px h-4 bg-gray-300"></div>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <span className="text-xs font-bold uppercase tracking-tight text-gray-500">Available</span>
                                            <input
                                                type="checkbox"
                                                checked={formData.availableCountries.OM}
                                                onChange={(e) => setFormData({
                                                    ...formData,
                                                    availableCountries: { ...formData.availableCountries, OM: e.target.checked }
                                                })}
                                                className="w-4 h-4"
                                            />
                                        </label>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input
                                        type="number"
                                        placeholder="Regular Price (OMR)"
                                        value={formData.prices.OM || ""}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            prices: { ...formData.prices, OM: parseFloat(e.target.value) || 0 }
                                        })}
                                        className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0 transition-colors bg-white"
                                        disabled={!formData.availableCountries.OM}
                                    />
                                    <input
                                        type="number"
                                        placeholder="Discount Price (OMR)"
                                        value={formData.discountPrices?.OM || ""}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            discountPrices: { ...formData.discountPrices || { IN: 0, AE: 0, OM: 0 }, OM: parseFloat(e.target.value) || 0 }
                                        })}
                                        className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0 transition-colors bg-white"
                                        disabled={!formData.availableCountries.OM}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Images */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-6">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                            <h2 className="text-lg font-bold uppercase tracking-wide">
                                Product Images
                            </h2>
                            <button
                                type="button"
                                onClick={() => {
                                    setGalleryMode("product");
                                    setIsGalleryOpen(true);
                                }}
                                className="text-sm font-bold uppercase tracking-wider text-black hover:underline flex items-center gap-2"
                            >
                                <Plus size={16} />
                                Add More
                            </button>
                        </div>

                        {formData.images.length === 0 ? (
                            <div className="p-8 border-2 border-dashed border-gray-200 rounded-lg text-center">
                                <p className="text-gray-500 mb-4">No images selected</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {formData.images.map((url, index) => (
                                    <div key={index} className="relative aspect-square group rounded-lg overflow-hidden border border-gray-200">
                                        <img
                                            src={url}
                                            alt={`Product ${index + 1} `}
                                            className="w-full h-full object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X size={16} />
                                        </button>
                                        {index === 0 && (
                                            <span className="absolute bottom-2 left-2 bg-black text-white text-[10px] font-bold px-2 py-1 uppercase tracking-widest">
                                                Cover
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="pt-6 border-t border-gray-100">
                            <label className="block text-sm font-bold uppercase tracking-wider mb-4">
                                Card Character Image (Pop-out)
                            </label>
                            {formData.characterImage ? (
                                <div className="relative w-40 aspect-[3/4] group rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                                    <img src={formData.characterImage} alt="Pop-out character" className="w-full h-full object-contain" />
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, characterImage: "" })}
                                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setGalleryMode("character");
                                        setIsGalleryOpen(true);
                                    }}
                                    className="w-40 aspect-[3/4] border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center gap-2 hover:border-black transition-colors"
                                >
                                    <Plus size={24} className="text-gray-400" />
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Add Pop-out</span>
                                </button>
                            )}
                            <p className="text-[10px] text-gray-400 mt-2 uppercase tracking-widest font-bold">Recommended: PNG image with transparent background</p>
                        </div>
                    </div>

                    {/* Flags */}
                    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
                        <h2 className="text-lg font-bold uppercase tracking-wide border-b border-gray-100 pb-4">
                            Settings
                        </h2>

                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-bold text-sm uppercase">New Arrival</h3>
                                    <p className="text-xs text-gray-500">Mark this product as new</p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={formData.isNew}
                                    onChange={(e) => setFormData({ ...formData, isNew: e.target.checked })}
                                    className="w-5 h-5"
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-bold text-sm uppercase">Featured Product</h3>
                                    <p className="text-xs text-gray-500">Show on homepage featured section</p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={formData.isFeatured}
                                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                                    className="w-5 h-5"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="flex justify-end gap-4 pt-4 pb-20">
                        <button
                            type="button"
                            onClick={() => navigate("/admin/products")}
                            className="px-8 py-3 border border-gray-200 text-sm font-bold uppercase tracking-wider hover:border-black transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-8 py-3 bg-black text-white text-sm font-bold uppercase tracking-wider hover:bg-gray-800 transition-colors flex items-center gap-2 disabled:opacity-70"
                        >
                            {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                            Update Product
                        </button>
                    </div>
                </form>

                {/* Gallery Modal */}
                {isGalleryOpen && (
                    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
                        <div className="bg-white max-w-5xl w-full max-h-[90vh] overflow-y-auto p-8 rounded-xl">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-bold uppercase">Select Images</h3>
                                <button onClick={() => setIsGalleryOpen(false)} className="p-2 hover:bg-gray-100 rounded-full">
                                    <X size={24} />
                                </button>
                            </div>
                            <div className="overflow-y-auto max-h-[70vh]">
                                <PhotoGallery onSelect={(url) => {
                                    if (galleryMode === "product") {
                                        setFormData(prev => ({
                                            ...prev,
                                            images: [...prev.images, url]
                                        }));
                                    } else {
                                        setFormData(prev => ({
                                            ...prev,
                                            characterImage: url
                                        }));
                                    }
                                    setIsGalleryOpen(false);
                                    toast.success("Image selected");
                                }} />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
