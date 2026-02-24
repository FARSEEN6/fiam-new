
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";
import { Plus, Edit2, Trash2, X, ImageIcon, Layers } from "lucide-react";
import toast from "react-hot-toast";
import { useCategoryTabs } from "@/hooks/useHomeContent";
import PhotoGallery from "@/components/admin/PhotoGallery";
import {
    addCategoryTabItem,
    updateCategoryTabItem,
    deleteCategoryTabItem,
} from "@/lib/homeContentService";
import type { CategoryTabItem, CategoryTabItemFormData } from "@/types/home";
import AdminLayout from "@/components/layout/AdminLayout";

export default function CategoryTabsManagerPage() {
    const { user, profile, loading: authLoading } = useAuthStore();
    const navigate = useNavigate();
    const { items } = useCategoryTabs();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isGalleryOpen, setIsGalleryOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<CategoryTabItem | null>(null);
    const [formData, setFormData] = useState<CategoryTabItemFormData>({
        name: "",
        group: "Interior", // Default group
        image: "",
        link: "/shop",
    });
    const [uploading, setUploading] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>("");

    const GROUPS = ["Interior", "Exterior", "Performance", "Lighting"];

    useEffect(() => {
        if (!authLoading && (!user || profile?.role !== "admin")) {
            navigate("/");
        }
    }, [user, profile, authLoading, navigate]);

    useEffect(() => {
        if (editingItem) {
            setFormData({
                name: editingItem.name,
                group: editingItem.group,
                image: editingItem.image,
                link: editingItem.link || "/shop",
            });
            setImagePreview(editingItem.image);
        }
    }, [editingItem]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => setImagePreview(reader.result as string);
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !imagePreview) {
            toast.error("Please fill in all required fields");
            return;
        }

        setUploading(true);
        try {
            let imageUrl = formData.image;
            if (imageFile) {
                const { uploadImage } = await import("@/lib/uploadImage");
                const result = await uploadImage({ file: imageFile, folder: "category-tabs" });
                imageUrl = result.url;
            }

            const itemData = { ...formData, image: imageUrl };

            if (editingItem) {
                await updateCategoryTabItem(editingItem.id, itemData);
                toast.success("Item updated!");
            } else {
                await addCategoryTabItem(itemData);
                toast.success("Item added!");
            }
            resetForm();
        } catch (error) {
            console.error("Error saving item:", error);
            toast.error("Failed to save item");
        } finally {
            setUploading(false);
        }
    };

    const resetForm = () => {
        setFormData({ name: "", group: "Interior", image: "", link: "/shop" });
        setImageFile(null);
        setImagePreview("");
        setEditingItem(null);
        setIsFormOpen(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this item?")) return;
        try {
            await deleteCategoryTabItem(id);
            toast.success("Item deleted!");
        } catch (error) {
            console.error("Error deleting item:", error);
            toast.error("Failed to delete item");
        }
    };

    if (authLoading || !user || profile?.role !== "admin") {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="w-12 h-12 border-2 border-gray-100 border-t-black rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <AdminLayout>
            <div>
                <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-6">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-black uppercase mb-2">Category Tabs Manager</h2>
                        <p className="text-gray-500 text-sm">Manage items in 'Shop by Category' tabs</p>
                    </div>
                    <button
                        onClick={() => setIsFormOpen(true)}
                        className="px-6 py-3 bg-black text-white text-xs font-bold uppercase hover:bg-gray-800 transition-colors flex items-center gap-2"
                    >
                        <Plus size={16} /> Add Item
                    </button>
                </div>

                {isFormOpen && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white max-w-lg w-full p-8 shadow-2xl">
                            <h3 className="text-xl font-bold uppercase mb-6 border-b pb-4">{editingItem ? "Edit Item" : "Add New Item"}</h3>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold uppercase tracking-wider mb-2">Name *</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0"
                                        placeholder="e.g. Carbon Fiber Trim"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold uppercase tracking-wider mb-2">Tab Group *</label>
                                    <select
                                        value={formData.group}
                                        onChange={(e) => setFormData({ ...formData, group: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-200 focus:border-black focus:ring-0"
                                    >
                                        {GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold uppercase tracking-wider mb-2">Image *</label>
                                    {imagePreview && (
                                        <div className="relative aspect-video w-full border border-gray-100 rounded overflow-hidden mb-4">
                                            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                            <button type="button" onClick={() => { setImagePreview(""); setImageFile(null); }} className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full"><X size={16} /></button>
                                        </div>
                                    )}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="border-2 border-dashed border-gray-300 rounded p-4 text-center hover:bg-gray-50 relative">
                                            <input type="file" onChange={handleImageChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                                            <ImageIcon size={24} className="mx-auto mb-1 text-gray-400" />
                                            <span className="text-[10px] font-bold uppercase">Upload</span>
                                        </div>
                                        <button type="button" onClick={() => setIsGalleryOpen(true)} className="border-2 border-dashed border-gray-300 rounded p-4 text-center hover:bg-gray-50">
                                            <Layers size={24} className="mx-auto mb-1 text-gray-400" />
                                            <span className="text-[10px] font-bold uppercase">Gallery</span>
                                        </button>
                                    </div>
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button type="submit" disabled={uploading} className="flex-1 px-6 py-3 bg-black text-white text-xs font-bold uppercase hover:bg-gray-800 disabled:opacity-50">
                                        {uploading ? "Saving..." : "Save Item"}
                                    </button>
                                    <button type="button" onClick={resetForm} className="px-6 py-3 border border-gray-200 text-xs font-bold uppercase hover:border-black">Cancel</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {isGalleryOpen && (
                    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
                        <div className="bg-white max-w-4xl w-full p-8 rounded-xl max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-bold uppercase">Select Image</h3>
                                <button onClick={() => setIsGalleryOpen(false)}><X size={24} /></button>
                            </div>
                            <PhotoGallery onSelect={(url) => { setImagePreview(url); setFormData({ ...formData, image: url }); setIsGalleryOpen(false); }} />
                        </div>
                    </div>
                )}

                {GROUPS.map(group => {
                    const groupItems = items.filter(i => i.group === group);
                    return (
                        <div key={group} className="mb-12">
                            <h3 className="text-lg font-bold uppercase tracking-widest mb-6 border-l-4 border-black pl-4">{group}</h3>
                            {groupItems.length === 0 ? (
                                <p className="text-gray-400 text-xs uppercase tracking-widest italic">No items for this group</p>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {groupItems.map(item => (
                                        <div key={item.id} className="group border border-gray-100 p-3 bg-white hover:shadow-lg transition-all relative">
                                            <img src={item.image} alt={item.name} className="w-full aspect-[4/3] object-cover mb-3" />
                                            <h4 className="font-bold text-sm uppercase tracking-tight truncate">{item.name}</h4>
                                            <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => setEditingItem(item)} className="p-2 bg-white shadow-lg rounded-full hover:bg-gray-50"><Edit2 size={14} /></button>
                                                <button onClick={() => handleDelete(item.id)} className="p-2 bg-white shadow-lg rounded-full hover:bg-red-50 text-red-600"><Trash2 size={14} /></button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </AdminLayout>
    );
}

