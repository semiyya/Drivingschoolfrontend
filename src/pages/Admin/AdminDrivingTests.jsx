import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
    Award,
    Search,
    Calendar,
    User,
    CheckCircle2,
    XCircle,
    Clock,
    Edit,
    Trash2,
    ChevronRight,
    SearchCode,
    Activity,
    Trophy,
    AlertTriangle,
    Flag,
    Plus,
    Mail,
    Phone,
    MapPin,
    Hash,
    TrendingUp,
    X
} from "lucide-react";

export default function AdminDrivingTests() {
    const [tests, setTests] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [allStudents, setAllStudents] = useState([]);
    const [hoveredStudentId, setHoveredStudentId] = useState(null);

    // Stats
    const [stats, setStats] = useState({
        total: 0,
        upcoming: 0,
        passed: 0,
        failed: 0
    });

    // Modals
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [isLearnersModalOpen, setIsLearnersModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedTest, setSelectedTest] = useState(null);
    const [selectedSubTest, setSelectedSubTest] = useState(null); // Which vehicle type in the array
    const [selectedLearnersTest, setSelectedLearnersTest] = useState(null);
    const [form, setForm] = useState({
        result: "PASS",
        remarks: ""
    });
    const [learnersForm, setLearnersForm] = useState({
        result: "PASS",
        remarks: ""
    });

    const [addForm, setAddForm] = useState({
        studentId: "",
        testDate: "",
        learnersTestDate: "",
        vehicleTypes: []
    });

    const fetchTests = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${import.meta.env.VITE_API_URL}admin/all-driving-tests`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTests(response.data);
            setFilteredData(response.data);
            calculateStats(response.data);
        } catch (err) {
            setError("Failed to sync with driving test records.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${import.meta.env.VITE_API_URL}students`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAllStudents(response.data);
        } catch (err) {
            console.error("Failed to load students", err);
        }
    };

    const calculateStats = (data) => {
        const now = new Date();
        setStats({
            total: data.length,
            upcoming: data.filter(t => new Date(t.testDate) > now && t.status === "ACTIVE").length,
            passed: data.reduce((acc, curr) => acc + curr.tests.filter(t => t.result === "PASS").length, 0),
            failed: data.reduce((acc, curr) => acc + curr.tests.filter(t => t.result === "FAIL" || t.result === "RE-TEST").length, 0)
        });
    };

    useEffect(() => {
        fetchTests();
        fetchStudents();
    }, []);

    useEffect(() => {
        const filtered = tests.filter(t =>
            t.student?.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.status.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredData(filtered);
    }, [searchTerm, tests]);

    const handleUpdateResult = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            console.log("Update Request Data:", { selectedTest, selectedSubTest, form });

            if (!selectedTest?.student?._id) {
                alert("Error: Student record is missing or corrupted. Cannot update.");
                return;
            }

            // API expects /driving-test/:id/:licenceType
            await axios.put(`${import.meta.env.VITE_API_URL}driving-test/${selectedTest.student._id}/${selectedSubTest.vehicleType}`, form, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsUpdateModalOpen(false);
            fetchTests();
        } catch (err) {
            console.error(err);
            alert(`Protocol error: ${err.response?.data?.error || err.response?.data?.message || err.message}`);
        }
    };

    const handleLearnersUpdate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            await axios.put(`${import.meta.env.VITE_API_URL}learners-test/${selectedLearnersTest._id}/result`, learnersForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsLearnersModalOpen(false);
            fetchTests();
            alert("Learners test result updated successfully!");
        } catch (err) {
            console.error("Error updating learners result:", err);
            alert("Failed to update learners test result.");
        }
    };

    const handleCreateTest = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            await axios.post(`${import.meta.env.VITE_API_URL}driving-test`, addForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsAddModalOpen(false);
            setAddForm({ studentId: "", testDate: "", learnersTestDate: "", vehicleTypes: [] });
            fetchTests();
            alert("Driving test scheduled successfully!");
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Failed to schedule driving test.");
        }
    };

    const handleCancel = async (studentId) => {
        if (!window.confirm("CRITICAL: Decommission this scheduled test session?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${import.meta.env.VITE_API_URL}driving-test/${studentId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchTests();
        } catch (err) {
            console.error(err);
            alert("Cancellation rejected: System error.");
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

    const handleVehicleToggle = (type) => {
        setAddForm(prev => ({
            ...prev,
            vehicleTypes: prev.vehicleTypes.includes(type)
                ? prev.vehicleTypes.filter(t => t !== type)
                : [...prev.vehicleTypes, type]
        }));
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col justify-center items-center bg-white">
                <motion.div animate={{ scale: [1, 1.2, 1], rotate: 360 }} transition={{ repeat: Infinity, duration: 2 }} className="w-16 h-16 border-4 border-rose-100 border-t-rose-500 rounded-full shadow-lg" />
                <p className="mt-6 text-rose-500 font-extrabold tracking-widest uppercase text-xs">Accessing Test Database...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen pb-24 selection:bg-rose-500/20 bg-gray-105 mt-0">

            <div className="max-w-[1400px] mx-auto px-6 py-12">

                {/* Header Control Center */}
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10 mb-20">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-14 h-14 bg-rose-600 text-white rounded-[1.5rem] flex items-center justify-center shadow-xl shadow-rose-200">
                                <Award size={32} />
                            </div>
                            <h2 className="text-rose-600 font-black text-sm tracking-[0.3em] uppercase">Test Management HUB</h2>
                        </div>
                        <h2 className="text-5xl font-black text-black tracking-tighter mb-4">
                            DRIVING <span className="text-rose-600">RECORDS</span>
                        </h2>
                        <p className="text-black font-medium max-w-md italic">Manage all final certification tests, track results, and handle session scheduling.</p>
                    </motion.div>

                    <div className="flex flex-col sm:flex-row items-stretch gap-6">
                        <div className="relative group w-full sm:w-[280px]">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-rose-500 transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="IDENTIFY STUDENT..."
                                className="w-full pl-12 pr-6 py-3 bg-white border-2 border-slate-200 rounded-xl shadow-sm focus:border-rose-500/50 outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-600"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsAddModalOpen(true)}
                            className="bg-green-700 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg hover:bg-green-800 transition-all"
                        >
                            <Plus size={18} /> Add Driving Test
                        </motion.button>
                    </div>
                </div>

                {/* Dashboard Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
                    {[
                        { label: "Total Sessions", val: stats.total, icon: <Activity />, color: "text-blue-600", bg: "bg-blue-50" },
                        { label: "Upcoming Proto", val: stats.upcoming, icon: <Clock />, color: "text-amber-600", bg: "bg-amber-50" },
                        { label: "Passed Units", val: stats.passed, icon: <Trophy />, color: "text-emerald-600", bg: "bg-emerald-50" },
                        { label: "Re-Tests Req.", val: stats.failed, icon: <Flag />, color: "text-rose-600", bg: "bg-rose-50" }
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:translate-y-[-3px] transition-all duration-300 relative overflow-hidden group"
                        >
                            <div className="relative z-10">
                                <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                                    {stat.icon}
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 mb-1">{stat.val}</h3>
                                <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{stat.label}</p>
                            </div>
                            <div className="absolute top-0 right-0 w-20 h-20 bg-slate-50 rounded-full translate-x-10 -translate-y-10 group-hover:bg-slate-100 transition-colors"></div>
                        </motion.div>
                    ))}
                </div>

                {/* Test Monitoring Display */}
                <div className="space-y-4">
                    <AnimatePresence mode="popLayout">
                        {filteredData.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="bg-white border-4 border-dashed border-slate-200 p-20 rounded-2xl text-center flex flex-col items-center"
                            >
                                <SearchCode size={60} className="text-slate-200 mb-6" />
                                <h3 className="text-2xl font-black text-slate-400">NO RECORDS DETECTED</h3>
                            </motion.div>
                        ) : (
                            filteredData.map((test) => (
                                <motion.div
                                    layout
                                    key={test._id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="bg-white rounded-2xl p-6 shadow-sm border-2 border-transparent hover:border-rose-400 hover:bg-rose-50 flex flex-col xl:flex-row items-start xl:items-center gap-6 group transition-all hover:shadow-lg"
                                >
                                    {/* Student Identity */}
                                    <div
                                        className="flex items-center gap-4 min-w-[250px] relative"
                                        onMouseEnter={() => setHoveredStudentId(test.student?._id)}
                                        onMouseLeave={() => setHoveredStudentId(null)}
                                    >
                                        <div className="w-14 h-14 bg-slate-100 rounded-xl flex items-center justify-center group-hover:bg-rose-50 transition-colors relative">
                                            <User size={36} className="text-rose-500 group-hover:text-rose-600 transition-colors" />
                                            {test.status === "CANCELLED" && (
                                                <div className="absolute -top-2 -right-2 bg-rose-600 text-white p-1.5 rounded-full border-4 border-white">
                                                    <XCircle size={14} />
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-slate-900 mb-1 uppercase tracking-tight">{test.student?.userId?.name || "EXTERNAL USER"}</h4>
                                            <div className="flex items-center gap-3">
                                                <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest ${test.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'
                                                    }`}>
                                                    {test.status}
                                                </span>
                                                <span className="text-[10px] font-bold text-slate-600 font-mono tracking-tighter">PROTO-ID::{test._id.slice(-6).toUpperCase()}</span>
                                            </div>
                                        </div>

                                        {/* Hover Popup */}
                                        <AnimatePresence>
                                            {hoveredStudentId === test.student?._id && (
                                                <motion.div
                                                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                                    exit={{ opacity: 0, scale: 0.9, y: 10 }}
                                                    className="absolute left-0 top-full mt-2 z-50 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-2xl p-6 border border-slate-100 min-w-[300px] backdrop-blur-xl"
                                                >
                                                    <div className="space-y-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
                                                                <Mail size={16} />
                                                            </div>
                                                            <div>
                                                                <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Email Address</p>
                                                                <p className="text-xs font-bold text-slate-700">{test.student?.userId?.email || "N/A"}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">
                                                                <Phone size={16} />
                                                            </div>
                                                            <div>
                                                                <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Contact Number</p>
                                                                <p className="text-xs font-bold text-slate-700">{test.student?.phone || "N/A"}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center">
                                                                <MapPin size={16} />
                                                            </div>
                                                            <div>
                                                                <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Resident Area</p>
                                                                <p className="text-xs font-bold text-slate-700 leading-tight">{test.student?.address || "N/A"}</p>
                                                            </div>
                                                        </div>
                                                        <div className="bg-slate-50 p-3 rounded-xl flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <Hash size={12} className="text-slate-400" />
                                                                <span className="text-[10px] font-bold text-slate-700">SYSTEM REF</span>
                                                            </div>
                                                            <span className="text-[10px] font-black text-slate-900 font-mono">{test.student?._id}</span>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {/* Sync Timeline */}
                                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3">Target Dates</span>
                                            <div className="flex flex-col gap-2">
                                                <div className="flex items-center gap-3 text-slate-700 font-black text-sm">
                                                    <Calendar size={16} className="text-rose-500" />
                                                    <span className="text-[10px] uppercase text-gray-400">Main:</span>
                                                    {test.testDate ? new Date(test.testDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : "NOT SCHEDULED"}
                                                </div>
                                                {test.learnersTestDate && (
                                                    <div className="flex flex-col gap-2 border-t border-slate-50 pt-2 mt-1">
                                                        <div className="flex items-center gap-3 text-slate-700 font-black text-sm">
                                                            <Calendar size={16} className="text-amber-500" />
                                                            <span className="text-[10px] uppercase text-gray-400">Learners:</span>
                                                            {new Date(test.learnersTestDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <div className={`px-2 py-1 rounded-md text-[9px] font-black tracking-widest ${test.learnersTestResult === 'PASS' ? 'bg-emerald-50 text-emerald-600' :
                                                                test.learnersTestResult === 'FAIL' ? 'bg-rose-50 text-rose-600' :
                                                                    'bg-amber-50 text-amber-600'
                                                                }`}>
                                                                {test.learnersTestResult}
                                                            </div>
                                                            <button
                                                                onClick={() => {
                                                                    setSelectedLearnersTest(test);
                                                                    setLearnersForm({ result: test.learnersTestResult, remarks: test.learnersTestRemarks || "" });
                                                                    setIsLearnersModalOpen(true);
                                                                }}
                                                                className="text-[9px] font-black text-rose-500 hover:text-rose-600 uppercase tracking-tighter"
                                                            >
                                                                Update Result
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="col-span-2 space-y-4">
                                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-1">Sub-Unit Progress</span>
                                            <div className="flex gap-4 flex-wrap">
                                                {test.tests.map((sub, idx) => (
                                                    <div
                                                        key={idx}
                                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${sub.result === 'PASS' ? 'bg-emerald-50 border-emerald-100' :
                                                            sub.result === 'FAIL' ? 'bg-rose-50 border-rose-100' :
                                                                sub.result === 'RE-TEST' ? 'bg-amber-50 border-amber-100' :
                                                                    sub.result === 'PENDING' ? 'bg-blue-50 border-blue-100' :
                                                                        'bg-gray-50 border-gray-100'
                                                            }`}
                                                    >
                                                        <div className="flex flex-col">
                                                            <span className="text-[10px] font-black uppercase text-gray-600">{sub.vehicleType}</span>
                                                            <span className={`text-xs font-black ${sub.result === 'PASS' ? 'text-emerald-700' :
                                                                sub.result === 'FAIL' ? 'text-rose-700' :
                                                                    sub.result === 'RE-TEST' ? 'text-amber-700' :
                                                                        sub.result === 'PENDING' ? 'text-blue-700' :
                                                                            'text-gray-600'
                                                                }`}>{sub.result}</span>
                                                        </div>
                                                        {test.status === "ACTIVE" && (
                                                            <button
                                                                onClick={() => openUpdateModal(test, sub)}
                                                                className="hover:bg-white/50 p-2 rounded-xl transition-colors text-gray-600 hover:text-rose-600"
                                                            >
                                                                <Edit size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Command */}
                                    <div className="flex items-center gap-4 min-w-[200px] justify-end">
                                        {
                                            test.status === "ACTIVE" && (
                                                <motion.button
                                                    whileTap={{ scale: 0.9 }}
                                                    onClick={() => handleCancel(test.student?._id || test.student)}
                                                    className="flex items-center gap-2 bg-rose-50 text-rose-500 hover:text-rose-600 px-5 py-3 rounded-xl border-2 border-rose-100 hover:border-rose-200 transition-all font-bold text-xs uppercase tracking-widest shadow-sm hover:shadow-md"
                                                >
                                                    <Trash2 size={20} />
                                                    Cancel
                                                </motion.button>
                                            )
                                        }
                                        <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-500">
                                            <ChevronRight size={24} />
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )
                        }
                    </AnimatePresence>
                </div>
            </div>

            {/* Add Driving Test Modal */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-[#0a0c10]/70 backdrop-blur-2xl flex items-center justify-center p-6 z-50"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 30 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 30 }}
                            className="bg-white rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.3)] max-w-lg w-full overflow-hidden"
                        >
                            <div className="p-8 pb-6 border-b border-gray-50 bg-slate-50/20">
                                <div className="flex justify-between items-center mb-4">
                                    <div className="flex items-center gap-3 text-rose-600 font-extrabold text-[10px] tracking-[0.4em] uppercase">
                                        <Plus size={16} />
                                        Schedule New Test
                                    </div>
                                    <button onClick={() => setIsAddModalOpen(false)} className="bg-white p-2 rounded-full shadow-sm hover:text-rose-500 transition-colors">
                                        <XCircle size={20} />
                                    </button>
                                </div>
                                <h2 className="text-3xl font-black text-gray-900 tracking-tighter">
                                    NEW <span className="text-rose-600">EVALUATION</span>
                                </h2>
                                <p className="text-gray-700 font-bold mt-1 uppercase text-[8px] tracking-widest">Assign a final driving test session to a student.</p>
                            </div>

                            <form onSubmit={handleCreateTest} className="p-8 space-y-6">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest ml-1">Select Student</label>
                                    <select
                                        required
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-rose-500/30 rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 text-sm"
                                        value={addForm.studentId}
                                        onChange={e => setAddForm({ ...addForm, studentId: e.target.value })}
                                    >
                                        <option value="">-- Choose a Student --</option>
                                        {allStudents.map(student => (
                                            <option key={student._id} value={student._id}>
                                                {student.name || student.userId?.name} ({student.userId?.email || "No Email"})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest ml-1">Learners Test Date</label>
                                        <input
                                            type="date"
                                            className="w-full bg-gray-50 border-2 border-transparent focus:border-rose-500/30 rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 text-sm"
                                            value={addForm.learnersTestDate}
                                            onChange={e => setAddForm({ ...addForm, learnersTestDate: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest ml-1">Driving Test Date</label>
                                        <input
                                            type="date"
                                            required
                                            className="w-full bg-gray-50 border-2 border-transparent focus:border-rose-500/30 rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 text-sm"
                                            value={addForm.testDate}
                                            onChange={e => setAddForm({ ...addForm, testDate: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest ml-1">Vehicle Units</label>
                                    <div className="flex flex-wrap gap-2">
                                        {["LMV", "HMV", "MCWG", "MCWOG"].map(type => (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() => handleVehicleToggle(type)}
                                                className={`px-3 py-1.5 rounded-lg text-[9px] font-black transition-all border-2 ${addForm.vehicleTypes.includes(type)
                                                    ? 'bg-rose-600 border-rose-600 text-white shadow-lg'
                                                    : 'bg-white border-slate-100 text-slate-600 hover:border-rose-200'
                                                    }`}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    disabled={!addForm.studentId || (!addForm.learnersTestDate && (!addForm.testDate || addForm.vehicleTypes.length === 0))}
                                    className={`w-full py-5 rounded-2xl font-black text-lg shadow-xl transition-all ${(!addForm.studentId || (!addForm.learnersTestDate && (!addForm.testDate || addForm.vehicleTypes.length === 0)))
                                        ? 'bg-gray-100 text-gray-300 cursor-not-allowed shadow-none'
                                        : 'bg-gray-900 text-white hover:bg-black'
                                        }`}
                                >
                                    SCHEDULE SESSION
                                </motion.button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* High-Impact Result Update Modal */}
            <AnimatePresence>
                {isUpdateModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-[#0a0c10]/70 backdrop-blur-2xl flex items-center justify-center p-6 z-50"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 30 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 30 }}
                            className="bg-white rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.3)] max-w-md w-full overflow-hidden"
                        >
                            <div className="p-8 pb-6 border-b border-gray-50 bg-rose-50/20">
                                <div className="flex justify-between items-center mb-4">
                                    <div className="flex items-center gap-2 text-rose-600 font-extrabold text-[10px] tracking-[0.4em] uppercase">
                                        <AlertTriangle size={16} />
                                        Field Evaluation
                                    </div>
                                    <button onClick={() => setIsUpdateModalOpen(false)} className="bg-white p-2 rounded-full shadow-sm hover:text-rose-500 transition-colors">
                                        <XCircle size={20} />
                                    </button>
                                </div>
                                <h2 className="text-3xl font-black text-gray-900 tracking-tighter">
                                    UPDATE : <span className="text-rose-600">{selectedSubTest?.vehicleType}</span>
                                </h2>
                                <p className="text-gray-700 font-bold mt-1 uppercase text-[8px] tracking-widest">Student: {selectedTest?.student?.userId?.name}</p>
                            </div>

                            <form onSubmit={handleUpdateResult} className="p-8 space-y-6">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest ml-1">Test Outcome</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {[
                                            { id: "PASS", color: "bg-emerald-500 border-emerald-600", shadow: "shadow-emerald-200" },
                                            { id: "FAIL", color: "bg-rose-500 border-rose-600", shadow: "shadow-rose-200" },
                                            { id: "RE-TEST", color: "bg-amber-500 border-amber-600", shadow: "shadow-amber-200" },
                                            { id: "PENDING", color: "bg-blue-500 border-blue-600", shadow: "shadow-blue-200" }
                                        ].map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setForm({ ...form, result: opt.id })}
                                                className={`py-4 rounded-2xl font-black text-sm transition-all border-2 ${form.result === opt.id
                                                    ? `${opt.color} text-white shadow-xl ${opt.shadow}`
                                                    : 'bg-gray-50 border-transparent text-gray-600 hover:bg-gray-100'
                                                    }`}
                                            >
                                                {opt.id}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest ml-1">Examiner Remarks</label>
                                    <textarea
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-rose-500/30 rounded-2xl p-6 outline-none transition-all font-bold text-gray-700 text-sm placeholder:text-gray-500 min-h-[120px] shadow-inner"
                                        placeholder="Add performance notes..."
                                        value={form.remarks}
                                        onChange={e => setForm({ ...form, remarks: e.target.value })}
                                    />
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black text-lg hover:bg-black shadow-xl transition-all"
                                >
                                    UPDATE
                                </motion.button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Learners Result Update Modal */}
            <AnimatePresence>
                {isLearnersModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-[#0a0c10]/70 backdrop-blur-2xl flex items-center justify-center p-6 z-50"
                    >
                        <motion.div
                            initial={{ y: 50, scale: 0.95 }}
                            animate={{ y: 0, scale: 1 }}
                            exit={{ y: 50, scale: 0.95 }}
                            className="bg-white rounded-[40px] w-full max-w-xl overflow-hidden shadow-2xl"
                        >
                            <div className="bg-amber-500 p-8 text-white relative">
                                <button
                                    onClick={() => setIsLearnersModalOpen(false)}
                                    className="absolute top-8 right-8 text-white/50 hover:text-white transition-colors"
                                >
                                    <X size={24} />
                                </button>
                                <div className="flex items-center gap-4 mb-2">
                                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                                        <TrendingUp size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black tracking-tight">Learners Result</h2>
                                        <p className="text-white/70 font-bold text-sm">Update examination outcome</p>
                                    </div>
                                </div>
                            </div>

                            <form onSubmit={handleLearnersUpdate} className="p-8 space-y-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest ml-1">Test Outcome</label>
                                    <div className="flex gap-3">
                                        {["PENDING", "PASS", "FAIL"].map(res => (
                                            <button
                                                key={res}
                                                type="button"
                                                onClick={() => setLearnersForm({ ...learnersForm, result: res })}
                                                className={`flex-1 py-4 rounded-2xl font-black text-sm transition-all border-2 ${learnersForm.result === res
                                                    ? 'bg-gray-900 border-gray-900 text-white'
                                                    : 'bg-white border-gray-100 text-gray-400 hover:border-amber-200'
                                                    }`}
                                            >
                                                {res}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest ml-1">Examiner Remarks</label>
                                    <textarea
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-amber-500/30 rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 text-sm h-32 resize-none"
                                        placeholder="Add performance details..."
                                        value={learnersForm.remarks}
                                        onChange={e => setLearnersForm({ ...learnersForm, remarks: e.target.value })}
                                    />
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    className="w-full py-5 bg-amber-500 text-white rounded-2xl font-black text-lg shadow-xl hover:bg-amber-600 transition-all shadow-amber-500/20"
                                >
                                    UPDATE LEARNERS RESULT
                                </motion.button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
