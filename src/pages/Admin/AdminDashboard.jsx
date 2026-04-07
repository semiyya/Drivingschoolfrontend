import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Users,
  UserCheck,
  Calendar,
  CreditCard,
  Car,
  FileText,
  Award,
  ClipboardCheck,
  Mail,
  ChevronRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  UserPlus,
  X,
  Phone,
  MapPin,
  CalendarDays,
  ShieldCheck,
  Eye,
} from "lucide-react";

export default function AdminDashboard() {
  const [pendingDocs, setPendingDocs] = useState(0);
  const [unverifiedStudents, setUnverifiedStudents] = useState([]);
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeInstructors: 0,
    pendingPayments: 0,
    todaySchedules: 0,
    unverifiedStudents: 0,
    pendingInstructors: 0
  });
  const [pendingInstructorsList, setPendingInstructorsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notifLoading, setNotifLoading] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPendingModalOpen, setIsPendingModalOpen] = useState(false);
  const [zoomImage, setZoomImage] = useState(null);
  const [isZoomModalOpen, setIsZoomModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      const [docsRes, statsRes, unverifiedRes, pendingInstructorsRes] = await Promise.all([
        axios.get(`${import.meta.env.VITE_API_URL}documents/pending/all`, { headers }),
        axios.get(`${import.meta.env.VITE_API_URL}admin/stats`, { headers }),
        axios.get(`${import.meta.env.VITE_API_URL}admin/unverified-students`, { headers }),
        axios.get(`${import.meta.env.VITE_API_URL}instructors/pending`, { headers })
      ]);

      setPendingDocs(docsRes.data.length);
      setUnverifiedStudents(unverifiedRes.data);
      setPendingInstructorsList(pendingInstructorsRes.data);
      if (statsRes.data.success) {
        setStats({
          ...statsRes.data.stats,
          pendingInstructors: pendingInstructorsRes.data.length
        });
      }
    } catch (err) {
      console.error("Dashboard Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleVerifyStudent = async (studentId) => {
    try {
      setNotifLoading(true);
      const token = localStorage.getItem("token");
      await axios.put(`${import.meta.env.VITE_API_URL}students/${studentId}/verify-profile`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsModalOpen(false);
      setSelectedStudent(null);
      fetchData();
    } catch (err) {
      console.error("Verification Error:", err);
      alert("Failed to verify student");
    } finally {
      setNotifLoading(false);
    }
  };

  const handleRejectStudent = async (studentId) => {
    if (!window.confirm("Are you sure you want to reject this student registration? This will permanently delete the student account.")) return;
    try {
      setNotifLoading(true);
      const token = localStorage.getItem("token");
      await axios.delete(`${import.meta.env.VITE_API_URL}students/${studentId}/reject`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsModalOpen(false);
      setSelectedStudent(null);
      fetchData();
    } catch (err) {
      console.error("Rejection Error:", err);
      alert("Failed to reject student registration");
    } finally {
      setNotifLoading(false);
    }
  };

  const openReviewModal = (student) => {
    setSelectedStudent(student);
    setIsModalOpen(true);
  };

  const adminCards = [
    { title: "Driving Evaluation", icon: <Award className="w-6 h-6" />, color: "from-fuchsia-600 to-purple-500", link: "/admin/driving-test", desc: "Test results and certifications" },
    { title: "Resource Center", icon: <FileText className="w-6 h-6" />, color: "from-sky-600 to-blue-500", link: "/admin/study-material", desc: "Educational content uploads" },
    { title: "Verifications", icon: <CheckCircle2 className="w-6 h-6" />, color: "from-blue-700 to-indigo-600", link: "/admin/documents", desc: "Pending document approvals", badge: pendingDocs },
    { title: "Communication", icon: <Mail className="w-6 h-6" />, color: "from-orange-600 to-amber-500", link: "/admin/messages", desc: "Student queries and support" }
  ];

  const analyticsCards = [
    { label: "Total Students", value: stats.totalStudents, icon: <Users size={24} />, color: "text-blue-400" },
    { label: "Active Instructors", value: stats.activeInstructors, icon: <UserCheck size={24} />, color: "text-emerald-400" }
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-10">
      {/* Notification Alerts */}
      <AnimatePresence>
        {stats.unverifiedStudents > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 p-5 sm:p-6 lg:p-8 rounded-[2rem] bg-indigo-300 border border-indigo-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 group"
          >
            <div className="flex items-center gap-4 sm:gap-6">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform flex-shrink-0">
                <UserPlus size={24} />
              </div>
              <div>
                <h4 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-tight">Student Access Requests</h4>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                  There are <span className="text-indigo-600 font-black">{stats.unverifiedStudents}</span> new profiles awaiting security clearance.
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsPendingModalOpen(true)}
              className="w-full sm:w-auto px-6 sm:px-8 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all"
            >
              Review Applications
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {stats.pendingInstructors > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 p-5 sm:p-6 lg:p-8 rounded-[2rem] bg-emerald-300 border border-emerald-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 group"
        >
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform flex-shrink-0">
              <UserCheck size={24} />
            </div>
            <div>
              <h4 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-tight">Instructor Onboarding</h4>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Pending applications: <span className="text-emerald-600 font-black">{stats.pendingInstructors}</span> new experts found.
              </p>
            </div>
          </div>
          <Link
            to="/admin/instructors"
            className="w-full sm:w-auto text-center px-6 sm:px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all"
          >
            Enter Portal
          </Link>
        </motion.div>
      )}

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {analyticsCards.map((card, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-6 rounded-[2rem] bg-white border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 group"
          >
            <div className={`w-12 h-12 rounded-2xl bg-slate-50 ${card.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
              {card.icon}
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{card.label}</p>
              <div className="flex items-end gap-3">
                <span className="text-3xl font-black text-slate-900">{loading ? "..." : card.value}</span>
                <span className="text-xs text-emerald-500 font-black mb-1 bg-emerald-50 px-2 py-0.5 rounded-lg flex items-center gap-1">
                  <TrendingUp size={10} /> +4.2%
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase flex items-center gap-3">
          <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
          Operational Modules
        </h2>
      </div>

      {/* Core Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-10">
        {adminCards.map((item, index) => (
          <motion.div
            key={index}
            whileHover={{ y: -8 }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + (index * 0.05) }}
            className="group h-full"
          >
            <Link to={item.link} className="block h-full">
              <div className="relative p-6 rounded-[2rem] bg-white border border-slate-100 h-full shadow-sm hover:shadow-2xl hover:shadow-indigo-100/50 transition-all duration-500 flex flex-col items-center text-center">
                <div className={`w-16 h-16 rounded-[1.5rem] bg-gradient-to-br ${item.color} shadow-lg shadow-indigo-100 flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-all duration-500`}>
                  {item.icon}
                </div>
                {item.badge > 0 && (
                  <div className="absolute top-5 right-5 px-3 py-1 rounded-full bg-rose-50 text-rose-600 text-[10px] font-black border border-rose-100 uppercase tracking-widest animate-pulse">
                    {item.badge} Alert
                  </div>
                )}
                <h3 className="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight mb-2">
                  {item.title}
                </h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed px-2">
                  {item.desc}
                </p>
                <div className="mt-auto pt-6 w-full flex items-center justify-center">
                  <div className="w-9 h-9 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all transform group-hover:rotate-45">
                    <ChevronRight size={16} />
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Student Review Modal */}
      <AnimatePresence>
        {isModalOpen && selectedStudent && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative w-full max-w-2xl bg-white rounded-[2.5rem] sm:rounded-[3rem] overflow-hidden shadow-2xl overflow-y-auto max-h-[90vh] custom-scrollbar"
            >
              <div className="bg-indigo-600 p-6 sm:p-10 flex flex-col sm:flex-row justify-between items-start sm:items-center text-white relative gap-6">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl" />
                <div className="flex items-center gap-4 sm:gap-8 relative">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl bg-white flex items-center justify-center text-indigo-600 font-black text-2xl sm:text-3xl shadow-2xl">
                    {selectedStudent.name ? selectedStudent.name.charAt(0) : "S"}
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-3xl font-black tracking-tight">{selectedStudent.name}</h3>
                    <p className="text-indigo-100 font-bold tracking-widest text-[8px] sm:text-xs uppercase opacity-80 mt-1">Identity Validation Phase</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-4 right-4 sm:static w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white/20 flex items-center justify-center hover:bg-white/30 transition-all border border-white/10"
                >
                  <X size={20} className="sm:size-6" />
                </button>
              </div>

              <div className="p-6 sm:p-10 space-y-8 sm:space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                  <ModalInfoRow icon={<CalendarDays className="text-indigo-600" size={18} />} label="Security DOB" value={new Date(selectedStudent.dob).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} />
                  <ModalInfoRow icon={<Phone className="text-indigo-600" size={18} />} label="Encrypted Terminal" value={selectedStudent.phone || "No entry recorded"} />
                  <div className="md:col-span-2">
                    <ModalInfoRow icon={<MapPin className="text-indigo-600" size={18} />} label="Physical Hub Location" value={selectedStudent.address} />
                  </div>
                </div>

                <div className="p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] bg-slate-50 border border-slate-100">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-4 sm:mb-6 flex items-center gap-2">
                    <ShieldCheck size={14} className="text-indigo-600" /> Authorized Scopes
                  </h4>
                  <div className="flex flex-wrap gap-2 sm:gap-3">
                    {selectedStudent.licenseType?.map((type, id) => (
                      <span key={id} className="px-4 sm:px-5 py-2 rounded-xl bg-white border border-indigo-100 text-indigo-600 text-[9px] sm:text-[10px] font-black uppercase tracking-widest shadow-sm">
                        {type}
                      </span>
                    ))}
                  </div>
                </div>

                {selectedStudent.documents?.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-4 sm:mb-6 flex items-center gap-2">
                      <FileText size={14} className="text-indigo-600" /> Evidence Logs
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                      {selectedStudent.documents.map((doc, idx) => (
                        <div key={idx} className="group relative rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden border border-slate-200 bg-slate-50 transition-all hover:shadow-xl">
                          <div className="p-3 sm:p-4 flex items-center justify-between border-b border-slate-100">
                            <p className="text-[9px] sm:text-[10px] font-black text-indigo-600 uppercase tracking-widest">{doc.documentName}</p>
                            <button onClick={() => { setZoomImage(doc.fileBase64); setIsZoomModalOpen(true); }} className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-colors">
                              <Eye size={12} className="sm:size-3.5" />
                            </button>
                          </div>
                          <img src={doc.fileBase64} alt={doc.documentName} className="w-full h-32 sm:h-40 object-cover grayscale-[40%] group-hover:grayscale-0 transition-all duration-500" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-6 flex flex-col sm:flex-row gap-4">
                  <button onClick={() => setIsModalOpen(false)} className="flex-1 py-4 rounded-2xl bg-slate-100 text-slate-600 text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-all">
                    Hold Application
                  </button>
                  <button onClick={() => handleRejectStudent(selectedStudent._id)} disabled={notifLoading} className="flex-1 py-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-black uppercase tracking-widest hover:bg-rose-100 transition-all disabled:opacity-50">
                    {notifLoading ? "Processing" : "Decline Entry"}
                  </button>
                  <button onClick={() => handleVerifyStudent(selectedStudent._id)} disabled={notifLoading} className="flex-[1.5] py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-indigo-200">
                    {notifLoading ? "Updating..." : "Authorize Access ✅"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Pending Verifications Modal */}
      <AnimatePresence>
        {isPendingModalOpen && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPendingModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative w-full max-w-4xl bg-white rounded-[2.5rem] sm:rounded-[3rem] overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
            >
              <div className="p-6 sm:p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                    <div className="p-2 sm:p-3 bg-indigo-600 rounded-xl sm:rounded-2xl text-white shadow-lg">
                      <UserPlus size={20} className="sm:size-6" />
                    </div>
                    Gateway Verifications
                  </h3>
                  <p className="text-slate-500 text-[10px] sm:text-sm font-medium mt-1">Validation protocol for incoming user dossiers</p>
                </div>
                <button onClick={() => setIsPendingModalOpen(false)} className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-100 text-slate-400 hover:text-slate-900 transition-all flex items-center justify-center">
                  <X size={20} className="sm:size-6" />
                </button>
              </div>

              <div className="p-5 sm:p-10 overflow-y-auto custom-scrollbar flex-1 bg-white">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                  {unverifiedStudents.length > 0 ? unverifiedStudents.map((student) => (
                    <motion.div
                      key={student._id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 hover:border-indigo-300 transition-all group relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 blur-3xl rounded-full" />
                      <div className="flex items-center gap-6 mb-8 relative">
                        <div className="w-16 h-16 rounded-3xl bg-white border border-slate-200 flex items-center justify-center text-indigo-600 font-black text-2xl shadow-sm">
                          {student.name ? student.name.charAt(0) : "S"}
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="font-extrabold text-slate-900 text-lg truncate tracking-tight">{student.name}</h4>
                          <p className="text-xs text-slate-500 font-bold tracking-wide truncate">{student.userId?.email}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="p-4 rounded-2xl bg-white border border-slate-100">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Transmission</p>
                          <p className="text-xs font-black text-slate-800">{new Date(student.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-white border border-slate-100">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Capabilities</p>
                          <p className="text-xs font-black text-indigo-600 truncate">{student.licenseType?.join(", ")}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => openReviewModal(student)}
                        className="w-full py-4 rounded-2xl bg-white hover:bg-indigo-600 text-indigo-600 hover:text-white text-[10px] font-black uppercase tracking-[0.25em] transition-all border border-indigo-100 hover:border-indigo-600 shadow-sm hover:shadow-xl hover:shadow-indigo-200 duration-300"
                      >
                        Execute Validation
                      </button>
                    </motion.div>
                  )) : (
                    <div className="md:col-span-2 py-20 text-center">
                      <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mx-auto mb-6">
                        <CheckCircle2 size={40} />
                      </div>
                      <h4 className="text-lg font-black text-slate-900">Protocol Clear</h4>
                      <p className="text-slate-500 font-medium">No pending user synchronizations in current cache.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-8 bg-slate-50 border-t border-slate-100 text-center">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">
                  System Cache Integrity: 100% • {unverifiedStudents.length} Profiles Pending
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Document Zoom Modal */}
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
                  alt="Dossier Evidence"
                  className="max-w-full max-h-full object-contain rounded-[2rem] shadow-2xl border border-white/10"
                />
              </div>
              <div className="absolute bottom-10 px-8 py-4 bg-white/10 backdrop-blur-xl rounded-full border border-white/5 shadow-2xl">
                <p className="text-[10px] font-black text-white uppercase tracking-[0.4em] flex items-center gap-4">
                  <ShieldCheck size={16} className="text-indigo-400" />
                  Security Protocol: Visual Evidence Validation
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{
        __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}} />
    </div>
  );
}

function ModalInfoRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-5 p-4 rounded-2xl bg-slate-50 border border-slate-100">
      <div className="w-12 h-12 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
        {icon}
      </div>
      <div>
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
        <p className="text-sm font-black text-slate-900 tracking-tight">{value}</p>
      </div>
    </div>
  );
}
