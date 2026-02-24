import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Minus, Search, Loader2, ArrowLeft } from "lucide-react";
import AdminLayout from "@/components/layout/AdminLayout";
import { getProducts, updateProduct } from "@/lib/productService";
import type { Product } from "@/types/product";
import toast from "react-hot-toast";

export default function TopDealsManager() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const data = await getProducts();
            setProducts(data);
        } catch (error) {
            console.error("Error fetching products:", error);
            toast.error("Failed to load products");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleToggleTopDeal = async (product: Product) => {
        const newStatus = !product.isTopDeal;

        // Optimistic update
        const updatedProducts = products.map(p => {
            if (p.id === product.id) {
                return { ...p, isTopDeal: newStatus };
            }
            return p;
        });
        setProducts(updatedProducts);

        try {
            await updateProduct(product.id, { isTopDeal: newStatus });
            toast.success(newStatus ? "Added to Top Deals" : "Removed from Top Deals");
        } catch (error) {
            console.error("Error updating top deal status:", error);
            toast.error("Failed to update status");
            // Revert
            fetchProducts();
        }
    };

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <AdminLayout>
            <div className="flex items-center gap-4 mb-8">
                <Link to="/admin/home-manager" className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                    <ArrowLeft size={20} className="text-black" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-black uppercase mb-1">
                        Manage Top Deals
                    </h1>
                    <p className="text-gray-500 text-sm">
                        Select products to display in the Top Deals section
                    </p>
                </div>
            </div>

            {/* Search */}
            <div className="mb-8 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg focus:border-black focus:ring-0 transition-colors"
                />
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="animate-spin text-gray-400" size={32} />
                </div>
            ) : (
                <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Product</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Price</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-center">Top Deal Status</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredProducts.map((product) => (
                                    <tr key={product.id} className={`transition-colors ${product.isTopDeal ? 'bg-blue-50/50' : 'hover:bg-gray-50/50'}`}>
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
                                                    <p className="text-xs text-gray-500">{product.category}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-bold">
                                            ₹{product.price.toLocaleString("en-IN")}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {product.isTopDeal ? (
                                                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-[10px] font-bold uppercase tracking-wider rounded-full">
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="inline-block px-3 py-1 bg-gray-100 text-gray-500 text-[10px] font-bold uppercase tracking-wider rounded-full">
                                                    Inactive
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => handleToggleTopDeal(product)}
                                                className={`p-2 rounded-full transition-all duration-300 ${product.isTopDeal
                                                        ? "bg-red-100 text-red-600 hover:bg-red-200"
                                                        : "bg-black text-white hover:bg-gray-800 hover:scale-110"
                                                    }`}
                                                title={product.isTopDeal ? "Remove from Top Deals" : "Add to Top Deals"}
                                            >
                                                {product.isTopDeal ? <Minus size={16} /> : <Plus size={16} />}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
