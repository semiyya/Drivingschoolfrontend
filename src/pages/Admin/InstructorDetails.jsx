import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function InstructorDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [instructor, setInstructor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState({});

    useEffect(() => {
        const fetchInstructor = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await axios.get(`${import.meta.env.VITE_API_URL}instructors/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setInstructor(response.data);
                setFormData(response.data);
            } catch (err) {
                setError("Failed to load instructor details");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchInstructor();
    }, [id]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            const response = await axios.put(`${import.meta.env.VITE_API_URL}instructors/${id}`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setInstructor(response.data.instructor);
            setEditMode(false);
            alert("Instructor updated successfully!");
        } catch (err) {
            console.error(err);
            alert("Failed to update instructor");
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        </div>
    );

    if (error) return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-4xl mx-auto bg-red-50 border-l-4 border-red-500 p-6 rounded-r-xl shadow-md">
                <p className="text-red-700 font-bold">{error}</p>
                <button onClick={() => navigate(-1)} className="mt-4 text-indigo-600 hover:underline">Go Back</button>
            </div>
        </div>
    );

    return (
        <>
            <div className="min-h-screen bg-gray-105 p-8 mt-0">
                <div className="max-w-4xl mx-auto">
                    <button
                        onClick={() => navigate("/admin/instructors")}
                        className="mb-6 flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-semibold transition"
                    >
                        ← Back to Instructors
                    </button>

                    <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                        <div className="bg-indigo-600 p-10 text-white relative">
                            <div className="flex justify-between items-end">
                                <div>
                                    <h1 className="text-4xl font-extrabold mb-2">{instructor.name}</h1>
                                    <p className="text-indigo-100 flex items-center gap-2 opacity-90">
                                        <span className="text-xl">🎓</span> Professional Instructor Profile
                                    </p>
                                </div>
                                {!editMode && (
                                    <button
                                        onClick={() => setEditMode(true)}
                                        className="bg-white/20 hover:bg-white/30 backdrop-blur-md text-blue-900 px-6 py-2.5 rounded-xl font-bold transition border border-white/30"
                                    >
                                        Edit Profile 🖊
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="p-10">
                            {editMode ? (
                                <form onSubmit={handleUpdate} className="space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Phone Number</label>
                                            <input
                                                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl p-4 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-600 outline-none transition-all"
                                                type="text"
                                                value={formData.phone || ""}
                                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Experience (Years)</label>
                                            <input
                                                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl p-4 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-600 outline-none transition-all"
                                                type="number"
                                                value={formData.experience || ""}
                                                onChange={e => setFormData({ ...formData, experience: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">License Number</label>
                                            <input
                                                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl p-4 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-600 outline-none transition-all"
                                                type="text"
                                                value={formData.licenseNumber || ""}
                                                onChange={e => setFormData({ ...formData, licenseNumber: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Availability Status</label>
                                            <select
                                                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl p-4 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-600 outline-none transition-all"
                                                value={formData.isAvailable}
                                                onChange={e => setFormData({ ...formData, isAvailable: e.target.value === "true" })}
                                            >
                                                <option value="true">Available</option>
                                                <option value="false">On Leave / Busy</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 pt-4 border-t border-gray-100">
                                        <button
                                            type="submit"
                                            className="bg-indigo-600 text-green-600 px-8 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-100"
                                        >
                                            Save Changes
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => { setEditMode(false); setFormData(instructor); }}
                                            className="px-8 py-3 rounded-2xl font-bold text-gray-500 hover:bg-gray-100 transition"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-6">
                                        <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                                            <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-xl text-indigo-600">
                                                🆔
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Instructor ID</p>
                                                <p className="font-mono text-gray-700">{instructor._id}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                                            <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-xl text-indigo-600">
                                                📱
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Phone Number</p>
                                                <p className="font-bold text-gray-800 text-lg">{instructor.phone || "Not provided"}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                                            <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-xl text-indigo-600">
                                                📜
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">License Number</p>
                                                <p className="font-bold text-gray-800 text-lg">{instructor.licenseNumber || "N/A"}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100">
                                                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-2">Experience</p>
                                                <p className="text-3xl font-extrabold text-indigo-600">{instructor.experience || 0}</p>
                                                <p className="text-sm text-indigo-500 font-medium">Years</p>
                                            </div>
                                            <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100">
                                                <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-2">Joined</p>
                                                <p className="text-xl font-extrabold text-emerald-600">{new Date(instructor.createdAt).toLocaleDateString()}</p>
                                                <p className="text-sm text-emerald-500 font-medium">Member</p>
                                            </div>
                                        </div>

                                        <div className={`p - 6 rounded - 3xl border ${instructor.isAvailable ? 'bg-green-50 border-green-100' : 'bg-orange-50 border-orange-100'} `}>
                                            <div className="flex items-center gap-3">
                                                <div className={`w - 3 h - 3 rounded - full animate - pulse ${instructor.isAvailable ? 'bg-green-500' : 'bg-orange-500'} `}></div>
                                                <p className={`font - bold ${instructor.isAvailable ? 'text-green-700' : 'text-orange-700'} `}>
                                                    {instructor.isAvailable ? "Currently Available for Assignment" : "Currently Unavailable / On Leave"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
