import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
    FileText,
    Search,
    CheckCircle2,
    XCircle,
    User,
    Calendar,
    Eye,
    ShieldCheck,
    AlertCircle,
    Download,
    ExternalLink,
    Filter,
    History,
    FileCheck,
    Users,
    BadgeCheck,
    X
} from "lucide-react";

export default function AdminDocuments() {
    const [activeTab, setActiveTab] = useState("pending");
    const [data, setData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Zoom Modal State
    const [zoomImage, setZoomImage] = useState(null);
    const [isZoomModalOpen, setIsZoomModalOpen] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            let endpoint = "";
            switch (activeTab) {
                case "pending": endpoint = "documents/pending/all"; break;
                case "students": endpoint = "students/verified/all"; break;
                default: endpoint = "documents/pending/all";
            }

            const response = await axios.get(`${import.meta.env.VITE_API_URL}${endpoint}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setData(response.data);
            setFilteredData(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    useEffect(() => {
        const filtered = data.filter(item => {
            const searchLower = searchTerm.toLowerCase();
            const name = activeTab === 'students' ? item.userId?.name : (item.student?.name || item.student?.userId?.name || "NO NAME RESOLVED");
            return name?.toLowerCase().includes(searchLower) ||
                item.documentNumber?.toLowerCase().includes(searchLower);
        });
        setFilteredData(filtered);
    }, [searchTerm, data, activeTab]);

    const handleVerifyDoc = async (docId) => {
        try {
            const token = localStorage.getItem("token");
            await axios.put(`${import.meta.env.VITE_API_URL}documents/${docId}/verify`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (err) {
            console.error(err);
            alert("Verification Protocol Failed.");
        }
    };

    return (
        <div className="min-h-screen bg-gray-105 pb-24 selection:bg-indigo-900 mt-0">

            <div className="max-w-7xl mx-auto px-6 py-12">

                {/* Header Section */}
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10 mb-16">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <div className="flex items-center gap-4 mb-3">
                            <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-400">
                                <ShieldCheck size={28} />
                            </div>
                            <span className="text-indigo-600 font-black text-xs tracking-widest uppercase">Security Protocol</span>
                        </div>
                        <h3 className="text-5xl font-black text-gray-900 tracking-tighter mb-2">
                            VERIFICATION <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">CENTER</span>
                        </h3>
                        <p className="text-gray-600 font-medium italic">Manage student credentials and verified identity profiles.</p>
                    </motion.div>

                    <div className="flex flex-col sm:flex-row items-stretch gap-6">
                        {/* 3-Tab Switcher */}
                        {/* <div className="bg-white p-2 rounded-[2.5rem] shadow-xl shadow-gray-100 flex gap-2 border border-gray-50 flex-wrap sm:flex-nowrap"> */}
                        {[
                            { id: "pending", label: "Queue", icon: <AlertCircle size={16} />, activeClass: "bg-orange-600 text-white shadow-lg shadow-orange-100", inactiveClass: "bg-slate-50 text-orange-600 hover:bg-orange-50/80" },
                            { id: "students", label: "Verified Students", icon: <BadgeCheck size={16} />, activeClass: "bg-green-600 text-white shadow-lg shadow-green-100", inactiveClass: "bg-slate-50 text-green-600 hover:bg-green-50/80" }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-3 px-6 py-4 rounded-[1.8rem] font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === tab.id
                                    ? tab.activeClass
                                    : tab.inactiveClass
                                    }`}
                            >
                                {tab.icon}
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="relative group w-full sm:w-80">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-600 transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Search Names..."
                            className="w-full pl-14 pr-6 py-3 bg-white border-2 border-slate-200 rounded-xl shadow-sm focus:border-indigo-500/30 outline-none transition-all font-bold text-slate-800 placeholder:text-slate-400"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 gap-6 max-w-4xl mx-auto">
                {loading ? (
                    <div className="py-40 flex flex-col items-center">
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full" />
                    </div>
                ) : filteredData.length === 0 ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white border-4 border-dashed border-slate-100 p-20 rounded-2xl text-center flex flex-col items-center">
                        <FileText size={48} className="text-slate-300 mb-6" />
                        <h3 className="text-xl font-black text-slate-400 uppercase tracking-tighter">EMPTY LIST : {activeTab.toUpperCase()}</h3>
                    </motion.div>
                ) : (
                    <AnimatePresence mode="popLayout">
                        {filteredData.map((item) => (
                            <motion.div
                                layout
                                key={item._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col xl:flex-row items-center gap-8 hover:border-indigo-400 hover:shadow-md transition-all group"
                            >
                                {/* Student Info */}
                                <div className="flex items-center gap-6 min-w-[280px]">
                                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${activeTab === 'students' ? 'bg-amber-50 text-amber-500' : 'bg-indigo-50 text-indigo-400'}`}>
                                        {activeTab === 'students' ? <BadgeCheck size={28} /> : <User size={24} />}
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-black text-slate-900 mb-1 uppercase tracking-tight">
                                            {activeTab === 'students' ? item.userId?.name : (item.student?.name || item.student?.userId?.name || `ID: ${item.student}`)}
                                        </h4>
                                        <p className="text-[12px] font-bold text-slate-500 font-mono tracking-tighter ">
                                            {activeTab === 'students' ? item.userId?.email : (item.student?.email || item.student?.userId?.email)}
                                        </p>
                                    </div>
                                </div>

                                { /* Content Info */}
                                <div className={`flex-1 grid grid-cols-1 gap-6 ${activeTab === 'students' ? 'md:grid-cols-[1fr_1.5fr]' : 'md:grid-cols-2'}`}>
                                    {activeTab !== 'students' ? (
                                        <>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Resource Type</span>
                                                <p className="text-base font-black text-slate-700">{item.documentType}</p>
                                                <p className="text-[10px] font-bold text-slate-500 font-mono">ID::{item.documentNumber || "N/A"}</p>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Auth Status</span>
                                                <p className="text-base font-black text-amber-500">Awaiting Protocol</p>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Identity Profile</span>
                                                <p className="text-base font-black text-emerald-600 italic">Fully Verified Secure ✅</p>
                                                <p className="text-[10px] font-bold text-slate-500 font-mono uppercase">PROTO-STU::{item._id.slice(-6).toUpperCase()}</p>
                                            </div>
                                            <div className="flex flex-col text-right">
                                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Verification Date</span><br />
                                                <p className="text-base font-black text-slate-800">
                                                    {new Date(item.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </p>
                                            </div>
                                        </>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-4 w-full xl:w-auto justify-end min-w-[220px]">
                                    {activeTab === 'pending' && (
                                        <>
                                            {(item.documentUrl || item.fileBase64) && (
                                                <button
                                                    onClick={() => {
                                                        setZoomImage(item.documentUrl || item.fileBase64);
                                                        setIsZoomModalOpen(true);
                                                    }}
                                                    className="p-3 bg-slate-50 text-slate-500 rounded-xl hover:text-indigo-600 transition-colors"
                                                >
                                                    <Eye size={18} />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleVerifyDoc(item._id)}
                                                className="flex-1 sm:flex-none bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-sm transition-all border border-indigo-100"
                                            >
                                                Authorize
                                            </button>
                                        </>
                                    )}
                                    {activeTab === 'students' && (
                                        <div className="bg-amber-50 text-amber-600 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest border border-amber-100 flex items-center gap-2">
                                            <Users size={16} /> Profile Sync
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </div>

            {/* High-Resolution Document Zoom Modal */}
            <AnimatePresence>
                {isZoomModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-10 bg-black/95 backdrop-blur-xl"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative max-w-5xl w-full h-full flex flex-col items-center justify-center"
                        >
                            <button
                                onClick={() => setIsZoomModalOpen(false)}
                                className="absolute top-0 right-0 m-4 p-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl transition-all z-10"
                            >
                                <X size={24} />
                            </button>

                            <div className="w-full h-full p-4 flex items-center justify-center">
                                <img
                                    src={zoomImage}
                                    alt="Zoomed Document"
                                    className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl border border-white/10"
                                />
                            </div>

                            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 bg-white/10 backdrop-blur-md rounded-full border border-white/10">
                                <p className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-3">
                                    <ShieldCheck size={14} className="text-indigo-400" />
                                    Secure Protocol View • Original Resolution
                                </p>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>

    );
}
