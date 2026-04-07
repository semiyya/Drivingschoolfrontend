import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../../components/Navbar";
import axios from "axios";
import {
    User,
    ArrowLeft,
    Phone,
    MapPin,
    Calendar,
    IdCard,
    Activity,
    ShieldCheck,
    Award,
    Edit3,
    Clock,
    CheckCircle2,
    XCircle
} from "lucide-react";

export default function InstructorStudentDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [student, setStudent] = useState(null);
    const [drivingTests, setDrivingTests] = useState([]);
    const [eligibility, setEligibility] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem("token");
                const headers = { Authorization: `Bearer ${token}` };

                const studentRes = await axios.get(`${import.meta.env.VITE_API_URL}students/${id}`, { headers });
                setStudent(studentRes.data);

                try {
                    const testRes = await axios.get(`${import.meta.env.VITE_API_URL}driving-test/${id}`, { headers });
                    setDrivingTests(testRes.data);
                } catch (testErr) {
                    console.log("No driving tests found for this student");
                }

                try {
                    const eligRes = await axios.get(`${import.meta.env.VITE_API_URL}license-eligibility/${id}`, { headers });
                    setEligibility(eligRes.data);
                } catch (eligErr) {
                    console.log("Eligibility info not available");
                }

            } catch (err) {
                setError("Failed to load student details");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-400 flex flex-col justify-center items-center">
                <motion.div
                    animate={{ scale: [1, 1.2, 1], rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full shadow-lg"
                />
                <p className="mt-6 text-indigo-700 font-extrabold tracking-widest text-sm">Syncing Identity Data...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-230 pb-20">
            <Navbar /><br /><br />

            <div className="max-w-2xl mx-auto px-6 py-8 mt-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between mb-8"
                >
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-indigo-700 font-black text-sm tracking-widest hover:text-indigo-900 transition-colors group"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                        Back to Portal
                    </button>
                    <div className="flex items-center gap-2 px-4 py-2 bg-white/40 backdrop-blur-md rounded-xl border border-white/20 shadow-sm">
                        <Activity size={14} className="text-indigo-600" />
                        <span className="text-xs font-black text-indigo-700 tracking-widest">Active Evaluation</span>
                    </div>
                </motion.div>

                <AnimatePresence>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white/95 backdrop-blur-md rounded-[2.5rem] shadow-2xl border border-white/20 overflow-hidden"
                    >
                        {/* Profile Header */}
                        <div className="bg-indigo-600 p-8 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl" />
                            <div className="relative flex items-center gap-6">
                                <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-900/40">
                                    <User size={40} className="text-indigo-600" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black tracking-tight">{student?.name || student?.userId?.name || "Student Profile"}</h2>
                                    <div className="flex items-center gap-3 mt-1 text-indigo-100/80 font-bold text-xs">
                                        <IdCard size={14} />
                                        <span>REF::{id.slice(-6).toUpperCase()}</span>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Detail Content */}
                        <div className="p-8 space-y-8">
                            {/* Section: Core Intelligence */}
                            <div>
                                <h2 className="text-sm font-black text-indigo-600 tracking-[0.2em] mb-4 flex items-center gap-2">
                                    <ShieldCheck size={14} /> Basic Intelligence
                                </h2>
                                <div className="grid grid-cols-1 gap-4">
                                    <DetailRow icon={<Phone size={14} />} label="Communications" value={student?.phone} />
                                    <DetailRow icon={<MapPin size={14} />} label="Location Hub" value={student?.address} />
                                    <DetailRow icon={<Calendar size={14} />} label="Identity Date" value={student?.dob ? new Date(student.dob).toLocaleDateString('en-GB') : "N/A"} />
                                    <DetailRow icon={<Award size={14} />} label="License Scope" value={student?.licenseType?.length > 0 ? student.licenseType.join(", ") : "N/A"} />
                                </div>
                            </div>

                            {/* Section: Progress Protocol */}
                            <div className="bg-gray-50/50 p-6 rounded-3xl border border-gray-100">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-sm font-black text-indigo-600 tracking-[0.2em] flex items-center gap-2">
                                        <Activity size={14} /> Training Protocol
                                    </h2>
                                    <span className={`text-xs font-black px-3 py-1 rounded-full tracking-widest ${student?.progressStatus === 'Completed' ? 'bg-emerald-500 text-white' : 'bg-indigo-600 text-white'
                                        }`}>
                                        {student?.progressStatus}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-6 mb-6">
                                    <div>
                                        <p className="text-xs font-black text-gray-400 tracking-widest mb-1">Attendance sync</p>
                                        <p className="font-black text-gray-900 text-lg">{student?.attendance} / {student?.totalClasses}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-black text-gray-400 tracking-widest mb-1">Eligibility Status</p>
                                        <div className="flex items-center gap-2">
                                            {eligibility?.eligibleForLicense ?
                                                <CheckCircle2 size={16} className="text-emerald-500" /> :
                                                <XCircle size={16} className="text-amber-500" />
                                            }
                                            <span className={`text-sm font-black ${eligibility?.eligibleForLicense ? 'text-emerald-600' : 'text-amber-600'}`}>
                                                {eligibility?.eligibleForLicense ? "APPROVED" : "PENDING"}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between items-end">
                                        <span className="text-xs font-black text-gray-400 tracking-widest">Mastery Level</span>
                                        <span className="text-xs font-black text-indigo-600">{Math.round((student?.attendance / student?.totalClasses) * 100 || 0)}%</span>
                                    </div>
                                    <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden shadow-inner">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${Math.min(100, (student?.attendance / student?.totalClasses) * 100)}%` }}
                                            className="h-full bg-indigo-600 rounded-full shadow-[0_0_10px_rgba(79,70,229,0.4)]"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section: Driving Test Evaluations */}
                            {drivingTests.length > 0 && (
                                <div>
                                    <h2 className="text-sm font-black text-indigo-600 tracking-[0.2em] mb-4 flex items-center gap-2">
                                        <Award size={14} /> Evaluation History
                                    </h2>
                                    <div className="space-y-4">
                                        {drivingTests.map((dt) => (
                                            <div key={dt._id} className="p-5 bg-white border-2 border-indigo-50 rounded-3xl shadow-sm">
                                                <div className="flex justify-between items-center mb-4">
                                                    <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-tight">
                                                        <Calendar size={14} />
                                                        {new Date(dt.testDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    </div>
                                                    <span className="text-xs font-black text-gray-400 font-mono">Status::{dt.status}</span>
                                                </div>
                                                <div className="grid grid-cols-1 gap-2">
                                                    {dt.tests.map((test, i) => (
                                                        <div key={i} className="flex justify-between items-center p-3 bg-gray-50/50 rounded-2xl border border-gray-100">
                                                            <span className="text-xs font-black text-gray-500 tracking-widest">{test.vehicleType}</span>
                                                            <div className="flex items-center gap-2">
                                                                {test.result === "PASS" ? <CheckCircle2 size={12} className="text-emerald-500" /> : <XCircle size={12} className="text-rose-500" />}
                                                                <span className={`text-[10px] font-black ${test.result === 'PASS' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                                    {test.result}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}

function DetailRow({ icon, label, value }) {
    return (
        <div className="flex items-center gap-4 py-1">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                {icon}
            </div>
            <div className="flex-1">
                <p className="text-xs font-black text-gray-400 tracking-widest">{label}</p>
                <p className="text-sm font-black text-gray-800 tracking-tight">{value || "N/A"}</p>
            </div>
        </div>
    );
}
