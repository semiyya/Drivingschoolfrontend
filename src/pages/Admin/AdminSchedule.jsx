import { useState, useEffect } from "react";
import axios from "axios";
import {
    Calendar,
    Clock,
    User,
    Car,
    Trash2,
    Edit,
    ChevronRight,
    Filter,
    CheckCircle2,
    XCircle,
    Info,
    Users
} from "lucide-react";

const VehicleSelector = ({ value, onChange, vehicles }) => {
    const [isOpen, setIsOpen] = useState(false);
    const selected = vehicles.find(v => v._id === value);

    return (
        <div className="relative">
            <div
                className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 cursor-pointer flex items-center justify-between"
                onClick={() => setIsOpen(!isOpen)}
            >
                {selected ? (
                    <div className="flex items-center gap-3">
                        {selected.image ? (
                            <img src={selected.image} alt="vehicle" className="w-8 h-8 rounded-lg object-cover" />
                        ) : (
                            <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500"><Car size={16} /></div>
                        )}
                        <div className="flex flex-col items-start leading-tight">
                            <span className="text-sm">{selected.model} ({selected.type})</span>
                            <span className="text-[10px] text-gray-600 font-mono mt-0.5 bg-gray-200 px-1.5 py-0.5 rounded">{selected.vehicleNumber || "NO PLATE"}</span>
                        </div>
                    </div>
                ) : (
                    <span>Select Vehicle</span>
                )}
                <ChevronRight className={`transition-transform text-gray-400 ${isOpen ? 'rotate-90' : ''}`} size={20} />
            </div>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
                    <div className="absolute z-20 w-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl max-h-60 overflow-y-auto custom-scrollbar">
                        {vehicles.length === 0 && (
                            <div className="p-4 text-center text-sm text-gray-500 font-medium">No vehicles available</div>
                        )}
                        {vehicles.map(v => (
                            <div
                                key={v._id}
                                className="p-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3 border-b border-gray-50 last:border-0"
                                onClick={() => {
                                    onChange(v._id);
                                    setIsOpen(false);
                                }}
                            >
                                {v.image ? (
                                    <img src={v.image} alt="vehicle" className="w-10 h-10 rounded-lg object-cover" />
                                ) : (
                                    <div className="w-10 h-10 bg-gray-100 text-gray-500 rounded-lg flex items-center justify-center"><Car size={20} /></div>
                                )}
                                <div>
                                    <div className="text-sm font-bold text-gray-800">{v.model} <span className="text-xs font-normal text-gray-500">({v.type})</span></div>
                                    <div className="text-xs text-gray-600 font-mono mt-0.5 bg-gray-100 inline-block px-1.5 py-0.5 rounded">{v.vehicleNumber || "NO PLATE"}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default function AdminSchedule() {
    const [schedules, setSchedules] = useState([]);
    const [filteredSchedules, setFilteredSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showTodayOnly, setShowTodayOnly] = useState(false);

    // Dropdown lists
    const [allStudents, setAllStudents] = useState([]);
    const [allInstructors, setAllInstructors] = useState([]);
    const [allVehicles, setAllVehicles] = useState([]);

    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [selectedSchedule, setSelectedSchedule] = useState(null);
    const [createForm, setCreateForm] = useState({
        student: "",
        instructor: "",
        vehicle: "",
        type: "ROAD_PRACTICE",
        date: "",
        startTime: "",
        endTime: "",
        status: "Scheduled"
    });
    const [updateForm, setUpdateForm] = useState({
        student: "",
        instructor: "",
        vehicle: "",
        type: "ROAD_PRACTICE",
        status: "",
        date: "",
        startTime: "",
        endTime: ""
    });

    const fetchSchedules = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${import.meta.env.VITE_API_URL}admin/schedule`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log("Fetched Schedules:", response.data);
            setSchedules(response.data);
            applyFilters(response.data, showTodayOnly);
        } catch (err) {
            const msg = err.response?.data?.message || err.response?.data?.msg || "Failed to load schedule";
            setError(msg);
            console.error("Schedule Fetch Error:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchDropdownData = async () => {
        try {
            const token = localStorage.getItem("token");
            const headers = { Authorization: `Bearer ${token}` };
            const [studentsRes, instructorsRes, vehiclesRes] = await Promise.all([
                axios.get(`${import.meta.env.VITE_API_URL}students`, { headers }),
                axios.get(`${import.meta.env.VITE_API_URL}instructors`, { headers }),
                axios.get(`${import.meta.env.VITE_API_URL}vehicle`, { headers })
            ]);
            setAllStudents(studentsRes.data);
            setAllInstructors(instructorsRes.data);
            setAllVehicles(vehiclesRes.data);
        } catch (err) {
            console.error("Error fetching dropdown data:", err);
        }
    };

    const getFilteredVehiclesForStudent = (studentId, currentVehicleId = null) => {
        if (!studentId) {
            return allVehicles.filter(v => v.status === 'Available' || v._id === currentVehicleId);
        }

        const student = allStudents.find(s => s._id === studentId);
        if (!student || !student.licenseType || student.licenseType.length === 0) {
            return allVehicles.filter(v => v.status === 'Available' || v._id === currentVehicleId);
        }

        const licenses = student.licenseType;
        const hasLMV = licenses.includes("LMV");
        const hasMCWG = licenses.includes("MCWG");
        const hasMCWOG = licenses.includes("MCWOG");

        return allVehicles.filter(v => {
            if (v._id === currentVehicleId) return true;
            if (v.status !== 'Available') return false;

            const modelLower = v.model ? v.model.toLowerCase() : '';
            const isCar = v.type === 'LMV' || modelLower.includes('car');
            const isTvsOldBike = modelLower.includes('tvs old');
            const isScooter = modelLower.includes('scoot') || modelLower.includes('activa') || modelLower.includes('dio');
            const isBike = (v.type === 'Two-wheeler' || modelLower.includes('bike')) && !isTvsOldBike && !isScooter;

            let allowed = false;
            if (hasLMV && isCar) allowed = true;
            if (hasMCWG && (isBike || isTvsOldBike)) allowed = true;
            if (hasMCWOG && (isScooter || isTvsOldBike)) allowed = true;

            // Allow if any matching condition is met (e.g., has both LMV and MCWG)
            return allowed;
        });
    };

    useEffect(() => {
        fetchSchedules();
        fetchDropdownData();
    }, []);

    const applyFilters = (data, todayOnly) => {
        if (todayOnly) {
            const today = new Date().toISOString().split('T')[0];
            const filtered = data.filter(s => s.date === today);
            setFilteredSchedules(filtered);
        } else {
            setFilteredSchedules(data);
        }
    };

    useEffect(() => {
        applyFilters(schedules, showTodayOnly);
    }, [showTodayOnly, schedules]);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this schedule?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${import.meta.env.VITE_API_URL}schedule/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSchedules(schedules.filter(s => s._id !== id));
            alert("Schedule deleted successfully");
        } catch (err) {
            console.error("Delete Error:", err);
            alert("Failed to delete schedule");
        }
    };

    const openUpdateModal = (schedule) => {
        setSelectedSchedule(schedule);
        setUpdateForm({
            student: schedule.student?._id || "",
            instructor: schedule.instructor?._id || "",
            vehicle: schedule.vehicle?._id || "",
            type: schedule.type || "ROAD_PRACTICE",
            status: schedule.status,
            date: schedule.date,
            startTime: schedule.startTime,
            endTime: schedule.endTime
        });
        setIsUpdateModalOpen(true);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            await axios.put(`${import.meta.env.VITE_API_URL}schedule/${selectedSchedule._id}`, updateForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsUpdateModalOpen(false);
            fetchSchedules();
            alert("Schedule updated successfully");
        } catch (err) {
            console.error("Update Error:", err);
            alert(err.response?.data?.message || "Failed to update schedule");
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            await axios.post(`${import.meta.env.VITE_API_URL}schedule`, createForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsCreateModalOpen(false);
            setCreateForm({
                student: "",
                instructor: "",
                vehicle: "",
                type: "ROAD_PRACTICE",
                date: "",
                startTime: "",
                endTime: "",
                status: "Scheduled"
            });
            fetchSchedules();
            alert("Schedule created successfully");
        } catch (err) {
            console.error("Create Error:", err);
            alert(err.response?.data?.message || "Failed to create schedule");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center">
                <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="mt-4 text-gray-500 font-medium tracking-wide">Fetching schedules...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-105 mt-0">

            <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 flex items-center gap-3">
                            <Calendar className="text-blue-600" size={36} />
                            Class Schedules
                        </h1>
                        <p className="text-gray-500 mt-2 font-medium">Manage and track all driving lessons across students and instructors.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100">
                            <button
                                onClick={() => setShowTodayOnly(false)}
                                className={`px-6 py-2.5 rounded-xl font-bold transition-all ${!showTodayOnly ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-500 hover:bg-gray-50'}`}
                            >
                                All
                            </button>
                            <button
                                onClick={() => setShowTodayOnly(true)}
                                className={`px-6 py-2.5 rounded-xl font-bold transition-all ${showTodayOnly ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-500 hover:bg-gray-50'}`}
                            >
                                Today's
                            </button>
                        </div>

                        <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="bg-green-600 text-white px-8 py-3.5 rounded-2xl font-black shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all flex items-center gap-3 active:scale-95"
                        >
                            <span className="text-xl">+</span>
                            New Schedule
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-2xl shadow-sm mb-8 flex items-center gap-4">
                        <XCircle className="text-red-500" size={24} />
                        <span className="text-red-700 font-bold">{error}</span>
                    </div>
                )}

                {filteredSchedules.length === 0 ? (
                    <div className="bg-white p-20 rounded-[2.5rem] shadow-xl border border-gray-100 text-center flex flex-col items-center">
                        <div className="w-24 h-24 bg-blue-50 text-blue-400 rounded-full flex items-center justify-center mb-6">
                            <Info size={48} />
                        </div>
                        <h2 className="text-2xl font-black text-gray-800 mb-2">No Schedules Found</h2>
                        <p className="text-gray-500 max-w-sm">No classes matched your current filter. Try checking different dates or statuses.</p>
                        {showTodayOnly && (
                            <button
                                onClick={() => setShowTodayOnly(false)}
                                className="mt-8 text-blue-600 font-black hover:underline underline-offset-4"
                            >
                                View all schedules
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredSchedules.map((item) => (
                            <div key={item._id} className="bg-white rounded-[2rem] shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden group">
                                <div className={`h-2 ${item.status === 'Completed' ? 'bg-green-500' : item.status === 'Cancelled' ? 'bg-red-500' : 'bg-blue-500'}`}></div>

                                <div className="p-8">
                                    {/* Top Row: Date & Status */}
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex flex-col gap-2">
                                            <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-2xl flex items-center gap-2 font-black text-sm w-fit">
                                                <Calendar size={16} />
                                                {item.date}
                                            </div>
                                            <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest w-fit shadow-sm flex items-center gap-1.5 ${item.type === 'ROAD_PRACTICE' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                                                'bg-emerald-100 text-emerald-700 border border-emerald-200'}`}>
                                                {item.type === 'ROAD_PRACTICE' ? '🛣️ Road Practice' : '🏗️ Ground Practice'}
                                            </div>
                                        </div>
                                        <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest ${item.status === 'Completed' ? 'bg-green-100 text-green-700' :
                                            item.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                                                'bg-blue-100 text-blue-700'
                                            }`}>
                                            {item.status}
                                        </span>
                                    </div>

                                    {/* Time Row */}
                                    <div className="flex items-center gap-3 text-gray-600 mb-6 border-b border-gray-50 pb-4">
                                        <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-blue-600">
                                            <Clock size={20} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Time Slot</p>
                                            <p className="font-black text-gray-900">{item.startTime} — {item.endTime}</p>
                                        </div>
                                    </div>

                                    {/* Participants info */}
                                    <div className="space-y-4 mb-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                                                <User size={20} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-tight">Student</p>
                                                <p className="font-bold text-gray-800">{item.student?.name || item.student?.userId?.name || "N/A"}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                                                <Users size={20} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-tight">Instructor</p>
                                                <p className="font-bold text-gray-800">{item.instructor?.name || item.instructor?.userId?.name || "N/A"}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            {item.vehicle?.image ? (
                                                <img src={item.vehicle.image} alt="Vehicle" className="w-16 h-16 rounded-xl object-cover border border-gray-100 shadow-sm shrink-0" />
                                            ) : (
                                                <div className="w-16 h-16 shrink-0 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center border border-amber-100">
                                                    <Car size={24} />
                                                </div>
                                            )}
                                            <div className="flex flex-col">
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-tight">Vehicle</p>
                                                <p className="font-bold text-gray-800">{item.vehicle?.model || "N/A"} <span className="text-gray-500 font-medium whitespace-nowrap">({item.vehicle?.type})</span></p>

                                                <div className="flex flex-wrap items-center gap-3 mt-1.5">
                                                    <span className="text-[11px] text-gray-600 font-black uppercase tracking-widest bg-gray-100/80 px-2 py-0.5 rounded-md border border-gray-200">
                                                        {item.vehicle?.vehicleNumber || "NO PLATE"}
                                                    </span>

                                                    {item.vehicle?.status && (
                                                        <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md border ${item.vehicle.status === 'Available' ? 'bg-green-50 border-green-100' :
                                                            item.vehicle.status === 'Maintenance' ? 'bg-amber-50 border-amber-100' :
                                                                'bg-red-50 border-red-100'
                                                            }`}>
                                                            <span className={`w-2 h-2 rounded-full ${item.vehicle.status === 'Available' ? 'bg-green-500 animate-pulse' :
                                                                item.vehicle.status === 'Maintenance' ? 'bg-amber-500' :
                                                                    'bg-red-500'
                                                                }`}></span>
                                                            <span className={`text-[9px] font-black uppercase tracking-widest ${item.vehicle.status === 'Available' ? 'text-green-700' :
                                                                item.vehicle.status === 'Maintenance' ? 'text-amber-700' :
                                                                    'text-red-700'
                                                                }`}>
                                                                {item.vehicle.status}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-3 pt-6 border-t border-gray-50">
                                        <button
                                            onClick={() => openUpdateModal(item)}
                                            className="flex-1 flex items-center justify-center gap-2 bg-gray-50 text-blue-800 hover:bg-blue-600 hover:text-white py-3 rounded-2xl font-bold transition-all border border-gray-100"
                                        >
                                            <Edit size={18} />
                                            Update
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item._id)}
                                            className="w-14 h-14 flex items-center justify-center bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl transition-all border border-red-100"
                                        >
                                            <Trash2 size={22} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Update Schedule Modal */}
            {isUpdateModalOpen && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-gray-50 bg-gray-50/50">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h2 className="text-2xl font-black text-gray-900">Edit Schedule</h2>
                                    <p className="text-gray-500 mt-1 font-medium text-sm">Update any details of this lesson.</p>
                                </div>
                                <button onClick={() => setIsUpdateModalOpen(false)} className="w-10 h-10 rounded-full hover:bg-white flex items-center justify-center text-gray-400 hover:text-gray-800 transition shadow-sm">
                                    <XCircle size={24} />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleUpdate} className="p-8 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Student</label>
                                    <select
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 appearance-none text-sm"
                                        value={updateForm.student}
                                        onChange={e => setUpdateForm({ ...updateForm, student: e.target.value })}
                                    >
                                        <option value="">Select Student</option>
                                        {allStudents.map(s => (
                                            <option key={s._id} value={s._id}>{s.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Instructor</label>
                                    <select
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 appearance-none text-sm"
                                        value={updateForm.instructor}
                                        onChange={e => setUpdateForm({ ...updateForm, instructor: e.target.value })}
                                    >
                                        <option value="">Select Instructor</option>
                                        {allInstructors.map(i => (
                                            <option key={i._id} value={i._id}>{i.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2 relative">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Vehicle</label>
                                    <VehicleSelector
                                        value={updateForm.vehicle}
                                        onChange={(val) => setUpdateForm({ ...updateForm, vehicle: val })}
                                        vehicles={getFilteredVehiclesForStudent(updateForm.student, updateForm.vehicle)}
                                    />
                                    <input type="text" className="absolute opacity-0 w-0 h-0 pointer-events-none" required value={updateForm.vehicle || ''} onChange={() => { }} tabIndex={-1} />
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Date</label>
                                    <input
                                        type="date"
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 text-sm"
                                        value={updateForm.date}
                                        onChange={e => setUpdateForm({ ...updateForm, date: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Schedule Type</label>
                                    <select
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 appearance-none text-sm"
                                        value={updateForm.type}
                                        onChange={e => setUpdateForm({ ...updateForm, type: e.target.value })}
                                    >
                                        <option value="ROAD_PRACTICE">Road Practice 🛣️</option>
                                        <option value="GROUND_PRACTICE">Ground Practice 🏗️</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Start Time</label>
                                    <input
                                        type="time"
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 text-sm"
                                        value={updateForm.startTime}
                                        onChange={e => setUpdateForm({ ...updateForm, startTime: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">End Time</label>
                                    <input
                                        type="time"
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 text-sm"
                                        value={updateForm.endTime}
                                        onChange={e => setUpdateForm({ ...updateForm, endTime: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Status</label>
                                    <select
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 appearance-none text-sm"
                                        value={updateForm.status}
                                        onChange={e => setUpdateForm({ ...updateForm, status: e.target.value })}
                                    >
                                        <option value="Scheduled">Scheduled</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="submit"
                                    className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold text-base hover:bg-blue-700 transition shadow-xl shadow-blue-100 active:scale-95"
                                >
                                    Save Changes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsUpdateModalOpen(false)}
                                    className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition text-base"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Create Schedule Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-10 border-b border-gray-50 bg-gray-50/50">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h2 className="text-3xl font-black text-gray-900">New Schedule</h2>
                                    <p className="text-gray-500 mt-1 font-medium">Schedule a new lesson or test.</p>
                                </div>
                                <button onClick={() => setIsCreateModalOpen(false)} className="w-12 h-12 rounded-full hover:bg-white flex items-center justify-center text-gray-400 hover:text-gray-800 transition shadow-sm">
                                    <XCircle size={32} />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleCreate} className="p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Student</label>
                                    <select
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 appearance-none"
                                        required
                                        value={createForm.student}
                                        onChange={e => setCreateForm({ ...createForm, student: e.target.value })}
                                    >
                                        <option value="">Select Student</option>
                                        {allStudents.map(s => (
                                            <option key={s._id} value={s._id}>{s.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Instructor</label>
                                    <select
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 appearance-none"
                                        required
                                        value={createForm.instructor}
                                        onChange={e => setCreateForm({ ...createForm, instructor: e.target.value })}
                                    >
                                        <option value="">Select Instructor</option>
                                        {allInstructors.map(i => (
                                            <option key={i._id} value={i._id}>{i.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2 relative">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Vehicle</label>
                                    <VehicleSelector
                                        value={createForm.vehicle}
                                        onChange={(val) => setCreateForm({ ...createForm, vehicle: val })}
                                        vehicles={getFilteredVehiclesForStudent(createForm.student)}
                                    />
                                    <input type="text" className="absolute opacity-0 w-0 h-0 pointer-events-none" required value={createForm.vehicle || ''} onChange={() => { }} tabIndex={-1} />
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Schedule Type</label>
                                    <select
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 appearance-none"
                                        value={createForm.type}
                                        onChange={e => setCreateForm({ ...createForm, type: e.target.value })}
                                    >
                                        <option value="ROAD_PRACTICE">Road Practice 🛣️</option>
                                        <option value="GROUND_PRACTICE">Ground Practice 🏗️</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Date</label>
                                    <input
                                        type="date"
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700"
                                        required
                                        value={createForm.date}
                                        onChange={e => setCreateForm({ ...createForm, date: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Start Time</label>
                                    <input
                                        type="time"
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700"
                                        required
                                        value={createForm.startTime}
                                        onChange={e => setCreateForm({ ...createForm, startTime: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">End Time</label>
                                    <input
                                        type="time"
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700"
                                        required
                                        value={createForm.endTime}
                                        onChange={e => setCreateForm({ ...createForm, endTime: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Initial Status</label>
                                    <select
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl p-4 outline-none transition-all font-bold text-gray-700 appearance-none"
                                        value={createForm.status}
                                        onChange={e => setCreateForm({ ...createForm, status: e.target.value })}
                                    >
                                        <option value="Scheduled">Scheduled</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-4 pt-6">
                                <button
                                    type="submit"
                                    className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-emerald-700 transition shadow-xl shadow-emerald-100 active:scale-95"
                                >
                                    Create Schedule
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsCreateModalOpen(false)}
                                    className="px-8 py-4 rounded-2xl font-bold text-gray-500 hover:bg-gray-100 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
