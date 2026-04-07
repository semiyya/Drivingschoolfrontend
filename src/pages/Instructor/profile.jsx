import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import Navbar from "../../components/Navbar";

export default function Profile() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Edit Modal State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [formError, setFormError] = useState("");
    const [formData, setFormData] = useState({
        phone: "",
        experience: "",
        about: "",
        image: "",
        trainingCertificate: ""
    });

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem("token");

            if (!token) {
                setError("Please log in to view your profile.");
                setLoading(false);
                return;
            }

            const response = await axios.get(
                `${import.meta.env.VITE_API_URL}my-instructor-profile`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setProfile(response.data);
            setFormData({
                phone: response.data.phone || "",
                experience: response.data.experience || "",
                about: response.data.about || "",
                image: response.data.image || "",
                trainingCertificate: response.data.trainingCertificate || ""
            });
            setLoading(false);
        } catch (err) {
            console.error("Error fetching profile:", err);
            setError(err.response?.data?.msg || "Failed to load profile");
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleFileChange = (e, field) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, [field]: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setUpdating(true);
        setFormError("");
        try {
            const token = localStorage.getItem("token");
            await axios.put(
                `${import.meta.env.VITE_API_URL}my-instructor-profile`,
                formData,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setIsEditModalOpen(false);
            fetchProfile(); // Refresh profile data
        } catch (err) {
            console.error("Error updating profile:", err);
            setFormError(err.response?.data?.msg || "Failed to update profile");
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-900 flex flex-col">
                <Navbar />
                <div className="flex-grow flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-500 mx-auto"></div>
                        <p className="mt-4 text-cyan-400 font-medium">Loading your profile...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-900 flex flex-col">
                <Navbar />
                <div className="flex-grow flex items-center justify-center p-6">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-red-500/10 border border-red-500/50 text-red-400 px-6 py-4 rounded-2xl backdrop-blur-md max-w-md w-full text-center"
                    >
                        <p className="text-xl mb-2">⚠️ Error</p>
                        <p>{error}</p>
                    </motion.div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-230 text-gray-900">
            <Navbar />

            <div className="pt-24 pb-12 px-6">
                <div className="max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10"
                    >
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20">
                                <span className="text-3xl">👤</span>
                            </div>
                            <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                Instructor Profile
                            </h2>
                        </div>
                        <button
                            onClick={() => setIsEditModalOpen(true)}
                            className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all"
                        >
                            ✏️ Edit Profile
                        </button>
                    </motion.div>

                    {/* Status/Overview Cards */}
                    <div className="grid md:grid-cols-2 gap-6 mb-8">
                        <StatCard title="Total Lessons" value="156" icon="🚗" color="indigo" />
                        <StatCard title="Success Rate" value="98%" icon="⭐" color="purple" />
                    </div>

                    <div className="grid gap-8">
                        {/* Profile Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                            className="relative group"
                        >
                            {/* Decorative background glow */}
                            <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-3xl blur opacity-20 group-hover:opacity-30 transition duration-1000 group-hover:duration-200"></div>

                            <div className="relative bg-white/70 backdrop-blur-xl border border-white/50 rounded-3xl p-8 shadow-xl shadow-blue-500/5">
                                <div className="flex flex-col lg:flex-row gap-10 items-start">
                                    <div className="flex flex-col md:flex-row gap-8 items-start flex-grow w-full">
                                        {/* Avatar Placeholder */}
                                        <div className="w-32 h-32 shrink-0 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 border border-white/20 flex items-center justify-center text-5xl text-white shadow-lg overflow-hidden">
                                            {profile?.image ? (
                                                <img src={profile.image} alt="Instructor Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                profile?.userId?.name?.charAt(0) || "I"
                                            )}
                                        </div>

                                        <div className="flex-grow space-y-6 w-full">
                                            <div>
                                                <h3 className="text-3xl font-bold text-gray-800 mb-1">{profile?.userId?.name}</h3>
                                                <p className="text-blue-600 font-medium text-lg">Professional Driving Instructor</p>
                                            </div>

                                            <div className="grid md:grid-cols-2 gap-4 w-full">
                                                <InfoRow icon="📧" label="Email" value={profile?.userId?.email} />
                                                <InfoRow icon="📞" label="Phone" value={profile?.phone} />
                                                <InfoRow icon="🏆" label="Experience" value={`${profile?.experience} Years`} />
                                                <InfoRow icon="🪪" label="License No." value={profile?.licenseNumber} />
                                                <InfoRow icon="👥" label="Max Students per Schedule" value={profile?.maxStudents} />
                                                <InfoRow icon="🗓️" label="Joined" value={new Date(profile?.createdAt || Date.now()).toLocaleDateString()} />
                                            </div>

                                            {profile?.about && (
                                                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
                                                    <p className="text-xs text-gray-400 uppercase font-black tracking-widest mb-2">About / Motivation</p>
                                                    <p className="text-gray-700 font-medium italic">"{profile.about}"</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right Side Certificate Thumbnail (Reduced Size) */}
                                    {profile?.trainingCertificate && (
                                        <div className="lg:w-1/3 shrink-0 flex flex-col pt-4 lg:pt-0 w-full lg:min-w-[200px] lg:border-l lg:border-gray-200 lg:pl-10">
                                            <h4 className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-3 flex items-center gap-2">
                                                <span>📜</span> Training Certificate
                                            </h4>
                                            <div className="rounded-2xl overflow-hidden border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center hover:border-indigo-400 transition-all p-3 shadow-inner">
                                                <img
                                                    src={profile.trainingCertificate}
                                                    alt="Training Certificate"
                                                    className="w-full max-w-[180px] h-auto object-contain rounded-xl hover:scale-[1.02] transition-transform duration-300"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Edit Profile Modal */}
            {isEditModalOpen && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-[2rem] shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <div>
                                <h2 className="text-2xl font-extrabold text-gray-900">Edit Profile</h2>
                                <p className="text-sm text-gray-500 mt-1">Update your professional details and certificates.</p>
                            </div>
                            <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-3xl transition">&times;</button>
                        </div>

                        <form onSubmit={handleUpdateProfile} className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
                            {formError && (
                                <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-lg text-sm font-medium">
                                    {formError}
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-widest">Phone Number</label>
                                    <input
                                        type="text"
                                        className="block w-full border-2 border-gray-100 rounded-xl bg-gray-50 p-4 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all outline-none"
                                        placeholder="+1234567890"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-widest">Experience (Years)</label>
                                    <input
                                        type="number"
                                        className="block w-full border-2 border-gray-100 rounded-xl bg-gray-50 p-4 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all outline-none"
                                        placeholder="e.g. 5"
                                        value={formData.experience}
                                        onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-bold text-gray-700 uppercase tracking-widest">About / Bio</label>
                                <textarea
                                    className="block w-full border-2 border-gray-100 rounded-xl bg-gray-50 p-4 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all outline-none"
                                    placeholder="Brief background and expertise..."
                                    rows="3"
                                    value={formData.about}
                                    onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-widest">Profile Photo</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleFileChange(e, "image")}
                                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100 transition-all"
                                    />
                                    {formData.image && (
                                        <div className="mt-4 flex items-center gap-4">
                                            <img src={formData.image} alt="Preview" className="w-16 h-16 object-cover rounded-xl shadow-md border-2 border-blue-100" />
                                            <button type="button" onClick={() => setFormData({ ...formData, image: "" })} className="text-red-500 text-xs font-bold hover:underline">Remove</button>
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-widest">Training Certificate</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleFileChange(e, "trainingCertificate")}
                                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-amber-50 file:text-amber-600 hover:file:bg-amber-100 transition-all"
                                    />
                                    {formData.trainingCertificate && (
                                        <div className="mt-4 flex items-center gap-4">
                                            <img src={formData.trainingCertificate} alt="Cert Preview" className="w-16 h-16 object-cover rounded-xl shadow-md border-2 border-amber-100" />
                                            <button type="button" onClick={() => setFormData({ ...formData, trainingCertificate: "" })} className="text-red-500 text-xs font-bold hover:underline">Remove</button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end space-x-4 pt-8 mt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={updating}
                                    className="px-10 py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all disabled:opacity-50"
                                >
                                    {updating ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function InfoRow({ icon, label, value }) {
    return (
        <div className="flex flex-col space-y-1 p-4 rounded-xl bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-colors">
            <div className="flex items-center gap-2 text-gray-500 text-xs uppercase font-black tracking-widest">
                <span>{icon}</span>
                <span>{label}</span>
            </div>
            <span className="text-base font-bold text-gray-800">{value || "N/A"}</span>
        </div>
    );
}

function StatCard({ title, value, icon, color }) {
    const colorMap = {
        blue: "from-blue-500/10 to-blue-500/5 border-blue-500/20 text-blue-600 shadow-blue-500/5",
        indigo: "from-indigo-500/10 to-indigo-500/5 border-indigo-500/20 text-indigo-600 shadow-indigo-500/5",
        purple: "from-purple-500/10 to-purple-500/5 border-purple-500/20 text-purple-600 shadow-purple-500/5",
    };

    return (
        <motion.div
            whileHover={{ y: -5 }}
            className={`bg-gradient-to-br ${colorMap[color]} border backdrop-blur-md p-6 rounded-2xl shadow-lg`}
        >
            <div className="flex justify-between items-start mb-4">
                <span className="text-2xl">{icon}</span>
            </div>
            <h4 className="text-gray-500 text-sm font-medium">{title}</h4>
            <p className="text-3xl font-bold mt-1">{value}</p>
        </motion.div>
    );
}
