import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../../components/Navbar";
import {
    User,
    Phone,
    MapPin,
    Calendar,
    IdCard,
    Activity,
    ShieldCheck,
    Award,
    Clock,
    CheckCircle2,
    XCircle,
    FileText,
    Eye,
    Edit2,
    Save,
    X
} from "lucide-react";

export default function Profile() {
    const [profile, setProfile] = useState(null);
    const [drivingTests, setDrivingTests] = useState([]);
    const [eligibility, setEligibility] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Edit states
    const [isEditing, setIsEditing] = useState(false);
    const [editedProfile, setEditedProfile] = useState({});
    const [updateLoading, setUpdateLoading] = useState(false);

    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    setError("Please log in to view your profile.");
                    setLoading(false);
                    return;
                }

                const headers = { Authorization: `Bearer ${token}` };

                // 1. Fetch Basic Profile
                const profileRes = await axios.get(
                    `${import.meta.env.VITE_API_URL}my-profile`,
                    { headers }
                );
                const profileData = profileRes.data;
                setProfile(profileData);
                setEditedProfile({
                    name: profileData.name,
                    phone: profileData.phone,
                    address: profileData.address,
                    dob: profileData.dob ? profileData.dob.split('T')[0] : "",
                    documents: profileData.documents || []
                });

                const studentId = profileData._id;

                // 2. Fetch Driving Tests
                try {
                    const testRes = await axios.get(
                        `${import.meta.env.VITE_API_URL}driving-test/${studentId}`,
                        { headers }
                    );
                    setDrivingTests(testRes.data);
                } catch (testErr) {
                    console.log("No driving tests found for this student");
                }

                // 3. Fetch Eligibility
                try {
                    const eligRes = await axios.get(
                        `${import.meta.env.VITE_API_URL}license-eligibility/${studentId}`,
                        { headers }
                    );
                    setEligibility(eligRes.data);
                } catch (eligErr) {
                    console.log("Eligibility info not available");
                }

                setLoading(false);
            } catch (err) {
                console.error("Error fetching profile:", err);
                setError(err.response?.data?.message || "Failed to load profile");
                setLoading(false);
            }
        };

        fetchProfileData();
    }, []);

    const handleUpdateProfile = async () => {
        try {
            setUpdateLoading(true);
            const token = localStorage.getItem("token");
            const headers = { Authorization: `Bearer ${token}` };

            const response = await axios.put(
                `${import.meta.env.VITE_API_URL}my-profile`,
                editedProfile,
                { headers }
            );

            if (response.data.success) {
                setProfile(response.data.student);
                setIsEditing(false);
                alert("Profile updated successfully!");
            }
        } catch (err) {
            console.error("Error updating profile:", err);
            alert(err.response?.data?.message || "Failed to update profile");
        } finally {
            setUpdateLoading(false);
        }
    };

    const handleDocumentChange = (index, file) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            const newDocs = [...editedProfile.documents];
            newDocs[index] = { ...newDocs[index], fileBase64: reader.result };
            setEditedProfile({ ...editedProfile, documents: newDocs });
        };
        reader.readAsDataURL(file);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-150 flex flex-col justify-center items-center">
                <Navbar />
                <motion.div
                    animate={{ scale: [1, 1.2, 1], rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full shadow-lg"
                />
                <p className="mt-6 text-indigo-700 font-extrabold tracking-widest text-sm uppercase">Accessing Student Portal...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-150 flex flex-col items-center justify-center p-6">
                <Navbar />
                <div className="bg-white/80 backdrop-blur-md p-8 rounded-[2rem] shadow-2xl border border-red-100 max-w-md w-full text-center">
                    <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-black text-gray-800 mb-2">Access Denied</h2>
                    <p className="text-gray-700 mb-6">{error}</p>
                    <button onClick={() => window.location.href = "/"} className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition">
                        Return to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-250 pb-20">
            <Navbar /><br /><br />

            <div className="max-w-4xl mx-auto px-6 py-8 mt-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between mb-8"
                >
                    <div className="flex items-center gap-2 text-indigo-700 font-black text-sm tracking-widest">
                        <Activity size={16} />
                        MY PROFILE
                    </div>
                    <div className="flex items-center gap-4">
                        {!isEditing ? (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-xs shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all hover:-translate-y-1 active:translate-y-0"
                            >
                                <Edit2 size={14} />
                                EDIT PROFILE
                            </button>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setIsEditing(false)}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-white text-gray-600 border border-gray-200 rounded-xl font-bold text-xs shadow-sm hover:bg-gray-50 transition-all"
                                >
                                    <X size={14} />
                                    CANCEL
                                </button>
                                <button
                                    onClick={handleUpdateProfile}
                                    disabled={updateLoading}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-xs shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all hover:-translate-y-1 active:translate-y-0 disabled:opacity-50"
                                >
                                    <Save size={14} />
                                    {updateLoading ? "SAVING..." : "SAVE CHANGES"}
                                </button>
                            </div>
                        )}
                        <div className="flex items-center gap-2 px-4 py-2 bg-white/40 backdrop-blur-md rounded-xl border border-white/20 shadow-sm">
                            <ShieldCheck size={14} className="text-indigo-600" />
                            <span className="text-xs font-black text-indigo-700 tracking-widest">Secured Access</span>
                        </div>
                    </div>
                </motion.div>

                <AnimatePresence>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white/95 backdrop-blur-md rounded-[2.5rem] shadow-2xl border border-white/20 overflow-hidden"
                    >
                        {/* Profile Header */}
                        <div className="bg-indigo-600 p-10 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
                            <div className="relative flex items-center gap-8">
                                <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-900/40">
                                    <User size={48} className="text-indigo-600" />
                                </div>
                                <div className="flex-1">
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={editedProfile.name}
                                            onChange={(e) => setEditedProfile({ ...editedProfile, name: e.target.value })}
                                            className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-3xl font-extrabold text-white w-full focus:outline-none focus:ring-2 ring-white/30"
                                            placeholder="Enter full name"
                                        />
                                    ) : (
                                        <h2 className="text-4xl font-extrabold tracking-tight">{profile?.name}</h2>
                                    )}
                                    <div className="flex items-center gap-4 mt-3 text-indigo-100/80 font-bold text-sm tracking-wide">
                                        <div className="flex items-center gap-2">
                                            <IdCard size={14} />
                                            <span>REF::{profile?._id?.slice(-6).toUpperCase()}</span>
                                        </div>
                                        <div className="w-1.5 h-1.5 bg-white/30 rounded-full" />
                                        <span>STUDENT PORTAL VIEW</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-10 grid grid-cols-1 lg:grid-cols-2 gap-10">
                            {/* Personal Info Matrix */}
                            <div className="space-y-8">
                                <div>
                                    <h2 className="text-base font-extrabold text-indigo-600 tracking-[0.25em] mb-8 flex items-center gap-3 uppercase">
                                        <ShieldCheck size={20} /> Personal Intelligence
                                    </h2>
                                    <div className="space-y-4">
                                        <DetailRow
                                            icon={<Phone size={14} />}
                                            label="Communications"
                                            value={profile?.phone}
                                            isEditing={isEditing}
                                            editType="tel"
                                            editValue={editedProfile.phone}
                                            onEdit={(val) => setEditedProfile({ ...editedProfile, phone: val })}
                                        />
                                        <DetailRow
                                            icon={<FileText size={14} />}
                                            label="Identity Email"
                                            value={profile?.email}
                                            isEditing={false} // Email typically not editable
                                        />
                                        <DetailRow
                                            icon={<Calendar size={14} />}
                                            label="Identity Date"
                                            value={profile?.dob ? new Date(profile.dob).toLocaleDateString('en-GB') : "N/A"}
                                            isEditing={isEditing}
                                            editType="date"
                                            editValue={editedProfile.dob}
                                            onEdit={(val) => setEditedProfile({ ...editedProfile, dob: val })}
                                        />
                                        <DetailRow
                                            icon={<MapPin size={14} />}
                                            label="Location Hub"
                                            value={profile?.address}
                                            isEditing={isEditing}
                                            editType="textarea"
                                            editValue={editedProfile.address}
                                            onEdit={(val) => setEditedProfile({ ...editedProfile, address: val })}
                                        />
                                        <DetailRow icon={<Award size={14} />} label="License Scope" value={profile?.licenseType?.join(", ")} />
                                        <DetailRow icon={<Clock size={14} />} label="Account Integrity" value={profile?.isVerified ? "VERIFIED ✅" : "PENDING ⏳"} />
                                    </div>
                                </div>

                                {/* Training Protocol Tracker */}
                                <div className="bg-gray-50/50 p-8 rounded-[2.5rem] border border-gray-100 shadow-inner">
                                    <div className="flex justify-between items-center mb-8">
                                        <h2 className="text-base font-extrabold text-indigo-600 tracking-[0.25em] flex items-center gap-3 uppercase">
                                            <Activity size={20} /> Training protocol
                                        </h2>
                                        <span className={`text-xs font-extrabold px-6 py-2 rounded-full tracking-widest uppercase ${profile?.progressStatus === 'Completed' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'}`}>
                                            {profile?.progressStatus}
                                        </span>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm text-center">
                                                <p className="text-xs font-black text-gray-500 tracking-widest mb-1 uppercase">Attendance</p>
                                                <p className="font-black text-gray-900 text-xl">{profile?.attendance} / {profile?.totalClasses}</p>
                                            </div>
                                            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm text-center">
                                                <p className="text-xs font-black text-gray-500 tracking-widest mb-1 uppercase">Eligibility</p>
                                                <div className="flex items-center justify-center gap-2">
                                                    {eligibility?.eligibleForLicense ? <CheckCircle2 size={16} className="text-emerald-500" /> : <XCircle size={16} className="text-amber-500" />}
                                                    <span className={`text-sm font-black ${eligibility?.eligibleForLicense ? 'text-emerald-600' : 'text-amber-600'}`}>
                                                        {eligibility?.eligibleForLicense ? "APPROVED" : "PENDING"}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex justify-between items-end">
                                                <span className="text-xs font-black text-gray-500 tracking-widest">Mastery Level</span>
                                                <span className="text-sm font-black text-indigo-600">{Math.round(((profile?.attendance || 0) / (profile?.totalClasses || 1)) * 100)}%</span>
                                            </div>
                                            <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden shadow-inner">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${Math.min(100, ((profile?.attendance || 0) / (profile?.totalClasses || 1)) * 100)}%` }}
                                                    className="h-full bg-indigo-600 rounded-full shadow-[0_0_15px_rgba(79,70,229,0.3)]"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Secondary Data Sections */}
                            <div className="space-y-12">
                                {/* Documentation Vault */}
                                <div>
                                    <h2 className="text-base font-extrabold text-indigo-600 tracking-[0.25em] mb-8 flex items-center gap-3 uppercase">
                                        <FileText size={20} /> Documentation Vault
                                    </h2>
                                    <div className="grid grid-cols-1 gap-6">
                                        {profile?.documents && profile.documents.length > 0 ? profile.documents.map((doc, i) => (
                                            <div key={i} className="group overflow-hidden bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all flex flex-col">
                                                <div className="p-5 flex items-center gap-4 bg-gray-50/50">
                                                    <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                                                        <FileText size={18} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-[10px] font-black text-gray-500 tracking-widest uppercase">Verified {doc.documentName || "Material"}</p>
                                                        <p className="text-sm font-black text-gray-800">Reference Dossier</p>
                                                    </div>
                                                    <div className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest ${doc.verified ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                                                        {doc.verified ? "VERIFIED" : "PENDING"}
                                                    </div>
                                                </div>

                                                <div className="px-5 pb-5">
                                                    {isEditing ? (
                                                        <div className="space-y-3">
                                                            <div className="relative aspect-video rounded-2xl overflow-hidden border border-gray-100">
                                                                <img
                                                                    src={editedProfile.documents[i]?.fileBase64 || doc.fileBase64}
                                                                    alt={doc.documentName}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            </div>
                                                            <input
                                                                type="file"
                                                                accept="image/*"
                                                                onChange={(e) => handleDocumentChange(i, e.target.files[0])}
                                                                className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                                            />
                                                        </div>
                                                    ) : (
                                                        doc.fileBase64 && (
                                                            <div className="relative aspect-video rounded-2xl overflow-hidden border border-gray-100 group-hover:border-indigo-200 transition-colors">
                                                                <img
                                                                    src={doc.fileBase64}
                                                                    alt={doc.documentName}
                                                                    className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-500"
                                                                />
                                                                <div className="absolute inset-0 bg-indigo-900/0 group-hover:bg-indigo-900/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                                                                    <button
                                                                        onClick={() => window.open(doc.fileBase64, '_blank')}
                                                                        className="bg-white text-indigo-600 px-4 py-2 rounded-xl font-black text-xs shadow-2xl flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-all"
                                                                    >
                                                                        <Eye size={14} /> Full Resolution
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="p-12 border-2 border-dashed border-gray-100 rounded-[2rem] text-center bg-gray-50/30">
                                                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                                <p className="text-gray-500 font-bold text-sm">No identification documents found in current scope</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Evaluation History */}
                                <div>
                                    <h2 className="text-base font-extrabold text-indigo-600 tracking-[0.25em] mb-8 flex items-center gap-3 uppercase">
                                        <Award size={20} /> Evaluation History
                                    </h2>
                                    {drivingTests.length > 0 ? (
                                        <div className="space-y-4">
                                            {drivingTests.map((dt) => (
                                                <div key={dt._id} className="p-6 bg-white border border-indigo-50 rounded-3xl shadow-sm">
                                                    <div className="flex justify-between items-center mb-4">
                                                        <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs tracking-tight">
                                                            <Calendar size={14} />
                                                            {new Date(dt.testDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                        </div>
                                                        <span className="text-xs font-black text-gray-500 font-mono">Status::{dt.status}</span>
                                                    </div>
                                                    <div className="space-y-2">
                                                        {dt.tests.map((test, i) => (
                                                            <div key={i} className="flex justify-between items-center p-3 bg-gray-50/50 rounded-2xl border border-gray-50">
                                                                <span className="text-xs font-black text-gray-600 tracking-widest">{test.vehicleType}</span>
                                                                <div className="flex items-center gap-2">
                                                                    {test.result === "PASS" ? <CheckCircle2 size={12} className="text-emerald-500" /> : <XCircle size={12} className="text-rose-500" />}
                                                                    <span className={`text-xs font-black ${test.result === 'PASS' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                                        {test.result}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="p-8 border-2 border-dashed border-gray-200 rounded-3xl text-center">
                                            <p className="text-gray-500 font-bold text-sm italic">No evaluation logs found</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}

function DetailRow({ icon, label, value, isEditing, editType, editValue, onEdit }) {
    return (
        <div className="flex items-center gap-4 py-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                {icon}
            </div>
            <div className="flex-1">
                <p className="text-xs font-black text-gray-500 tracking-widest uppercase">{label}</p>
                {isEditing && onEdit ? (
                    editType === "textarea" ? (
                        <textarea
                            value={editValue}
                            onChange={(e) => onEdit(e.target.value)}
                            className="w-full mt-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-black text-gray-800 focus:outline-none focus:ring-1 ring-indigo-400"
                            rows={3}
                        />
                    ) : (
                        <input
                            type={editType || "text"}
                            value={editValue}
                            onChange={(e) => onEdit(e.target.value)}
                            className="w-full mt-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-black text-gray-800 focus:outline-none focus:ring-1 ring-indigo-400"
                        />
                    )
                ) : (
                    <p className="text-sm font-black text-gray-800 tracking-tight">{value || "N/A"}</p>
                )}
            </div>
        </div>
    );
}

