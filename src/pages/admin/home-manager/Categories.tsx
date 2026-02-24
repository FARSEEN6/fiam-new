
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";
import { Plus, Edit2, Trash2, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { useCategories } from "@/hooks/useHomeContent";
import {
    addCategory,
    updateCategory,
    deleteCategory,
} from "@/lib/homeContentService";
import type { Category, CategoryFormData } from "@/types/home";
import AdminLayout from "@/components/layout/AdminLayout";

export default function CategoriesManagerPage() {
    const { user, profile, loading: authLoading } = useAuthStore();
    const navigate = useNavigate();
    const { categories, loading } = useCategories();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [formData, setFormData] = useState<CategoryFormData>({
        name: "",
        imageUrl: "",
        enabled: true,
        order: 0,
    });
    const [uploading, setUploading] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);

    useEffect(() => {
        if (!authLoading && (!user || profile?.role !== "admin")) {
            navigate("/");
        }
    }, [user, profile, authLoading, navigate]);

    useEffect(() => {
        if (editingCategory) {
            setFormData({
                name: editingCategory.name,
                imageUrl: editingCategory.imageUrl,
                enabled: editingCategory.enabled,
                order: editingCategory.order,
            });
        }
    }, [editingCategory]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name) {
            toast.error("Please enter a category name");
            return;
        }

        setUploading(true);
        try {
            let imageUrl = formData.imageUrl;
            if (imageFile) {
                const { uploadImage } = await import("@/lib/uploadImage");
                const result = await uploadImage({ file: imageFile, folder: "categories" });
                imageUrl = result.url;
            }

            const categoryData = { ...formData, imageUrl };

            if (editingCategory) {
                await updateCategory(editingCategory.id, categoryData);
                toast.success("Category updated!");
            } else {
                const nextOrder = categories.length > 0 ? Math.max(...categories.map(c => c.order)) + 1 : 0;
                await addCategory({ ...categoryData, order: nextOrder });
                toast.success("Category added!");
            }
            resetForm();
        } catch (error) {
            console.error("Error saving category:", error);
            toast.error("Failed to save category");
        } finally {
            setUploading(false);
        }
    };

    const resetForm = () => {
        setFormData({ name: "", imageUrl: "", enabled: true, order: 0 });
        setImageFile(null);
        setEditingCategory(null);
        setIsFormOpen(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this category?")) return;
        try {
            await deleteCategory(id);
            toast.success("Category deleted!");
        } catch (error) {
            console.error("Error deleting category:", error);
            toast.error("Failed to delete category");
        }
    };

    const toggleEnabled = async (category: Category) => {
        try {
            await updateCategory(category.id, { enabled: !category.enabled });
            toast.success(category.enabled ? "Category disabled" : "Category enabled");
        } catch (error) {
            console.error("Error toggling category:", error);
            toast.error("Failed to update category");
        }
    };

    if (authLoading || !user || profile?.role !== "admin") {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="w-12 h-12 border-2 border-gray-100 border-t-black rounded-full animate-spin"></div>
            </div>
        );
    }

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center py-20">
                    <div className="w-12 h-12 border-2 border-gray-100 border-t-black rounded-full animate-spin"></div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div>
                <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-6">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-black uppercase mb-2">
                            Categories Manager
                        </h2>
                        <p className="text-gray-500 text-sm">Manage product categories on the homepage</p>
                    </div>
                    <button
                        onClick={() => setIsFormOpen(true)}
                        className="px-6 py-3 bg-black text-white text-xs font-bold tracking-wider uppercase hover:bg-gray-800 transition-colors flex items-center gap-2"
                    >
                        <Plus size={16} /> Add Category
                    </button>
                </div>

                {isFormOpen && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white max-w-lg w-full p-8 shadow-2xl">
                            <h3 className="text-xl font-bold uppercase mb-6 border-b pb-4">
                                {editingCategory ? "Edit Category" : "Add New Category"}
                            </h3>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold uppercase tracking-wider mb-2">Name *</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0"
                                        placeholder="e.g. Interior"
                                        required
                                    />
                                </div>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        id="enabled"
                                        checked={formData.enabled}
                                        onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                                        className="w-5 h-5"
                                    />
                                    <label htmlFor="enabled" className="text-sm font-bold uppercase tracking-wider">Enable Category</label>
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button type="submit" disabled={uploading} className="flex-1 px-6 py-3 bg-black text-white text-xs font-bold uppercase hover:bg-gray-800 disabled:opacity-50">
                                        {uploading ? "Saving..." : "Save Category"}
                                    </button>
                                    <button type="button" onClick={resetForm} className="px-6 py-3 border border-gray-200 text-xs font-bold uppercase hover:border-black">Cancel</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {categories.length === 0 ? (
                    <div className="text-center py-20 border border-dashed border-gray-200 uppercase tracking-widest text-xs text-gray-400">
                        No categories found
                    </div>
                ) : (
                    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Category Name</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Status</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {categories.map((cat) => (
                                    <tr key={cat.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <h3 className="font-bold text-sm text-black uppercase tracking-tight">{cat.name}</h3>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${cat.enabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {cat.enabled ? 'Enabled' : 'Disabled'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button onClick={() => toggleEnabled(cat)} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600">
                                                    {cat.enabled ? <Eye size={16} /> : <EyeOff size={16} />}
                                                </button>
                                                <button onClick={() => { setEditingCategory(cat); setIsFormOpen(true); }} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDelete(cat.id)} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-red-600">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
