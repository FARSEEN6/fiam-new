
import { useState, useEffect } from "react";
import { ref, get, update, child } from "firebase/database";
import { rtdb } from "@/firebase/config";
import { useAuthStore } from "@/store/useAuthStore";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Users, UserPlus, Shield, Trash2, Loader2, AlertTriangle, Search, ArrowLeft } from "lucide-react";
import AdminLayout from "@/components/layout/AdminLayout";

interface User {
    uid: string;
    email: string;
    displayName: string;
    role: 'user' | 'admin' | 'superadmin';
}

export default function ManageAdmins() {
    const navigate = useNavigate();
    const { profile } = useAuthStore();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (profile && profile.role !== 'superadmin') {
            toast.error("Access denied. Super Admin only.");
            navigate("/admin");
        }
    }, [profile, navigate]);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const snapshot = await get(ref(rtdb, 'users'));
            if (snapshot.exists()) {
                const usersData = snapshot.val() as Record<string, User>;
                const usersList = Object.entries(usersData).map(([uid, data]) => ({
                    ...data,
                    uid,
                }));
                setUsers(usersList);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
            toast.error("Failed to load users");
        } finally {
            setLoading(false);
        }
    };

    const updateUserRole = async (uid: string, newRole: 'user' | 'admin') => {
        if (uid === profile?.uid) {
            toast.error("You cannot change your own role");
            return;
        }

        setUpdating(uid);
        try {
            await update(child(ref(rtdb), `users/${uid}`), { role: newRole });
            setUsers(prev => prev.map(u => u.uid === uid ? { ...u, role: newRole } : u));
            toast.success(`User role updated to ${newRole}`);
        } catch (error) {
            console.error("Error updating role:", error);
            toast.error("Failed to update role");
        } finally {
            setUpdating(null);
        }
    };

    const filteredUsers = users.filter(user =>
        user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.displayName?.toLowerCase().includes(searchQuery.toLowerCase())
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

    if (profile?.role !== 'superadmin') {
        return (
            <AdminLayout>
                <div className="flex flex-col items-center justify-center min-h-[60vh]">
                    <AlertTriangle className="text-red-500 mb-6" size={64} strokeWidth={1} />
                    <h2 className="text-4xl font-black text-black mb-4 uppercase tracking-tighter">Access Denied</h2>
                    <p className="text-gray-500 font-medium">This jurisdiction is reserved for Super Admins only.</p>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="min-h-screen bg-white text-black pb-24">
                <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-gray-100 pb-8">
                    <div>
                        <div className="flex items-center gap-4 mb-2">
                            <button onClick={() => navigate("/admin")} className="text-gray-400 hover:text-black transition-colors">
                                <ArrowLeft size={20} />
                            </button>
                            <span className="text-xs font-bold tracking-[0.2em] uppercase text-gray-400">
                                System Administration
                            </span>
                        </div>
                        <h1 className="text-5xl font-bold tracking-tighter text-black font-heading uppercase">Manage Registry</h1>
                    </div>
                </header>

                {/* Search - Premium Bar */}
                <div className="relative mb-12 group">
                    <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={24} strokeWidth={1.5} />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search personnel by credentials..."
                        className="w-full pl-16 pr-8 py-6 text-lg rounded-none border-b-2 border-gray-100 bg-white text-black focus:border-black outline-none transition-all placeholder:text-gray-300 font-medium"
                    />
                </div>

                {/* Users List - Industrial Design */}
                <div className="bg-white border border-gray-100">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Identity</th>
                                    <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Authorization</th>
                                    <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Status / Controls</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredUsers.map((user) => (
                                    <tr key={user.uid} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-8 py-6">
                                            <div>
                                                <p className="font-bold text-black text-lg tracking-tight uppercase">{user.displayName || 'Anonymous Entity'}</p>
                                                <p className="text-xs font-mono text-gray-400 lowercase">{user.email}</p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`inline-flex items-center gap-2 px-4 py-1.5 text-[10px] font-black uppercase tracking-widest ${user.role === 'superadmin'
                                                ? 'bg-black text-white'
                                                : user.role === 'admin'
                                                    ? 'bg-gray-800 text-white'
                                                    : 'bg-gray-100 text-gray-500'
                                                }`}>
                                                {user.role === 'superadmin' && <Shield size={12} />}
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            {user.role !== 'superadmin' ? (
                                                <div className="flex items-center justify-end gap-3">
                                                    {updating === user.uid ? (
                                                        <Loader2 className="animate-spin text-black" size={20} />
                                                    ) : (
                                                        <>
                                                            {user.role === 'user' ? (
                                                                <button
                                                                    onClick={() => updateUserRole(user.uid, 'admin')}
                                                                    className="px-6 py-2.5 bg-black text-white text-[10px] font-black uppercase tracking-widest hover:bg-gray-800 transition-all flex items-center gap-2"
                                                                >
                                                                    <UserPlus size={14} /> Grant Access
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    onClick={() => updateUserRole(user.uid, 'user')}
                                                                    className="px-6 py-2.5 border border-red-200 text-red-600 text-[10px] font-black uppercase tracking-widest hover:bg-red-50 transition-all flex items-center gap-2"
                                                                >
                                                                    <Trash2 size={14} /> Revoke Access
                                                                </button>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-[10px] font-black uppercase tracking-widest text-gray-300">Immutable Access</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredUsers.length === 0 && (
                        <div className="text-center py-24 bg-gray-50 border-t border-gray-100">
                            <Users className="mx-auto text-gray-200 mb-6" size={80} strokeWidth={1} />
                            <p className="text-gray-400 font-black uppercase tracking-widest text-xs">No personnel match your search</p>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
