import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../../components/Navbar";
import {
    Award,
    Search,
    Calendar,
    User,
    CheckCircle2,
    XCircle,
    Clock,
    Activity,
    Trophy,
    Flag,
    SearchCode,
    ChevronRight,
    MapPin,
    Edit,
    AlertTriangle
} from "lucide-react";

export default function Drivingtest() {
    const [drivingtests, setDrivingtests] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    // Stats
    const [stats, setStats] = useState({
        total: 0,
        upcoming: 0,
        passed: 0,
        failed: 0
    });

    // Modal State
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [selectedTest, setSelectedTest] = useState(null);
    const [selectedSubTest, setSelectedSubTest] = useState(null);
    const [form, setForm] = useState({
        result: "PASS",
        remarks: ""
    });

    const fetchDrivingtests = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${import.meta.env.VITE_API_URL}get-my-driving-tests`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setDrivingtests(response.data);
            setFilteredData(response.data);
            calculateStats(response.data);
        } catch (err) {
            const msg = err.response?.data?.message || err.response?.data?.msg || "Failed to load driving tests";
            setError(msg);
            console.error("Driving Test Fetch Error:", err);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (data) => {
        const now = new Date();
        setStats({
            total: data.length,
            upcoming: data.filter(t => new Date(t.testDate) > now && t.status === "ACTIVE").length,
            passed: data.reduce((acc, curr) => acc + curr.tests.filter(t => t.result === "PASS").length, 0),
            failed: data.reduce((acc, curr) => acc + curr.tests.filter(t => t.result === "FAIL").length, 0)
        });
    };

    useEffect(() => {
        fetchDrivingtests();
    }, []);

    useEffect(() => {
        const filtered = drivingtests.filter(t =>
            t.student?.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.status?.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredData(filtered);
    }, [searchTerm, drivingtests]);

    const handleUpdateResult = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            if (!selectedTest?.student?._id) {
                alert("Error: Student record missing.");
                return;
            }

            await axios.put(`${import.meta.env.VITE_API_URL}driving-test/${selectedTest.student._id}/${selectedSubTest.vehicleType}`, form, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsUpdateModalOpen(false);
            fetchDrivingtests();
        } catch (err) {
            console.error(err);
            alert(`Error: ${err.response?.data?.message || err.message}`);
        }
    };

    const openUpdateModal = (test, subTest) => {
        setSelectedTest(test);
        setSelectedSubTest(subTest);
        setForm({
            result: subTest.result === "PENDING" ? "PASS" : subTest.result,
            remarks: subTest.remarks || ""
        });
        setIsUpdateModalOpen(true);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-105 flex flex-col justify-center items-center">
                <motion.div
                    animate={{ scale: [1, 1.2, 1], rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full shadow-lg"
                />
                <p className="mt-6 text-indigo-700 font-extrabold tracking-widest uppercase text-xs">Syncing Test Records...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen pb-24 selection:bg-indigo-500/20 bg-gray-105">
            <Navbar /><br /><br />

            <div className="max-w-5xl mx-auto px-6 py-12">

                {/* Header Control Center */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-8 -ml-[85px]">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                                <Award size={20} />
                            </div>
                            <h2 className="text-gray-600 font-bold text-[10px] tracking-[0.3em] uppercase">Driving Evaluation HUB</h2>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 tracking-tighter mb-2 uppercase">
                            Student <span className="text-indigo-600">Tests</span>
                        </h1>
                        <p className="text-gray-600 text-sm font-medium max-w-sm">Track performance, verify results, and manage final certification sessions for your students.</p>
                    </motion.div>

                    <div className="relative group w-full lg:w-[300px]">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-600 transition-colors" size={16} />
                        <input
                            type="text"
                            placeholder="Search student..."
                            className="w-full pl-12 pr-4 py-2.5 bg-white border-2 border-gray-100 rounded-xl shadow-sm focus:border-indigo-500 outline-none transition-all font-bold text-xs text-gray-900 placeholder:text-gray-500 uppercase tracking-widest"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <br />


                {/* Test Records Display */}
                <div className="space-y-4">
                    <AnimatePresence mode="popLayout">
                        {filteredData.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="bg-white border-2 border-dashed border-gray-200 p-16 rounded-3xl text-center flex flex-col items-center"
                            >
                                <SearchCode size={64} className="text-gray-300 mb-4" />
                                <h3 className="text-2xl font-bold text-gray-500 uppercase tracking-tighter">No Records Found</h3>
                                <p className="text-gray-400 font-bold mt-2">Adjust your filters or check back later.</p>
                            </motion.div>
                        ) : (
                            filteredData.map((test, idx) => (
                                <motion.div
                                    layout
                                    key={test._id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-white rounded-2xl p-4 shadow-md border border-gray-100 flex flex-col xl:flex-row items-start xl:items-center gap-6 group hover:border-indigo-400 transition-colors relative overflow-hidden"
                                >
                                    {/* Student Info */}
                                    <div className="flex items-center gap-4 min-w-[200px]">
                                        <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 relative">
                                            <User size={24} className="text-white" />
                                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-md border-2 border-indigo-50">
                                                <span className="text-[8px] font-black text-indigo-600">ID</span>
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-black mb-1 uppercase tracking-tight">{test.student?.userId?.name || "N/A"}</h4>
                                            <div className="flex items-center gap-2">
                                                <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${test.status === 'ACTIVE' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                                                    }`}>
                                                    {test.status}
                                                </span>
                                                <span className="text-[10px] font-bold text-gray-500 font-mono tracking-tighter">REF::{test._id.slice(-6).toUpperCase()}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Sync Timeline */}
                                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Schedule</span>
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2 text-gray-900 font-bold text-xs">
                                                    <div className="w-5 h-5 bg-indigo-50 rounded-md flex items-center justify-center">
                                                        <Calendar size={12} className="text-indigo-600" />
                                                    </div>
                                                    <span className="text-[9px] text-gray-400 uppercase">Main:</span>
                                                    {test.testDate ? new Date(test.testDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : "NOT SCHEDULED"}
                                                </div>
                                                {test.learnersTestDate && (
                                                    <div className="flex items-center gap-2 text-gray-900 font-bold text-xs border-t border-gray-50 pt-1">
                                                        <div className="w-5 h-5 bg-amber-50 rounded-md flex items-center justify-center">
                                                            <Calendar size={12} className="text-amber-600" />
                                                        </div>
                                                        <span className="text-[9px] text-gray-400 uppercase">Learners:</span>
                                                        {new Date(test.learnersTestDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                        <div className={`ml-auto px-1.5 py-0.5 rounded text-[8px] font-black tracking-widest ${test.learnersTestResult === 'PASS' ? 'bg-emerald-50 text-emerald-600' :
                                                            test.learnersTestResult === 'FAIL' ? 'bg-rose-50 text-rose-600' :
                                                                'bg-amber-50 text-amber-600'
                                                            }`}>
                                                            {test.learnersTestResult}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="lg:col-span-2">
                                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1 block">Progress</span>
                                            <div className="flex gap-2 flex-wrap">
                                                {test.tests.map((sub, i) => (
                                                    <div
                                                        key={i}
                                                        className={`flex items-center gap-2 px-3 py-1 rounded-lg border ${sub.result === 'PASS' ? 'bg-emerald-50 border-emerald-100' :
                                                            sub.result === 'FAIL' ? 'bg-rose-50 border-rose-100' :
                                                                sub.result === 'RE-TEST' ? 'bg-amber-50 border-amber-100' :
                                                                    sub.result === 'PENDING' ? 'bg-blue-50 border-blue-100' :
                                                                        'bg-gray-50 border-gray-100'
                                                            }`}
                                                    >
                                                        <div className="flex flex-col">
                                                            <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">{sub.vehicleType}</span>
                                                            <div className="flex items-center gap-1.5">
                                                                <span className={`text-[10px] font-bold ${sub.result === 'PASS' ? 'text-emerald-700' :
                                                                    sub.result === 'FAIL' ? 'text-rose-700' :
                                                                        sub.result === 'RE-TEST' ? 'text-amber-700' :
                                                                            sub.result === 'PENDING' ? 'text-blue-700' :
                                                                                'text-gray-700'
                                                                    }`}>{sub.result}</span>
                                                            </div>
                                                        </div>
                                                        {test.status === "ACTIVE" && (
                                                            <button
                                                                onClick={() => openUpdateModal(test, sub)}
                                                                className="hover:bg-white/50 p-1 rounded-md transition-colors text-gray-500 hover:text-indigo-600"
                                                            >
                                                                <Edit size={14} />
                                                            </button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Command Utility */}
                                    <div className="flex items-center gap-4 min-w-[50px] justify-end">
                                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-inner cursor-pointer">
                                            <ChevronRight size={16} />
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </div>
            </div>
            {/* update modal */}
            <AnimatePresence>
                {isUpdateModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-6 z-50"
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 20 }}
                            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
                        >
                            <div className="p-6 border-b border-gray-50 bg-indigo-50/10">
                                <div className="flex justify-between items-center mb-4">
                                    <div className="flex items-center gap-2 text-indigo-600 font-bold text-[10px] tracking-widest uppercase">
                                        <AlertTriangle size={14} />
                                        Evaluation
                                    </div>
                                    <button onClick={() => setIsUpdateModalOpen(false)} className="text-gray-500 hover:text-indigo-600 transition-colors">
                                        <XCircle size={20} />
                                    </button>
                                </div>
                                <h2 className="text-xl font-bold text-black">
                                    Update <span className="text-indigo-600">{selectedSubTest?.vehicleType}</span>
                                </h2>
                                <p className="text-gray-600 font-medium text-xs mt-1">Student: {selectedTest?.student?.userId?.name}</p>
                            </div>

                            <form onSubmit={handleUpdateResult} className="p-6 space-y-6">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Outcome</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {[
                                            { id: "PASS", color: "bg-emerald-500", border: "border-emerald-600" },
                                            { id: "FAIL", color: "bg-rose-500", border: "border-rose-600" },
                                            { id: "RE-TEST", color: "bg-amber-500", border: "border-amber-600" },
                                            { id: "PENDING", color: "bg-blue-500", border: "border-blue-600" }
                                        ].map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setForm({ ...form, result: opt.id })}
                                                className={`py-3 rounded-xl font-bold text-sm transition-all border-2 ${form.result === opt.id
                                                    ? `${opt.color} border-transparent text-white shadow-lg`
                                                    : 'bg-gray-50 border-transparent text-gray-500 hover:bg-gray-100'
                                                    }`}
                                            >
                                                {opt.id}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Remarks</label>
                                    <textarea
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-500/20 rounded-xl p-4 outline-none transition-all font-medium text-sm text-gray-800 placeholder:text-gray-400 min-h-[100px]"
                                        placeholder="Performance notes..."
                                        value={form.remarks}
                                        onChange={e => setForm({ ...form, remarks: e.target.value })}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold text-base hover:bg-black transition-all"
                                >
                                    UPDATE RESULT
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
