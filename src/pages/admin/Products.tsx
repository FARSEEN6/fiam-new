import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Edit2, Trash2, Search, Loader2, ArrowLeft, Folder } from "lucide-react";
import AdminLayout from "@/components/layout/AdminLayout";
import { getProducts, deleteProduct, updateProduct } from "@/lib/productService";
import { brandService } from "@/lib/brandService";
import type { Product } from "@/types/product";
import type { Brand } from "@/types/brand";
import { COUNTRIES } from "@/context/CountryContext";
import type { CountryCode } from "@/context/CountryContext";
import toast from "react-hot-toast";

export default function ProductsPage() {
    const navigate = useNavigate();
    const [view, setView] = useState<'brands' | 'products'>('brands');
    const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
    const [brands, setBrands] = useState<Brand[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    const fetchBrands = async () => {
        setLoading(true);
        try {
            const data = await brandService.getBrands();
            setBrands(data);
        } catch (error) {
            console.error("Error fetching brands:", error);
            toast.error("Failed to load brands");
        } finally {
            setLoading(false);
        }
    };

    const fetchProductsRequest = async (brandId?: string) => {
        setLoading(true);
        try {
            const data = await getProducts();
            if (brandId) {
                // Filter products by brandId
                const filtered = data.filter(p => p.brandId === brandId);
                setProducts(filtered);
            } else {
                setProducts(data);
            }
        } catch (error) {
            console.error("Error fetching products:", error);
            toast.error("Failed to load products");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBrands();
    }, []);

    const handleBrandClick = (brand: Brand) => {
        setSelectedBrand(brand);
        setView('products');
        fetchProductsRequest(brand.id);
    };

    const handleBackToBrands = () => {
        setSelectedBrand(null);
        setView('brands');
        setProducts([]);
        setSearchQuery("");
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;

        try {
            await deleteProduct(id);
            toast.success("Product deleted successfully");
            setProducts(products.filter(p => p.id !== id));
        } catch (error) {
            console.error("Error deleting product:", error);
            toast.error("Failed to delete product");
        }
    };

    const handleStockToggle = async (product: Product, code: CountryCode) => {
        const globalStock = product.stock > 0;
        // If stockStatus exists, use it. Otherwise fallback to global stock
        const currentStatus = product.stockStatus?.[code] ?? globalStock;
        const newStatus = !currentStatus;

        // Current full stock status object with defaults covering legacy products
        const currentStockStatus = {
            IN: product.stockStatus?.IN ?? globalStock,
            AE: product.stockStatus?.AE ?? globalStock,
            OM: product.stockStatus?.OM ?? globalStock,
        };

        const newStockStatus = {
            ...currentStockStatus,
            [code]: newStatus
        };

        // Optimistic update
        const updatedProducts = products.map(p => {
            if (p.id === product.id) {
                return {
                    ...p,
                    stockStatus: newStockStatus
                };
            }
            return p;
        });
        setProducts(updatedProducts);

        try {
            await updateProduct(product.id, {
                stockStatus: newStockStatus
            });
            toast.success(`Stock updated for ${COUNTRIES[code].name}`);
        } catch (error) {
            console.error("Error updating stock:", error);
            toast.error("Failed to update stock");
            // Revert state if needed, or simply fetch products again
            fetchProductsRequest(selectedBrand?.id);
        }
    };

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredBrands = brands.filter(brand =>
        brand.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <AdminLayout>
            {view === 'brands' ? (
                /* Brand List View */
                <>
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-black uppercase mb-2">
                                Select Brand
                            </h1>
                            <p className="text-gray-500 text-sm">
                                Choose a brand to manage its products ({brands.length})
                            </p>
                        </div>
                        <Link
                            to="/admin/add-product"
                            className="px-6 py-3 bg-black text-white text-xs font-bold tracking-wider uppercase hover:bg-gray-800 transition-colors flex items-center gap-2"
                        >
                            <Plus size={16} />
                            Add Product
                        </Link>
                    </div>

                    {/* Brand Search */}
                    <div className="mb-8 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search brands..."
                            className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg focus:border-black focus:ring-0 transition-colors"
                        />
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="animate-spin text-gray-400" size={32} />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredBrands.map((brand) => (
                                <div
                                    key={brand.id}
                                    onClick={() => handleBrandClick(brand)}
                                    className="group bg-white border border-gray-100 rounded-xl p-6 cursor-pointer hover:shadow-lg hover:border-black/5 transition-all duration-300 flex flex-col items-center text-center gap-4"
                                >
                                    <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center p-4 border border-gray-100 group-hover:scale-110 transition-transform">
                                        {brand.logo ? (
                                            <img src={brand.logo} alt={brand.name} className="w-full h-full object-contain" />
                                        ) : (
                                            <Folder className="text-gray-300" size={32} />
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-black uppercase tracking-tight">{brand.name}</h3>
                                        <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">Manage Products</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            ) : (
                /* Product List View */
                <>
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={handleBackToBrands}
                                className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-black transition-colors"
                            >
                                <ArrowLeft size={20} />
                            </button>
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-black uppercase mb-2">
                                    {selectedBrand?.name} Products
                                </h1>
                                <p className="text-gray-500 text-sm">
                                    Managing inventory for {selectedBrand?.name} ({products.length})
                                </p>
                            </div>
                        </div>
                        <Link
                            to={`/admin/add-product?brandId=${selectedBrand?.id}`}
                            className="px-6 py-3 bg-black text-white text-xs font-bold tracking-wider uppercase hover:bg-gray-800 transition-colors flex items-center gap-2"
                        >
                            <Plus size={16} />
                            Add Product
                        </Link>
                    </div>

                    {/* Product Search */}
                    <div className="mb-6 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={`Search in ${selectedBrand?.name}...`}
                            className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg focus:border-black focus:ring-0 transition-colors"
                        />
                    </div>

                    {/* Product Table */}
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="animate-spin text-gray-400" size={32} />
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="text-center py-20 border border-dashed border-gray-200 rounded-lg">
                            <p className="text-gray-400 mb-4">No products found for {selectedBrand?.name}</p>
                            <Link
                                to={`/admin/add-product?brandId=${selectedBrand?.id}`}
                                className="text-sm font-bold uppercase tracking-wider text-black underline"
                            >
                                Add your first product
                            </Link>
                        </div>
                    ) : (
                        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-50 border-b border-gray-100">
                                        <tr>
                                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Product</th>
                                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Category</th>
                                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Price</th>
                                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Stock Availability</th>
                                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {filteredProducts.map((product) => (
                                            <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 rounded bg-gray-100 overflow-hidden flex-shrink-0">
                                                            {product.images?.[0] && (
                                                                <img
                                                                    src={product.images[0]}
                                                                    alt={product.name}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            )}
                                                        </div>
                                                        <div>
                                                            <h3 className="font-bold text-sm text-black">{product.name}</h3>
                                                            {product.isNew && (
                                                                <span className="inline-block mt-1 px-2 py-0.5 bg-black text-white text-[10px] font-bold uppercase tracking-widest rounded-full">
                                                                    New
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600">
                                                    {product.category}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-bold">
                                                    ₹{product.price.toLocaleString("en-IN")}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        {(Object.keys(COUNTRIES) as CountryCode[]).map((code) => {
                                                            const isAvailable = product.stockStatus?.[code] ?? (product.stock > 0);
                                                            return (
                                                                <button
                                                                    key={code}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleStockToggle(product, code);
                                                                    }}
                                                                    className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border transition-all ${isAvailable
                                                                        ? "bg-green-100 text-green-800 border-green-200 hover:bg-green-200"
                                                                        : "bg-gray-100 text-gray-400 border-gray-200 hover:bg-gray-200"
                                                                        }`}
                                                                    title={`Toggle stock for ${COUNTRIES[code].name}`}
                                                                >
                                                                    {code}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => navigate(`/admin/edit-product/${product.id}`)}
                                                            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600 hover:text-black"
                                                        >
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(product.id)}
                                                            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-black hover:text-gray-600"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </>
            )}
        </AdminLayout>
    );
}
