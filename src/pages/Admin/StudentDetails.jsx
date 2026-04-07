import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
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
    XCircle,
    FileText,
    Eye,
    X,
    Check,
    UserCheck,
    Users,
    DollarSign
} from "lucide-react";

export default function StudentDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [student, setStudent] = useState(null);
    const [drivingTests, setDrivingTests] = useState([]);
    const [eligibility, setEligibility] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [studentPayments, setStudentPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Assignment State
    const [instructors, setInstructors] = useState([]);
    const [selectedInstructorId, setSelectedInstructorId] = useState("");
    const [isAssigning, setIsAssigning] = useState(false);

    // Zoom Modal State
    const [zoomImage, setZoomImage] = useState(null);
    const [isZoomModalOpen, setIsZoomModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        address: "",
        dob: ""
    });

    const fetchData = async () => {
        try {
            const token = localStorage.getItem("token");
            const headers = { Authorization: `Bearer ${token}` };

            const studentRes = await axios.get(`${import.meta.env.VITE_API_URL}students/${id}`, { headers });
            setStudent(studentRes.data);
            setSelectedInstructorId(studentRes.data.instructorId?._id || studentRes.data.instructorId || "");
            setFormData({
                name: studentRes.data.name || "",
                phone: studentRes.data.phone || "",
                address: studentRes.data.address || "",
                dob: studentRes.data.dob ? studentRes.data.dob.split('T')[0] : ""
            });

            // Fetch available instructors
            try {
                const instRes = await axios.get(`${import.meta.env.VITE_API_URL}instructors`, { headers });
                if (Array.isArray(instRes.data)) {
                    setInstructors(instRes.data.filter(i => i.isAvailable || i._id === studentRes.data.instructorId?._id));
                } else {
                    setInstructors([]);
                }
            } catch (instErr) {
                console.log("Error fetching instructors");
            }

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

            try {
                const payRes = await axios.get(`${import.meta.env.VITE_API_URL}payments/student/${id}`, { headers });
                setStudentPayments(payRes.data);
            } catch (payErr) {
                console.log("No payment history found");
            }

            let combinedDocuments = [];
            if (studentRes.data.documents && studentRes.data.documents.length > 0) {
                const embedded = studentRes.data.documents.map(doc => ({
                    documentType: doc.documentName || "Document",
                    documentNumber: "N/A",
                    documentUrl: doc.fileBase64,
                    verified: doc.verified,
                    isEmbedded: true
                }));
                combinedDocuments = [...embedded];
            }

            try {
                // Documents in Document collection are linked via student profile ID
                const studentId = studentRes.data._id;
                if (studentId) {
                    const docRes = await axios.get(`${import.meta.env.VITE_API_URL}documents/student/${studentId}`, { headers });
                    combinedDocuments = [...combinedDocuments, ...docRes.data];
                }
            } catch (docErr) {
                console.log("Error fetching from document collection");
            }

            setDocuments(combinedDocuments);

        } catch (err) {
            setError("Failed to load student details");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    const handleUpdateStudentInfo = async () => {
        try {
            const token = localStorage.getItem("token");
            const headers = { Authorization: `Bearer ${token}` };

            await axios.put(`${import.meta.env.VITE_API_URL}students/${id}`, formData, { headers });
            await fetchData();
            setIsEditing(false);
            alert("Student info updated!");
        } catch (err) {
            console.error("Error updating student info", err);
            alert("Failed to update student info: " + (err.response?.data?.msg || err.message));
        }
    };

    const handleAssignInstructor = async () => {
        if (!selectedInstructorId) {
            alert("Please select an instructor");
            return;
        }

        try {
            setIsAssigning(true);
            const token = localStorage.getItem("token");
            const headers = { Authorization: `Bearer ${token}` };

            await axios.patch(`${import.meta.env.VITE_API_URL}students/${id}/assign-instructor`,
                { instructorId: selectedInstructorId },
                { headers }
            );

            await fetchData();
            alert("Instructor assigned successfully!");
        } catch (err) {
            console.error("Assignment Error:", err);
            alert(err.response?.data?.msg || "Failed to assign instructor");
        } finally {
            setIsAssigning(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-105 flex flex-col justify-center items-center">
                <motion.div
                    animate={{ scale: [1, 1.2, 1], rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full shadow-lg"
                />
                <p className="mt-6 text-indigo-700 font-extrabold tracking-widest text-sm">Synchronizing Dossier...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-150 flex flex-col items-center justify-center p-6">
                <div className="bg-white/80 backdrop-blur-md p-8 rounded-[2rem] shadow-2xl border border-red-100 max-w-md w-full text-center">
                    <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-black text-gray-900 mb-2">Access Denied</h2>
                    <p className="text-gray-700 mb-6">{error}</p>
                    <button onClick={() => navigate(-1)} className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition">
                        Return to Archive
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-105 text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 pb-20">
            <div className="max-w-5xl mx-auto px-6 py-12 mt-0">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6"
                >
                    <div>
                        <button
                            onClick={() => navigate(-1)}
                            className="flex items-center gap-2 text-indigo-600 font-bold text-[10px] uppercase tracking-[0.2em] transition-colors group mb-4"
                        >
                            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                            Return to Registry
                        </button>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-4">
                            Student Dossier
                            <div className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-full border border-indigo-100">
                                Admin Access
                            </div>
                        </h1>
                    </div>

                    <div className="flex items-center gap-4">
                        {isEditing ? (
                            <div className="flex gap-2">
                                <button onClick={handleUpdateStudentInfo} className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all hover:scale-[1.02]">
                                    <Check size={14} /> Commit Changes
                                </button>
                                <button onClick={() => setIsEditing(false)} className="px-6 py-3 bg-white text-slate-600 border border-slate-200 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-slate-50 transition-all">
                                    Abort
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-900 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-slate-50 transition-all shadow-sm group"
                            >
                                <Edit3 size={14} className="text-indigo-600 group-hover:rotate-12 transition-transform" /> Edit Record
                            </button>
                        )}
                    </div>
                </motion.div>

                <AnimatePresence>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
                    >
                        {/* Dossier Header - Indigo */}
                        <div className="bg-indigo-600 p-12 text-white relative overflow-hidden border-b border-slate-700">
                            <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-400/40 rounded-full -mr-48 -mt-48 blur-[100px]" />
                            <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-400/30 rounded-full -ml-32 -mb-32 blur-[80px]" />

                            <div className="relative flex flex-col md:flex-row items-center gap-10">
                                <div className="w-28 h-28 bg-white/10 backdrop-blur-xl rounded-[2.5rem] border border-white/20 flex items-center justify-center shadow-2xl">
                                    <User size={56} className="text-white opacity-90" />
                                </div>
                                <div className="text-center md:text-left flex-1">
                                    <p className="text-indigo-100 font-black text-[10px] uppercase tracking-[0.4em] mb-2">Subject Identity v4.2</p>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            className="bg-white/5 border-b-2 border-white/50 text-white text-5xl font-black focus:outline-none focus:border-white w-full transition-all"
                                        />
                                    ) : (
                                        <h2 className="text-5xl font-black tracking-tighter text-white uppercase">{student?.name}</h2>
                                    )}
                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 mt-6">
                                        <div className="flex items-center gap-2 text-indigo-100 font-bold text-xs uppercase tracking-widest">
                                            <IdCard size={14} className="text-white" />
                                            ID::{id.slice(-8).toUpperCase()}
                                        </div>
                                        <div className="w-1 h-1 bg-white/30 rounded-full" />
                                        <div className="flex items-center gap-2 text-indigo-100 font-bold text-xs uppercase tracking-widest">
                                            <ShieldCheck size={14} className="text-emerald-400" />
                                            Level 03 Security
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-12 grid grid-cols-1 lg:grid-cols-12 gap-16 bg-white">
                            {/* Left Column - Core Intelligence */}
                            <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-8">
                                <DashboardCard title="Base Info" icon={<Activity size={18} />}>
                                    <div className="space-y-4">
                                        {isEditing ? (
                                            <>
                                                <EditRow label="Comms Channel" name="phone" value={formData.phone} onChange={handleInputChange} />
                                                <EditRow label="Hub coordinate" name="address" value={formData.address} onChange={handleInputChange} />
                                                <EditRow label="Temporal origin" name="dob" type="date" value={formData.dob} onChange={handleInputChange} />
                                            </>
                                        ) : (
                                            <>
                                                <DetailRow icon={<Phone size={16} />} label="Terminal" value={student?.phone} />
                                                <DetailRow icon={<MapPin size={16} />} label="Physical Hub" value={student?.address} />
                                                <DetailRow icon={<IdCard size={16} />} label="License Type" value={student?.licenseType?.join(', ') || "N/A"} />
                                                <DetailRow icon={<Calendar size={16} />} label="Temporal origin" value={student?.dob ? new Date(student.dob).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : "Not Logged"} />
                                            </>
                                        )}
                                    </div>
                                </DashboardCard>

                                <DashboardCard title="Financials" icon={<DollarSign size={18} />} accent="emerald">
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-center p-6 rounded-3xl bg-emerald-50 border border-emerald-100 relative overflow-hidden group">
                                            <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12 group-hover:rotate-45 transition-transform duration-700">
                                                <DollarSign size={60} className="text-emerald-600" />
                                            </div>
                                            <div className="relative">
                                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Total Obligation</p>
                                                <p className="text-3xl font-black text-slate-900">₹{student?.totalFee || 0}</p>
                                            </div>
                                            <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest relative ${(studentPayments.filter(p => p.status === 'Paid').reduce((acc, curr) => acc + (curr.amount || 0), 0) >= (student?.totalFee || 0))
                                                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200'
                                                : 'bg-amber-500 text-white shadow-lg shadow-amber-200'
                                                }`}>
                                                {(studentPayments.filter(p => p.status === 'Paid').reduce((acc, curr) => acc + (curr.amount || 0), 0) >= (student?.totalFee || 0)) ? 'Settled' : 'Pending'}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                                                <p className="text-[9px] font-black text-emerald-600 uppercase mb-1">Received</p>
                                                <p className="text-lg font-black text-emerald-600">
                                                    ₹{studentPayments.filter(p => p.status === 'Paid').reduce((acc, curr) => acc + (curr.amount || 0), 0)}
                                                </p>
                                            </div>
                                            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                                                <p className="text-[9px] font-black text-rose-600 uppercase mb-1">Outstanding</p>
                                                <p className="text-lg font-black text-rose-600">
                                                    ₹{Math.max(0, (student?.totalFee || 0) - studentPayments.filter(p => p.status === 'Paid').reduce((acc, curr) => acc + (curr.amount || 0), 0))}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </DashboardCard>
                            </div>

                            {/* Status Bar / Training Map */}
                            <div className="lg:col-span-12 py-10 border-y border-slate-100">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                                    <div className="flex-1 w-full max-w-2xl">
                                        <div className="flex justify-between items-end mb-4">
                                            <div>
                                                <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em] mb-1">Training Mastery Correlation</h3>
                                                <p className="text-xl font-black text-slate-900 tracking-tight">Level 0{Math.floor((student?.attendance / student?.totalClasses) * 5) || 1} Proficiency Detected</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-black text-indigo-600 tracking-tight">{Math.round((student?.attendance / student?.totalClasses) * 100 || 0)}%</p>
                                                <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Progress</p>
                                            </div>
                                        </div>
                                        <div className="h-4 bg-slate-100 rounded-full overflow-hidden shadow-inner p-1">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${Math.min(100, (student?.attendance / student?.totalClasses) * 100)}%` }}
                                                className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full shadow-lg"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <StatusBadge label="Attendance" value={`${student?.attendance} / ${student?.totalClasses}`} />
                                        <StatusBadge label="Validation" value={student?.isVerified ? "Secured" : "Unverified"} variant={student?.isVerified ? "emerald" : "amber"} />
                                    </div>
                                </div>
                            </div>

                            {/* Lower Intelligence - Vault & History */}
                            <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-16 mt-4">
                                <div>
                                    <h2 className="text-[10px] font-black text-indigo-600 tracking-[0.4em] mb-10 flex items-center gap-3 uppercase">
                                        <FileText size={18} /> Evidence Vault
                                    </h2>
                                    <div className="grid grid-cols-1 gap-8">
                                        {documents.length > 0 ? documents.map((doc, i) => (
                                            <div key={i} className="group overflow-hidden bg-white rounded-[2.5rem] border border-slate-700 shadow-sm hover:shadow-2xl transition-all duration-500">
                                                <div className="p-6 flex items-center gap-6 bg-slate-50/50 border-b border-slate-100">
                                                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm">
                                                        <FileText size={20} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-[9px] font-black text-indigo-600 tracking-widest uppercase mb-0.5">Verified Document Entry</p>
                                                        <p className="text-sm font-black text-slate-900 tracking-tight">{doc.documentType}</p>
                                                    </div>
                                                    <div className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest ${doc.verified ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>
                                                        {doc.verified ? "AUTHENTICATED" : "IN REVIEW"}
                                                    </div>
                                                </div>

                                                {(doc.documentUrl || doc.fileBase64) && (
                                                    <div className="relative aspect-[16/10] m-6 rounded-3xl overflow-hidden border border-slate-200 group-hover:border-indigo-400 transition-colors">
                                                        <img
                                                            src={doc.documentUrl || doc.fileBase64}
                                                            alt={doc.documentType}
                                                            className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 transition-all duration-700 hover:scale-105"
                                                        />
                                                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
                                                            <button
                                                                onClick={() => {
                                                                    setZoomImage(doc.documentUrl || doc.fileBase64);
                                                                    setIsZoomModalOpen(true);
                                                                }}
                                                                className="bg-white text-slate-900 px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl flex items-center gap-3 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500"
                                                            >
                                                                <Eye size={16} /> Magnify Evidence
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )) : (
                                            <div className="p-16 border border-slate-700 border-dashed rounded-[3rem] text-center bg-slate-50/30">
                                                <FileText className="w-16 h-16 text-indigo-200 mx-auto mb-6" />
                                                <p className="text-indigo-600 font-black text-xs uppercase tracking-widest">No evidence files synchronized</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <h2 className="text-[10px] font-black text-indigo-600 tracking-[0.4em] mb-10 flex items-center gap-3 uppercase">
                                        <Award size={18} /> Proficiency Records
                                    </h2>
                                    {drivingTests.length > 0 ? (
                                        <div className="space-y-6">
                                            {drivingTests.map((dt) => (
                                                <div key={dt._id} className="p-8 bg-slate-50 border border-slate-700 rounded-[2.5rem] shadow-sm hover:shadow-lg transition-all">
                                                    <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-200/50">
                                                        <div className="flex items-center gap-3 text-slate-900 font-extrabold text-xs tracking-tight">
                                                            <Calendar size={16} className="text-indigo-600" />
                                                            {new Date(dt.testDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                        </div>
                                                        <span className="text-[9px] font-black text-indigo-400 font-mono tracking-widest">SEQ::{dt._id.slice(-6).toUpperCase()}</span>
                                                    </div>
                                                    <div className="space-y-3">
                                                        {dt.tests.map((test, i) => (
                                                            <div key={i} className="flex justify-between items-center p-5 bg-white rounded-2xl border border-slate-100 shadow-sm group">
                                                                <div className="flex items-center gap-4">
                                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${test.result === 'PASS' ? 'bg-emerald-500' : 'bg-rose-500 shadow-lg shadow-rose-100'}`}>
                                                                        {test.result === 'PASS' ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                                                                    </div>
                                                                    <span className="text-sm font-black text-slate-700 uppercase tracking-[0.1em]">{test.vehicleType}</span>
                                                                </div>
                                                                <span className={`text-[10px] font-black tracking-widest px-3 py-1 rounded-lg ${test.result === 'PASS' ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>
                                                                    {test.result}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="p-16 border border-slate-700 border-dashed rounded-[3rem] text-center bg-slate-50/30">
                                            <Award className="w-16 h-16 text-indigo-200 mx-auto mb-6" />
                                            <p className="text-indigo-600 font-black text-xs uppercase tracking-widest">No proficiency testing records</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* High-Resolution Document Zoom Modal */}
            <AnimatePresence>
                {isZoomModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[120] flex items-center justify-center p-10 bg-slate-900/95 backdrop-blur-2xl"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative max-w-6xl w-full h-full flex flex-col items-center justify-center"
                        >
                            <button
                                onClick={() => setIsZoomModalOpen(false)}
                                className="absolute top-0 right-0 p-5 bg-white/10 hover:bg-white/20 text-white rounded-3xl transition-all z-10 border border-white/10"
                            >
                                <X size={28} />
                            </button>

                            <div className="w-full h-full p-8 flex items-center justify-center">
                                <img
                                    src={zoomImage}
                                    alt="Subject Evidence Dossier"
                                    className="max-w-full max-h-full object-contain rounded-[2rem] shadow-2xl border border-white/10"
                                />
                            </div>

                            <div className="absolute bottom-10 px-8 py-4 bg-white/10 backdrop-blur-xl rounded-full border border-white/5 shadow-2xl">
                                <p className="text-[10px] font-black text-white uppercase tracking-[0.4em] flex items-center gap-4">
                                    <ShieldCheck size={16} className="text-indigo-400" />
                                    Secure Dossier View Protocol • Integrity Verified
                                </p>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function DashboardCard({ title, icon, children, accent = "indigo" }) {
    const accentColors = {
        indigo: "text-indigo-600 bg-indigo-50 border-indigo-100",
        emerald: "text-emerald-600 bg-emerald-50 border-emerald-100"
    };

    return (
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-700 shadow-sm hover:shadow-xl transition-all duration-300">
            <h2 className={`text-[10px] font-black tracking-[0.3em] mb-8 flex items-center gap-3 uppercase ${accentColors[accent].split(' ')[0]}`}>
                <div className={`p-2 rounded-xl bg-white border ${accentColors[accent].split(' ')[2]} shadow-sm`}>
                    {icon}
                </div>
                {title}
            </h2>
            {children}
        </div>
    );
}

function StatusBadge({ label, value, variant = "indigo" }) {
    const variants = {
        indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
        amber: "bg-amber-50 text-amber-600 border-amber-100"
    };

    return (
        <div className={`px-5 py-3 rounded-2xl border flex flex-col items-center min-w-[120px] ${variants[variant]}`}>
            <span className="text-[8px] font-black uppercase tracking-[0.2em] opacity-60 mb-1">{label}</span>
            <span className="text-xs font-black tracking-tight">{value}</span>
        </div>
    );
}

function DetailRow({ icon, label, value }) {
    return (
        <div className="flex items-center gap-5 p-4 rounded-2xl bg-slate-50 border border-slate-100 group hover:bg-white hover:shadow-md transition-all">
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-indigo-600 transition-colors">
                {icon}
            </div>
            <div className="flex-1">
                <p className="text-[9px] font-black text-indigo-600 uppercase tracking-widest mb-0.5">{label}</p>
                <p className="text-xs font-black text-slate-900 tracking-tight">{value || "Cipher Undefined"}</p>
            </div>
        </div>
    );
}

function EditRow({ label, name, value, onChange, type = "text" }) {
    return (
        <div className="flex flex-col gap-2 p-1">
            <label className="text-[9px] font-black text-indigo-600 uppercase tracking-widest ml-1">{label}</label>
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-black text-slate-900 text-sm focus:border-indigo-600 focus:outline-none transition-all shadow-inner"
            />
        </div>
    );
}
