import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
    Users,
    Search,
    Filter,
    UserPlus,
    Trash2,
    Eye,
    UserCheck,
    Clock,
    ChevronRight,
    ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AdminStudents() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("all"); // all, pending, verified
    const navigate = useNavigate();

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${import.meta.env.VITE_API_URL}students`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudents(response.data);
        } catch (err) {
            setError("Failed to load student registry");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this student record?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${import.meta.env.VITE_API_URL}students/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudents(students.filter((student) => student._id !== id));
        } catch (err) {
            alert("Failed to delete record: " + (err.response?.data?.msg || err.message));
        }
    };

    const filteredStudents = students.filter(student => {
        const matchesSearch = (student.name || student.userId?.name || "").toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterStatus === "all" ||
            (filterStatus === "pending" && !student.isVerified) ||
            (filterStatus === "verified" && student.isVerified);
        return matchesSearch && matchesFilter;
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-105 flex flex-col items-center justify-center">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full"
                />
                <p className="mt-4 text-slate-500 font-black text-[10px] uppercase tracking-[0.3em]">Accessing Registry...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-105 text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 pb-20">
            <div className="max-w-7xl mx-auto px-6 py-12 mt-0">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] hover:text-indigo-600 transition-colors group mb-6"
                    >
                        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                        Dashboard
                    </button>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div>
                            <p className="text-indigo-600 font-black text-[10px] uppercase tracking-[0.4em] mb-2">Internal Administration</p>
                            <h1 className="text-5xl font-black text-slate-900 tracking-tighter uppercase">Student Registry</h1>
                        </div>

                        <div className="flex flex-wrap gap-4">
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search Subject ID or Name..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-2xl w-full md:w-80 text-sm font-black focus:outline-none focus:border-indigo-600 shadow-sm transition-all"
                                />
                            </div>

                            <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                {["all", "pending", "verified"].map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => setFilterStatus(status)}
                                        className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filterStatus === status
                                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100"
                                            : "text-slate-400 hover:text-slate-900"
                                            }`}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {error ? (
                    <div className="bg-rose-50 border border-rose-100 text-rose-600 p-8 rounded-[2rem] text-center shadow-sm">
                        <Trash2 className="mx-auto mb-4 opacity-50" size={32} />
                        <p className="font-black text-sm uppercase tracking-widest">{error}</p>
                    </div>
                ) : filteredStudents.length === 0 ? (
                    <div className="bg-white p-20 rounded-[3rem] border border-slate-100 text-center shadow-sm">
                        <Users className="mx-auto mb-6 text-slate-100" size={64} />
                        <p className="text-slate-500 font-black text-xs uppercase tracking-widest">No matching student records located</p>
                        {searchTerm && (
                            <button onClick={() => setSearchTerm("")} className="mt-4 text-indigo-600 font-black text-[10px] uppercase tracking-widest hover:underline">
                                Purge Filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/50 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 border-b border-slate-100">
                                        <th className="p-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Subject Profile</th>
                                        <th className="p-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Integrity Status</th>
                                        <th className="p-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Dossier Progress</th>
                                        <th className="p-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Eligibility</th>
                                        <th className="p-8 text-right text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Control</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {filteredStudents.map((student, index) => (
                                        <motion.tr
                                            key={student._id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="group hover:bg-slate-50/50 transition-colors"
                                        >
                                            <td className="p-8">
                                                <div className="flex items-center gap-5">
                                                    <div className="w-12 h-12 bg-white rounded-2xl border border-slate-100 flex items-center justify-center text-indigo-600 shadow-sm transition-transform group-hover:scale-110">
                                                        <Users size={20} />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-slate-900 uppercase tracking-tight mb-0.5">
                                                            {student.name || student.userId?.name || "Subject Anonymous"}
                                                        </p>
                                                        <p className="text-[10px] font-bold text-slate-500 tracking-[0.1em] uppercase">
                                                            REF::{student._id.slice(-6).toUpperCase()}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-8">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-2 h-2 rounded-full ${student.isVerified ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]"}`} />
                                                    <span className={`text-[10px] font-black uppercase tracking-widest ${student.isVerified ? "text-emerald-600" : "text-amber-600"}`}>
                                                        {student.isVerified ? "Authenticated" : "Pending Sync"}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-8 text-center sm:text-left">
                                                <div>
                                                    <div className="flex justify-between items-end mb-2 w-48">
                                                        <span className="text-[9px] font-black text-slate-500 uppercase">Proficiency</span>
                                                        <span className="text-[10px] font-black text-indigo-600">{student.progressStatus}</span>
                                                    </div>
                                                    <div className="w-48 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${student.progressStatus === 'Completed' ? 'bg-emerald-500' : 'bg-indigo-600'
                                                                }`}
                                                            style={{ width: student.progressStatus === 'Completed' ? '100%' : '45%' }}
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-8">
                                                <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${student.isEligibleForLicense
                                                    ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                                    : "bg-slate-50 text-slate-400 border-slate-100"
                                                    }`}>
                                                    {student.isEligibleForLicense ? <UserCheck size={12} /> : <Clock size={12} />}
                                                    {student.isEligibleForLicense ? "Qualified" : "Evaluation Pending"}
                                                </div>
                                            </td>
                                            <td className="p-8 text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <Link
                                                        to={`/admin/student/${student._id}`}
                                                        className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-sm"
                                                    >
                                                        <Eye size={14} />
                                                        View
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(student._id)}
                                                        className="p-2.5 bg-white border border-slate-200 text-slate-500 rounded-xl hover:border-rose-600 hover:text-rose-600 transition-all shadow-sm"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
