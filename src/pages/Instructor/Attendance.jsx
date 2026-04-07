import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../../components/Navbar";
import {
    ClipboardCheck,
    Search,
    Calendar,
    User,
    Clock,
    CheckCircle2,
    XCircle,
    BarChart3,
    Activity,
    TrendingUp,
    BookmarkCheck,
    Edit,
    Plus,
    X
} from "lucide-react";

export default function Attendance() {
    const [attendance, setAttendance] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Stats
    const [stats, setStats] = useState({
        total: 0,
        present: 0,
        absent: 0,
        completed: 0
    });

    // Modals
    const [isMarkModalOpen, setIsMarkModalOpen] = useState(false);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [form, setForm] = useState({
        status: "Present",
        classType: "CLASS",
        date: new Date().toISOString().split('T')[0],
        summary: {
            totalClasses: 0,
            attendance: 0,
            progressStatus: "In Progress"
        }
    });

    const getAttendance = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}get-my-attendance`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setAttendance(res.data);
            setFilteredData(res.data);
            calculateStats(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setError("Error fetching attendance data");
            setLoading(false);
        }
    };

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${import.meta.env.VITE_API_URL}instructors/students`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudents(response.data);
        } catch (err) {
            console.error("Failed to fetch students", err);
        }
    };

    const calculateStats = (data) => {
        setStats({
            total: data.length,
            present: data.filter(r => r.status === "Present").length,
            absent: data.filter(r => r.status === "Absent").length,
            completed: data.filter(r => r.summary?.progressStatus === "Completed").length
        });
    };

    useEffect(() => {
        getAttendance();
        fetchStudents();
    }, []);

    useEffect(() => {
        const filtered = attendance.filter(r =>
            r.student?.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.classType?.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredData(filtered);
    }, [searchTerm, attendance]);

    const openUpdateModal = (record) => {
        setSelectedRecord(record);
        setForm({
            status: record.status,
            classType: record.classType,
            date: record.date ? new Date(record.date).toISOString().split('T')[0] : "",
            summary: {
                totalClasses: record.summary?.totalClasses || 0,
                attendance: record.summary?.attendance || 0,
                progressStatus: record.summary?.progressStatus || "In Progress"
            }
        });
        setIsUpdateModalOpen(true);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            await axios.put(`${import.meta.env.VITE_API_URL}admin/attendance/${selectedRecord._id}`, form, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsUpdateModalOpen(false);
            getAttendance();
        } catch (err) {
            console.error(err);
            alert("Failed to update attendance record.");
        }
    };

    const handleMarkAttendance = async (studentId) => {
        try {
            const token = localStorage.getItem("token");
            await axios.post(`${import.meta.env.VITE_API_URL}attendance/${studentId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsMarkModalOpen(false);
            getAttendance();
            alert("Attendance marked successfully!");
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.msg || "Failed to mark attendance.");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-105 flex flex-col justify-center items-center">
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full" />
                <p className="mt-4 text-indigo-600 font-bold tracking-tight">Syncing attendance data...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-105 pb-20">
            <Navbar /><br /><br />

            <div className="max-w-7xl mx-auto px-6 py-12">

                {/* Header Area */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="text-4xl font-black text-blue-900 tracking-tight flex items-center gap-3">
                            <ClipboardCheck className="text-black" size={40} />
                            Attendance Logs
                        </h1>
                        <p className="text-gray-600 mt-2 font-medium">Monitor student sessions and overall training progress.</p>
                    </motion.div>

                    <div className="flex items-center gap-4">
                        <div className="relative group w-full md:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                            <input
                                type="text"
                                placeholder="Filter by name or status..."
                                className="w-full pl-12 pr-4 py-4 bg-white border-2 border-transparent rounded-2xl  focus:border-indigo-500/50 outline-none transition-all font-bold text-gray-800"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button
                            onClick={() => setIsMarkModalOpen(true)}
                            className="!bg-green-600 text-white px-6 py-4 rounded-2xl font-black flex items-center gap-2 hover:!bg-green-700 transition-all shadow-xl shadow-green-500/30 active:scale-95 whitespace-nowrap"
                        >
                            <Plus size={20} /> Mark Attendance
                        </button>
                    </div>
                </div>

                {/* Performance Hub */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                    {[
                        { label: "Total Logs", val: stats.total, icon: <BarChart3 className="text-blue-600" />, bg: "bg-blue-50" },
                        { label: "Present Today", val: stats.present, icon: <TrendingUp className="text-emerald-600" />, bg: "bg-emerald-50" },
                        { label: "Absent/Leave", val: stats.absent, icon: <Activity className="text-amber-600" />, bg: "bg-amber-50" },
                        { label: "Certified", val: stats.completed, icon: <BookmarkCheck className="text-purple-600" />, bg: "bg-purple-50" }
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center`}>
                                    {stat.icon}
                                </div>
                                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Protocol Stats</span>
                            </div>
                            <h3 className="text-3xl font-black text-gray-900">{stat.val}</h3>
                            <p className="text-gray-500 text-xs font-bold mt-1 uppercase tracking-tight">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Record Table */}
                <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 overflow-hidden border border-gray-100">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/50 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">
                                    <th className="px-10 py-6">Student Identity</th>
                                    <th className="px-10 py-6">Session Details</th>
                                    <th className="px-10 py-6">Status Info</th>
                                    <th className="px-10 py-6">Progress</th>
                                    <th className="px-10 py-6 text-right">Utility</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                <AnimatePresence>
                                    {filteredData.length > 0 ? filteredData.map((record) => (
                                        <motion.tr
                                            key={record._id}
                                            className="group hover:bg-indigo-50/30 transition-all cursor-default"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                        >
                                            <td className="px-10 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 bg-indigo-600/10 text-indigo-600 rounded-xl flex items-center justify-center font-black">
                                                        {record.student?.userId?.name?.charAt(0) || <User size={14} />}
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-gray-900 text-base leading-tight">{record.student?.userId?.name || "System Record"}</p>
                                                        <p className="text-[10px] font-bold text-gray-500 lowercase tracking-widest mt-0.5">{record.student?.userId?.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className="flex flex-col">
                                                    <div className="flex items-center gap-2 text-gray-800 font-bold text-sm">
                                                        <Calendar size={14} className="text-indigo-400" />
                                                        {new Date(record.date).toLocaleDateString('en-GB')}
                                                    </div>
                                                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest mt-1.5 flex items-center gap-1">
                                                        <Clock size={12} /> {record.classType}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg w-fit ${record.status === 'Present' ? 'text-emerald-600 bg-emerald-50' : 'text-amber-600 bg-amber-50'
                                                    }`}>
                                                    {record.status === 'Present' ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                                                    <span className="text-[10px] font-black uppercase tracking-widest">{record.status}</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className="flex flex-col">
                                                    <p className="text-[10px] font-black text-gray-800 uppercase tracking-tight">{record.summary?.attendance} / {record.summary?.totalClasses} Classes</p>
                                                    <div className="w-24 h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden shadow-inner">
                                                        <motion.div
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${(record.summary?.attendance / record.summary?.totalClasses) * 100 || 0}%` }}
                                                            className="h-full bg-indigo-500 rounded-full"
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6 text-right">
                                                <button
                                                    onClick={() => openUpdateModal(record)}
                                                    className="p-2  bg-indigo-600 text-white hover:bg-indigo-900 rounded-lg transition-all shadow-sm active:scale-90"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                            </td>
                                        </motion.tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="5" className="px-10 py-12 text-center text-gray-400 font-bold">
                                                No attendance records found.
                                            </td>
                                        </tr>
                                    )}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Attendance Update Modal */}
            <AnimatePresence>
                {isUpdateModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-white rounded-[3rem] shadow-2xl max-w-lg w-full overflow-hidden border border-white"
                        >
                            <div className="p-10 border-b border-gray-50 bg-indigo-50/20">
                                <div className="flex justify-between items-center">
                                    <h2 className="text-4xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                                        <Edit className="text-indigo-600" size={32} />
                                        Update Record
                                    </h2>
                                    <button onClick={() => setIsUpdateModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors">
                                        <XCircle size={32} />
                                    </button>
                                </div>
                            </div>

                            <form onSubmit={handleUpdate} className="p-10 space-y-8">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <label className="text-xs font-black text-gray-500 uppercase tracking-widest ml-1">Daily Status</label>
                                        <select
                                            className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl p-4 outline-none transition-all font-bold text-gray-800"
                                            value={form.status}
                                            onChange={e => setForm({ ...form, status: e.target.value })}
                                        >
                                            <option value="Present">Present</option>
                                            <option value="Absent">Absent</option>
                                        </select>
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-xs font-black text-gray-500 uppercase tracking-widest ml-1">Session Type</label>
                                        <select
                                            className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl p-4 outline-none transition-all font-bold text-gray-800"
                                            value={form.classType}
                                            onChange={e => setForm({ ...form, classType: e.target.value })}
                                        >
                                            <option value="CLASS">Regular Class</option>
                                            <option value="TEST">Driving Test</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-xs font-black text-gray-500 uppercase tracking-widest ml-1">Class Progress Tracking</label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-xs text-gray-500 font-bold">Attended</label>
                                            <input
                                                type="number"
                                                className="w-full bg-gray-50 p-4 rounded-xl border-2 border-transparent focus:border-indigo-500 outline-none font-bold"
                                                value={form.summary.attendance}
                                                onChange={e => setForm({ ...form, summary: { ...form.summary, attendance: parseInt(e.target.value) } })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs text-gray-500 font-bold">Total Cap</label>
                                            <input
                                                type="number"
                                                className="w-full bg-gray-50 p-4 rounded-xl border-2 border-transparent focus:border-indigo-500 outline-none font-bold"
                                                value={form.summary.totalClasses}
                                                onChange={e => setForm({ ...form, summary: { ...form.summary, totalClasses: parseInt(e.target.value) } })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Overall Outcome</label>
                                    <select
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl p-4 outline-none transition-all font-bold text-gray-800"
                                        value={form.summary.progressStatus}
                                        onChange={e => setForm({ ...form, summary: { ...form.summary, progressStatus: e.target.value } })}
                                    >
                                        <option value="Not Started">Not Started</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-indigo-600 text-white py-5 rounded-[2rem] font-black text-lg hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all"
                                >
                                    CONFIRM PROTOCOL UPDATE
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mark Attendance Modal (Pick Student) */}
            <AnimatePresence>
                {isMarkModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-white rounded-[3rem] shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col border border-white"
                        >
                            <div className="p-10 border-b border-gray-50 bg-indigo-50/20 flex justify-between items-center shrink-0">
                                <div>
                                    <h2 className="text-3xl font-black text-gray-900 tracking-tight">Select Student</h2>
                                    <p className="text-gray-500 font-bold text-base mt-2 uppercase tracking-tight">Mark Present for Session</p>
                                </div>
                                <button onClick={() => setIsMarkModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors">
                                    <X size={32} />
                                </button>
                            </div>

                            <div className="p-10 overflow-y-auto space-y-4">
                                {students.length > 0 ? students.map((student) => {
                                    const isMarkedToday = attendance.some(record =>
                                        record.student?._id === student._id &&
                                        new Date(record.date).toISOString().split('T')[0] === new Date().toISOString().split('T')[0]
                                    );
                                    return (
                                        <motion.div
                                            key={student._id}
                                            whileHover={!isMarkedToday ? { x: 10 } : {}}
                                            onClick={() => !isMarkedToday && handleMarkAttendance(student._id)}
                                            className={`flex items-center justify-between p-6 rounded-[2rem] transition-all border-2 border-transparent shadow-sm ${isMarkedToday
                                                    ? "bg-gray-100 opacity-60 cursor-not-allowed"
                                                    : "bg-gray-50 hover:bg-indigo-600 group cursor-pointer hover:border-indigo-400"
                                                }`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className={`w-12 h-12 bg-white rounded-2xl flex items-center justify-center font-black shadow-sm ${isMarkedToday ? "text-gray-400" : "text-indigo-600 group-hover:bg-white/20 group-hover:text-white"
                                                    }`}>
                                                    {student.name?.charAt(0) || student.userId?.name?.charAt(0) || <User size={20} />}
                                                </div>
                                                <div>
                                                    <p className={`font-black ${isMarkedToday ? "text-gray-500" : "text-gray-900 group-hover:text-white"
                                                        }`}>{student.name || student.userId?.name || "Unknown"}</p>
                                                    <p className={`text-[10px] font-bold lowercase tracking-widest ${isMarkedToday ? "text-gray-400" : "text-gray-500 group-hover:text-indigo-200"
                                                        }`}>{student.userId?.email}</p>
                                                </div>
                                            </div>
                                            <div className={`p-3 rounded-xl transition-colors flex items-center gap-2 ${isMarkedToday
                                                    ? "bg-gray-200 text-gray-500"
                                                    : "bg-white/90 group-hover:bg-emerald-500 group-hover:text-white"
                                                }`}>
                                                {isMarkedToday ? (
                                                    <>
                                                        <span className="text-[10px] font-bold tracking-widest uppercase">Marked</span>
                                                        <CheckCircle2 size={24} />
                                                    </>
                                                ) : (
                                                    <Plus size={24} />
                                                )}
                                            </div>
                                        </motion.div>
                                    );
                                }) : (
                                    <div className="text-center py-10">
                                        <p className="text-gray-400 font-bold">No students assigned to pick.</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
