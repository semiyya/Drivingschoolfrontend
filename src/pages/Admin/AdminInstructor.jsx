import { useState, useEffect } from "react";
import axios from "axios";

export default function AdminInstructor() {
    const [instructors, setInstructors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formError, setFormError] = useState("");
    const [availableUsers, setAvailableUsers] = useState([]);
    const [formData, setFormData] = useState({
        userId: "",
        name: "",
        phone: "",
        experience: "",
        licenseNumber: "",
        license: "",
        about: "",
        image: "",
        trainingCertificate: ""
    });
    const [pendingInstructors, setPendingInstructors] = useState([]);
    const [viewMode, setViewMode] = useState("active"); // "active" or "pending"
    const [selectedInstructor, setSelectedInstructor] = useState(null);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

    const fetchInstructors = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${import.meta.env.VITE_API_URL}instructors`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setInstructors(response.data);
        } catch (err) {
            setError("Failed to load instructors");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchAvailableUsers = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${import.meta.env.VITE_API_URL}available-instructor-users`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAvailableUsers(response.data);
        } catch (err) {
            console.error("Failed to fetch available users", err);
        }
    };

    const fetchPendingInstructors = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${import.meta.env.VITE_API_URL}instructors/pending`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPendingInstructors(response.data);
        } catch (err) {
            console.error("Failed to fetch pending instructors", err);
        }
    };

    useEffect(() => {
        fetchInstructors();
        fetchAvailableUsers();
        fetchPendingInstructors();
    }, []);

    const handleApprove = async (id) => {
        try {
            const token = localStorage.getItem("token");
            await axios.put(`${import.meta.env.VITE_API_URL}instructors/${id}/approve`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchInstructors();
            fetchPendingInstructors();
        } catch (err) {
            setError("Failed to approve instructor");
        }
    };

    const handleReject = async (id) => {
        if (!window.confirm("Are you sure you want to reject this application?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.put(`${import.meta.env.VITE_API_URL}instructors/${id}/reject`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchPendingInstructors();
        } catch (err) {
            setError("Failed to reject instructor");
        }
    };

    const handleAddInstructor = async (e) => {
        e.preventDefault();
        setFormError("");
        try {
            const token = localStorage.getItem("token");
            await axios.post(`${import.meta.env.VITE_API_URL}instructors`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsModalOpen(false);
            setFormData({
                userId: "",
                name: "",
                phone: "",
                experience: "",
                licenseNumber: "",
                license: "",
                about: "",
                image: "",
                trainingCertificate: ""
            });
            fetchInstructors();
            fetchAvailableUsers();
        } catch (err) {
            setFormError(err.response?.data?.msg || "Failed to add instructor");
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this instructor?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${import.meta.env.VITE_API_URL}instructors/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setInstructors(instructors.filter((inst) => inst._id !== id));
            fetchAvailableUsers();
        } catch (err) {
            setError("Failed to delete instructor");
            console.error(err);
        }
    };

    const onUserSelect = (e) => {
        const userId = e.target.value;
        const selectedUser = availableUsers.find(u => u._id === userId);
        setFormData({
            ...formData,
            userId: userId,
            name: selectedUser ? selectedUser.name : ""
        });
    };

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

    return (
        <>
            <div className="min-h-screen bg-gray-105 p-8 mt-0">
                <div className="max-w-7xl mx-auto">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
                                👨‍🏫 Instructors
                            </h1>
                            <div className="flex gap-4 mt-2">
                                <button
                                    onClick={() => setViewMode("active")}
                                    className={`text-sm font-bold pb-1 border-b-2 transition-all ${viewMode === 'active' ? 'text-indigo-600 border-indigo-600' : 'text-gray-500 border-transparent hover:text-gray-700'}`}
                                >
                                    Active List ({instructors.length})
                                </button>
                                <button
                                    onClick={() => setViewMode("pending")}
                                    className={`text-sm font-bold pb-1 border-b-2 transition-all ${viewMode === 'pending' ? 'text-amber-600 border-amber-600' : 'text-gray-500 border-transparent hover:text-gray-700'}`}
                                >
                                    Pending Approvals ({pendingInstructors.length})
                                </button>
                            </div>
                        </div>
                        <button
                            onClick={() => {
                                setIsModalOpen(true);
                                fetchAvailableUsers();
                            }}
                            className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white py-2 px-4 rounded-lg text-xs font-semibold shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transform hover:-translate-y-0.5 transition-all duration-200"
                        >
                            <span>Register New Manual </span>
                            <span className="text-xl">+</span>
                        </button>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                            <p className="mt-6 text-gray-600 font-medium">Loading...</p>
                        </div>
                    ) : error ? (
                        <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-xl shadow-md">
                            <div className="flex items-center">
                                <div className="text-red-500 text-2xl mr-4">⚠️</div>
                                <div>
                                    <h3 className="text-red-800 font-bold text-lg">Error</h3>
                                    <p className="text-red-700">{error}</p>
                                </div>
                            </div>
                        </div>
                    ) : viewMode === "active" ? (
                        instructors.length === 0 ? (
                            <div className="bg-white p-16 rounded-3xl shadow-xl border border-gray-100 text-center max-w-2xl mx-auto">
                                <div className="text-7xl mb-6 text-gray-200">📭</div>
                                <h2 className="text-2xl font-bold text-gray-800 mb-2">No Instructors Found</h2>
                                <p className="text-gray-500 mb-8 leading-relaxed">
                                    You haven't added any instructor profiles yet. Start by onboarding a registered instructor user.
                                </p>
                                <button
                                    onClick={() => setIsModalOpen(true)}
                                    className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition shadow-lg shadow-indigo-100"
                                >
                                    Add Your First Instructor
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {instructors.map((instructor) => (
                                    <div key={instructor._id} className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden group">
                                        <div className="h-3 bg-indigo-600"></div>
                                        <div className="p-8">
                                            <div className="flex justify-between items-start mb-6">
                                                {instructor.image ? (
                                                    <img src={instructor.image} alt={instructor.name} className="w-16 h-16 rounded-2xl object-cover shadow-inner" />
                                                ) : (
                                                    <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center text-3xl font-bold shadow-inner">
                                                        {instructor.name?.charAt(0) || "I"}
                                                    </div>
                                                )}
                                                <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${instructor.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    {instructor.isAvailable ? "Available ⏺" : "Busy/Leave"}
                                                </span>
                                            </div>

                                            <h3 className="text-2xl font-bold text-gray-900 mb-1 group-hover:text-indigo-600 transition">
                                                {instructor.name || "Unnamed Instructor"}
                                            </h3>
                                            <p className="text-gray-500 font-medium mb-4 flex items-center gap-2">
                                                <span>📱</span> {instructor.phone || "No phone provided"}
                                            </p>

                                            <div className="grid grid-cols-2 gap-4 mb-8">
                                                <div className="bg-gray-50 p-3 rounded-2xl">
                                                    <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Status</p>
                                                    <p className={`text-lg font-bold ${instructor.isAvailable ? 'text-green-600' : 'text-red-600'}`}>
                                                        {instructor.isAvailable ? 'Available' : 'On Leave'}
                                                    </p>
                                                </div>
                                                <div className="bg-gray-50 p-3 rounded-2xl">
                                                    <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Exp.</p>
                                                    <p className="text-lg font-bold text-gray-800">{instructor.experience || 0} Years</p>
                                                </div>
                                            </div>

                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => {
                                                        setSelectedInstructor(instructor);
                                                        setIsDetailsModalOpen(true);
                                                    }}
                                                    className="flex-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white py-3 rounded-xl font-bold transition-all text-center border border-indigo-100"
                                                >
                                                    View Details
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(instructor._id)}
                                                    className="w-12 h-12 flex items-center justify-center bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all border border-red-100"
                                                    title="Delete Instructor"
                                                >
                                                    <span className="text-xl">🗑</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )
                    ) : (
                        pendingInstructors.length === 0 ? (
                            <div className="bg-white p-16 rounded-3xl shadow-xl border border-gray-100 text-center max-w-2xl mx-auto">
                                <div className="text-7xl mb-6 text-gray-200">✨</div>
                                <h2 className="text-2xl font-bold text-gray-800 mb-2">No Pending Applications</h2>
                                <p className="text-gray-500 mb-8 leading-relaxed">
                                    All instructor registrations have been processed. New ones will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {pendingInstructors.map((instructor) => (
                                    <div key={instructor._id} className="bg-white rounded-3xl shadow-lg border border-amber-100 overflow-hidden">
                                        <div className="h-3 bg-amber-500"></div>
                                        <div className="p-8">
                                            <div className="flex justify-between items-start mb-6">
                                                {instructor.image ? (
                                                    <img src={instructor.image} alt={instructor.name} className="w-20 h-20 rounded-2xl object-cover shadow-md" />
                                                ) : (
                                                    <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center text-3xl font-bold">
                                                        {instructor.name?.charAt(0) || "I"}
                                                    </div>
                                                )}
                                                <div className="text-right">
                                                    <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-[10px] font-black uppercase tracking-wider">
                                                        Pending Review
                                                    </span>
                                                    <p className="text-[10px] text-gray-400 mt-2 font-bold uppercase tracking-widest">Applied {new Date(instructor.createdAt).toLocaleDateString()}</p>
                                                </div>
                                            </div>

                                            <h3 className="text-2xl font-bold text-gray-900 mb-1">{instructor.name}</h3>
                                            <p className="text-gray-500 font-medium mb-4 flex items-center gap-2">
                                                <span>📧</span> {instructor.userId?.email || "No email"}
                                            </p>

                                            <div className="grid grid-cols-2 gap-4 mb-6">
                                                <div className="bg-gray-50 p-3 rounded-2xl">
                                                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Experience</p>
                                                    <p className="text-base font-bold text-gray-800">{instructor.experience} Years</p>
                                                </div>
                                                <div className="bg-gray-50 p-3 rounded-2xl">
                                                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">License No.</p>
                                                    <p className="text-base font-bold text-gray-800">{instructor.licenseNumber}</p>
                                                </div>
                                            </div>

                                            <div className="bg-gray-50 p-4 rounded-2xl mb-6">
                                                <p className="text-[10px] text-gray-400 uppercase font-bold mb-2">About / Motivation</p>
                                                <p className="text-sm text-gray-600 leading-relaxed italic">"{instructor.about}"</p>
                                            </div>

                                            <div className="flex gap-4">
                                                <button
                                                    onClick={() => handleReject(instructor._id)}
                                                    className="flex-1 py-3 px-4 rounded-xl font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-all border border-red-100"
                                                >
                                                    Reject
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setSelectedInstructor(instructor);
                                                        setIsDetailsModalOpen(true);
                                                    }}
                                                    className="flex-1 py-3 px-4 rounded-xl font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-all border border-indigo-100"
                                                >
                                                    View Details 📄
                                                </button>
                                                <button
                                                    onClick={() => handleApprove(instructor._id)}
                                                    className="flex-2 py-3 px-6 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-all"
                                                >
                                                    Approve & Activate ✅
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )
                    )}
                </div>
            </div >

            {/* Add Instructor Modal */}
            {
                isModalOpen && (
                    <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                            <div className="p-8 border-b flex justify-between items-center bg-gray-50">
                                <div>
                                    <h2 className="text-2xl font-extrabold text-gray-900">Add Registered Instructor</h2>
                                    <p className="text-sm text-gray-500 mt-1">Create a profile for an existing instructor account.</p>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-3xl transition">&times;</button>
                            </div>

                            <form onSubmit={handleAddInstructor} className="p-8 space-y-6 overflow-y-auto">
                                {formError && (
                                    <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-lg text-sm font-medium">
                                        {formError}
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-widest">Select Registered User</label>
                                    <select
                                        className="block w-full border-2 border-gray-100 rounded-xl bg-gray-50 p-4 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all outline-none"
                                        required
                                        value={formData.userId}
                                        onChange={onUserSelect}
                                    >
                                        <option value="">-- Choose a registered instructor user --</option>
                                        {availableUsers.map(user => (
                                            <option key={user._id} value={user._id}>
                                                {user.name} ({user.email})
                                            </option>
                                        ))}
                                    </select>
                                    {availableUsers.length === 0 && (
                                        <p className="mt-2 text-sm text-amber-600 italic font-medium">
                                            No new registered instructors available. Please have the instructor register first.
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-widest">License Number</label>
                                        <input
                                            type="text"
                                            className="block w-full border-2 border-gray-100 rounded-xl bg-gray-50 p-4 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all outline-none"
                                            placeholder="DL-12345678"
                                            value={formData.licenseNumber}
                                            onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-widest">License Type (e.g. LMV Certification)</label>
                                    <input
                                        type="text"
                                        className="block w-full border-2 border-gray-100 rounded-xl bg-gray-50 p-4 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all outline-none"
                                        placeholder="e.g. LMV & HMV Certified"
                                        value={formData.license}
                                        onChange={(e) => setFormData({ ...formData, license: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-sm font-bold text-gray-700 uppercase tracking-widest">About / Bio</label>
                                    <textarea
                                        className="block w-full border-2 border-gray-100 rounded-xl bg-gray-50 p-4 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all outline-none"
                                        placeholder="Enter instructor's background and expertise..."
                                        rows="3"
                                        value={formData.about}
                                        onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-bold text-gray-700 uppercase tracking-widest">Instructor Photo</label>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => handleFileChange(e, "image")}
                                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100 transition-all"
                                        />
                                        {formData.image && (
                                            <div className="mt-4 flex items-center gap-4">
                                                <img src={formData.image} alt="Preview" className="w-16 h-16 object-cover rounded-xl shadow-md border-2 border-indigo-100" />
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
                                                <div className="w-16 h-16 bg-amber-50 rounded-xl flex items-center justify-center text-xl shadow-inner border border-amber-100">📄</div>
                                                <button type="button" onClick={() => setFormData({ ...formData, trainingCertificate: "" })} className="text-red-500 text-xs font-bold hover:underline">Remove</button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex justify-end space-x-4 pt-8 mt-4 border-t border-gray-100">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={!formData.userId}
                                        className={`px-10 py-3 rounded-xl font-bold transition-all shadow-lg ${formData.userId ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                                    >
                                        Create Instructor Profile
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }

            {/* Complete Details View Modal */}
            {
                isDetailsModalOpen && selectedInstructor && (
                    <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-md flex items-center justify-center p-4 z-[60]">
                        <div className="bg-white rounded-[2rem] shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col relative">
                            <div className="absolute top-6 right-6">
                                <button
                                    onClick={() => setIsDetailsModalOpen(false)}
                                    className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-red-50 hover:text-red-500 transition-all text-2xl"
                                >
                                    &times;
                                </button>
                            </div>

                            <div className="p-10 overflow-y-auto custom-scrollbar">
                                <div className="flex flex-col md:flex-row gap-10 mb-10">
                                    <div className="md:w-1/3">
                                        <div className="sticky top-0">
                                            {selectedInstructor.image ? (
                                                <img
                                                    src={selectedInstructor.image}
                                                    alt={selectedInstructor.name}
                                                    className="w-full aspect-square rounded-[2rem] object-cover shadow-2xl border-4 border-white"
                                                />
                                            ) : (
                                                <div className="w-full aspect-square bg-indigo-50 text-indigo-600 rounded-[2rem] flex items-center justify-center text-6xl font-black shadow-inner">
                                                    {selectedInstructor.name?.charAt(0) || "I"}
                                                </div>
                                            )}
                                            <div className="mt-6 flex flex-col gap-3">
                                                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Status</p>
                                                    <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${selectedInstructor.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                                        {selectedInstructor.status}
                                                    </span>
                                                </div>
                                                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Registered On</p>
                                                    <p className="text-sm font-bold text-gray-800">{new Date(selectedInstructor.createdAt).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="md:w-2/3">
                                        <div className="mb-8">
                                            <h2 className="text-4xl font-black text-gray-900 mb-2 leading-tight">{selectedInstructor.name}</h2>
                                            <p className="text-indigo-600 font-bold flex items-center gap-2">
                                                <span>📧</span> {selectedInstructor.userId?.email || "No email available"}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-6 mb-10">
                                            <div className="bg-indigo-50/50 p-5 rounded-3xl border border-indigo-100">
                                                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Experience</p>
                                                <p className="text-2xl font-black text-indigo-900">{selectedInstructor.experience} <span className="text-sm font-bold opacity-60">Years</span></p>
                                            </div>
                                            <div className="bg-emerald-50/50 p-5 rounded-3xl border border-emerald-100">
                                                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2">Phone</p>
                                                <p className="text-lg font-black text-emerald-900">{selectedInstructor.phone}</p>
                                            </div>
                                            <div className="bg-amber-50/50 p-5 rounded-3xl border border-amber-100">
                                                <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-2">License Number</p>
                                                <p className="text-lg font-black text-amber-900">{selectedInstructor.licenseNumber}</p>
                                            </div>
                                            <div className="bg-purple-50/50 p-5 rounded-3xl border border-purple-100">
                                                <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest mb-2">Certifications</p>
                                                <p className="text-sm font-black text-purple-900 leading-tight">{selectedInstructor.license}</p>
                                            </div>
                                        </div>

                                        <div className="mb-10">
                                            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Background & Motivation</h4>
                                            <div className="bg-gray-50 p-8 rounded-[2rem] border border-gray-100 relative">
                                                <span className="absolute top-4 left-4 text-4xl text-gray-200 font-serif">"</span>
                                                <p className="text-gray-700 leading-relaxed font-medium italic relative z-10 italic">
                                                    {selectedInstructor.about}
                                                </p>
                                            </div>
                                        </div>

                                        {selectedInstructor.trainingCertificate && (
                                            <div>
                                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Training Certificate</h4>
                                                <div className="rounded-[2rem] overflow-hidden border-2 border-dashed border-gray-200 p-4 bg-gray-50 group hover:border-indigo-400 transition-all">
                                                    <img
                                                        src={selectedInstructor.trainingCertificate}
                                                        alt="Training Certificate"
                                                        className="w-full h-auto rounded-2xl shadow-lg group-hover:scale-[1.01] transition-transform duration-500"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-4 border-t border-gray-100">
                                    {selectedInstructor.status === 'pending' && (
                                        <>
                                            <button
                                                onClick={() => {
                                                    handleReject(selectedInstructor._id);
                                                    setIsDetailsModalOpen(false);
                                                }}
                                                className="flex-1 py-4 rounded-2xl font-black text-red-600 bg-red-50 hover:bg-red-100 transition-all border border-red-100 uppercase tracking-widest text-xs"
                                            >
                                                Reject Application
                                            </button>
                                            <button
                                                onClick={() => {
                                                    handleApprove(selectedInstructor._id);
                                                    setIsDetailsModalOpen(false);
                                                }}
                                                className="flex-2 py-4 rounded-2xl font-black text-white bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-100 transition-all uppercase tracking-widest text-xs"
                                            >
                                                Approve & Onboard ✅
                                            </button>
                                        </>
                                    )}
                                    {selectedInstructor.status === 'active' && (
                                        <button
                                            onClick={() => setIsDetailsModalOpen(false)}
                                            className="w-full py-4 rounded-2xl font-black text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all uppercase tracking-widest text-xs"
                                        >
                                            Close Details
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }
        </>
    );
}
