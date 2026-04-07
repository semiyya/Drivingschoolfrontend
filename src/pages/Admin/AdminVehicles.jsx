import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
    Car,
    Truck,
    Settings,
    Trash2,
    Edit,
    Search,
    Plus,
    CheckCircle2,
    AlertCircle,
    Info,
    XCircle,
    ChevronRight,
    Filter,
    Activity,
    Shield,
    Zap,
    Cpu
} from "lucide-react";

export default function AdminVehicles() {
    const [vehicles, setVehicles] = useState([]);
    const [filteredVehicles, setFilteredVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    // Stats state
    const [stats, setStats] = useState({
        total: 0,
        available: 0,
        maintenance: 0,
        types: {}
    });

    // Modals state
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState(null);

    const [form, setForm] = useState({
        vehicleNumber: "",
        type: "LMV",
        status: "Available",
        image: ""
    });

    const fetchVehicles = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${import.meta.env.VITE_API_URL}vehicle`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setVehicles(response.data);
            setFilteredVehicles(response.data);
            calculateStats(response.data);
        } catch (err) {
            setError("Connectivity error: Failed to sync with fleet core.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (data) => {
        const typeCounts = data.reduce((acc, curr) => {
            acc[curr.type] = (acc[curr.type] || 0) + 1;
            return acc;
        }, {});

        setStats({
            total: data.length,
            available: data.filter(v => v.status === "Available" || v.availabilityStatus === true).length,
            maintenance: data.filter(v => v.status === "Maintenance" || v.availabilityStatus === false).length,
            types: typeCounts
        });
    };

    useEffect(() => {
        fetchVehicles();
    }, []);

    useEffect(() => {
        const filtered = vehicles.filter(v =>
            v.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            v.type.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredVehicles(filtered);
    }, [searchTerm, vehicles]);

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            await axios.post(`${import.meta.env.VITE_API_URL}vehicle`, form, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsAddModalOpen(false);
            setForm({ vehicleNumber: "", type: "LMV", status: "Available" });
            fetchVehicles();
        } catch (err) {
            console.error(err);
            alert("Fleet override failed: Could not register vehicle.");
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            await axios.put(`${import.meta.env.VITE_API_URL}vehicle/${selectedVehicle._id}`, form, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsUpdateModalOpen(false);
            fetchVehicles();
        } catch (err) {
            console.error(err);
            alert("Protocol error: Update failed.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("CRITICAL: Decommission this unit from the fleet?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${import.meta.env.VITE_API_URL}vehicle/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchVehicles();
        } catch (err) {
            console.error(err);
            alert("Decommission rejected: Access denied.");
        }
    };

    const openUpdateModal = (vehicle) => {
        setSelectedVehicle(vehicle);
        setForm({
            vehicleNumber: vehicle.vehicleNumber,
            type: vehicle.type || "LMV",
            status: vehicle.status || (vehicle.availabilityStatus ? "Available" : "Maintenance"),
            image: vehicle.image || ""
        });
        setIsUpdateModalOpen(true);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setForm({ ...form, image: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f3f4f6] flex flex-col justify-center items-center">
                <motion.div
                    animate={{ rotate: 360, scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="w-20 h-20 border-t-2 border-r-2 border-blue-600 rounded-full"
                ></motion.div>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-6 text-blue-600 font-mono tracking-[0.3em] uppercase text-sm font-bold"
                >
                    Initalizing Fleet Interface...
                </motion.p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-105 text-slate-700 pb-20 selection:bg-blue-100 mt-0">

            <div className="max-w-[1600px] mx-auto px-6 lg:px-12 py-12">

                {/* Upper Control Bar */}
                <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-8 mb-16">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <div className="flex items-center gap-4 mb-2">
                            <div className="w-12 h-12 bg-blue-600/10 border border-blue-200 rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                                <Cpu size={24} />
                            </div>
                            <h2 className="text-blue-600 font-mono text-xs tracking-widest uppercase font-bold">System Status: Active</h2>
                        </div>
                        <h1 className="text-5xl font-black text-slate-900 tracking-tighter mb-2">
                            FLEET <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">CONTROL</span>
                        </h1>
                        <p className="text-slate-600 font-medium">Real-time monitoring and deployment of the school's high-performance fleet.</p>
                    </motion.div>

                    <div className="flex flex-col sm:flex-row items-stretch gap-4 w-full xl:w-auto">
                        <div className="relative group min-w-[320px]">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-600 transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="IDENTIFY UNIT..."
                                className="w-full pl-14 pr-6 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-mono text-slate-900 placeholder:text-slate-500 shadow-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(16,185,129,0.2)" }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                                setForm({ vehicleNumber: "", type: "LMV", status: "Available", image: "" });
                                setIsAddModalOpen(true);
                            }}
                            className="bg-green-700 hover:bg-green-800 text-white px-8 py-3.5 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-3 group"
                        >
                            <Plus size={24} className="group-hover:rotate-180 transition-transform duration-500 text-white/50" />
                            REGISTER UNIT
                        </motion.button>
                    </div>
                </div>

                {/* Consolidated Dashboard Stats Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-slate-200 p-8 rounded-[3rem] mb-16 shadow-lg flex flex-col md:flex-row items-center justify-between divide-y md:divide-y-0 md:divide-x divide-slate-100"
                >
                    {[
                        { label: "Total Units", val: stats.total, icon: <Truck size={22} />, color: "blue", sub: "Operational Strength" },
                        { label: "Deployed/Ready", val: stats.available, icon: <Zap size={22} />, color: "emerald", sub: "Available Units" },
                        { label: "Technical Bay", val: stats.maintenance, icon: <Settings size={22} />, color: "amber", sub: "Maintenance" },
                        { label: "Systems Check", val: "100%", icon: <Shield size={22} />, color: "indigo", sub: "Operational" }
                    ].map((card, i) => (
                        <div key={i} className="flex-1 w-full px-12 py-6 md:py-0 text-center md:text-left group">
                            <div className="flex items-center justify-center md:justify-start gap-4 mb-4">
                                <div className={`w-12 h-12 bg-${card.color}-50 text-${card.color}-600 rounded-2xl flex items-center justify-center border border-${card.color}-100 shadow-sm group-hover:scale-110 transition-transform`}>
                                    {card.icon}
                                </div>
                                <div>
                                    <h3 className="text-3xl font-black text-slate-900 tracking-tighter leading-tight">{card.val}</h3>
                                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{card.label}</p>
                                </div>
                            </div>
                            <p className="text-[10px] font-bold text-slate-600 italic tracking-wider uppercase ml-1">{card.sub}</p>
                        </div>
                    ))}
                </motion.div>

                {/* The Fleet Grid - A more interesting visual board */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <AnimatePresence mode="popLayout">
                        {filteredVehicles.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="col-span-full bg-white border border-dashed border-slate-200 p-32 rounded-[3rem] flex flex-col items-center justify-center text-center shadow-sm"
                            >
                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-6">
                                    <Search size={32} />
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 mb-2">NO UNITS DETECTED</h3>
                                <p className="text-slate-600 max-w-md font-medium px-4">The scanner returned zero matches for your current parameters. Reset search or register a new unit.</p>
                            </motion.div>
                        ) : (
                            filteredVehicles.map((item, idx) => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    key={item._id}
                                    className="group relative"
                                >
                                    <div className="h-full bg-white border border-slate-200 p-10 rounded-[3rem] hover:border-blue-300 transition-all duration-500 relative overflow-hidden shadow-sm hover:shadow-md">
                                        {/* Unit Indicator */}
                                        <div className="absolute top-0 right-0 p-8">
                                            <div className={`text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-[0.2em] border shadow-sm ${(item.status === 'Available' || item.availabilityStatus === true)
                                                ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                                : 'bg-amber-50 text-amber-600 border-amber-200'
                                                }`}>
                                                {item.status || (item.availabilityStatus === true ? "Available" : "Maintenance")}
                                            </div>
                                        </div>

                                        <div className="flex flex-col h-full">
                                            <div className="flex items-center gap-6 mb-8">
                                                <div className="w-20 h-20 bg-blue-50 rounded-3xl overflow-hidden flex items-center justify-center text-blue-600 border border-blue-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 shadow-sm">
                                                    {item.image ? (
                                                        <img src={item.image} alt="Vehicle" className="w-full h-full object-cover" />
                                                    ) : (
                                                        item.type === 'HMV' ? <Truck size={36} /> : <Car size={36} />
                                                    )}
                                                </div>
                                                <div>
                                                    <h3 className="text-3xl font-black text-slate-900 mb-1 uppercase tracking-tight">{item.vehicleNumber}</h3>
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-md uppercase tracking-widest border border-blue-100">{item.type || 'LMV'}</span>
                                                        <span className="text-xs text-slate-500 font-mono tracking-tighter">REF::{item._id.slice(-8).toUpperCase()}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between mt-auto pt-8 border-t border-slate-50">
                                                <div className="flex gap-4 items-center">
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">System Health</span>
                                                        <div className="flex gap-1">
                                                            {[1, 2, 3, 4, 5].map(b => (
                                                                <div key={b} className={`w-4 h-1 rounded-full ${b <= 4 ? 'bg-blue-500' : 'bg-slate-300'}`}></div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={() => openUpdateModal(item)}
                                                        className="p-4 bg-slate-100 hover:bg-blue-600  hover:text-white text-blue-600 rounded-2xl transition-all border border-slate-200 active:scale-90 shadow-sm"
                                                        title="Modify Unit"
                                                    >
                                                        <Edit size={20} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(item._id)}
                                                        className="p-4 bg-slate-100 hover:bg-red-600 text-red-500 hover:text-white rounded-2xl transition-all border border-slate-200 active:scale-90 shadow-sm"
                                                        title="Decommission Unit"
                                                    >
                                                        <Trash2 size={20} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Abstract background elements */}
                                        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-blue-600/5 rounded-full blur-3xl pointer-events-none group-hover:bg-blue-600/10 transition-colors duration-700"></div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* High-Tech Protocol Modals */}
            <AnimatePresence>
                {(isAddModalOpen || isUpdateModalOpen) && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 30, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.9, y: 30, opacity: 0 }}
                            className="bg-white border border-slate-200 rounded-[3.5rem] max-w-xl w-full overflow-hidden shadow-2xl"
                        >
                            <div className="relative p-12 bg-slate-50/50 border-b border-slate-100">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <div className="flex items-center gap-3 text-blue-600 mb-2">
                                            <Zap size={18} />
                                            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Operational Protocol</span>
                                        </div>
                                        <h2 className="text-4xl font-black text-slate-900 tracking-tighter">
                                            {isAddModalOpen ? "UNIT SYNC" : "UPDATE FEED"}
                                        </h2>
                                    </div>
                                    <button
                                        onClick={() => { setIsAddModalOpen(false); setIsUpdateModalOpen(false); }}
                                        className="w-14 h-14 rounded-2xl hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-red-500 transition-all group border border-slate-200"
                                    >
                                        <XCircle size={32} className="group-hover:rotate-90 transition-transform duration-500" />
                                    </button>
                                </div>
                            </div>

                            <form onSubmit={isAddModalOpen ? handleAdd : handleUpdate} className="p-12 space-y-12">
                                <div className="space-y-10">
                                    <div className="group">
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4 ml-1">Registry Plate Number</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-2xl p-6 outline-none transition-all font-mono text-slate-900 text-xl shadow-sm placeholder:text-slate-200"
                                            placeholder="SCANNING..."
                                            value={form.vehicleNumber}
                                            onChange={e => setForm({ ...form, vehicleNumber: e.target.value })}
                                        />
                                    </div>

                                    <div className="group">
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4 ml-1">Vehicle Image</label>
                                        <div className="flex items-center gap-8">
                                            <div className="w-32 h-32 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner group-hover:border-blue-300 transition-all">
                                                {form.image ? (
                                                    <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                                                ) : (
                                                    <Car className="text-slate-300" size={40} />
                                                )}
                                            </div>
                                            <div className="flex-1 space-y-4">
                                                <p className="text-xs text-slate-500 font-medium">Upload a clear photo of the vehicle for registry identification.</p>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleFileChange}
                                                    className="hidden"
                                                    id="vehicle-image-upload"
                                                />
                                                <label
                                                    htmlFor="vehicle-image-upload"
                                                    className="inline-flex items-center gap-3 px-6 py-3 bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50 text-blue-600 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all cursor-pointer shadow-sm active:scale-95"
                                                >
                                                    <Plus size={16} />
                                                    {form.image ? "REPLACE PHOTO" : "SELECT IMAGE"}
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                        <div className="group">
                                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4 ml-1">Classification</label>
                                            <div className="relative">
                                                <select
                                                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-2xl p-6 outline-none transition-all font-black text-slate-900 appearance-none cursor-pointer shadow-sm pr-12"
                                                    value={form.type}
                                                    onChange={e => setForm({ ...form, type: e.target.value })}
                                                >
                                                    <option value="LMV">LMV / TYPE:01</option>
                                                    <option value="HMV">HMV / TYPE:02</option>
                                                    <option value="Two-wheeler">BIKE / TYPE:03</option>
                                                    <option value="Other">MISC / TYPE:04</option>
                                                </select>
                                                <ChevronRight className="absolute right-6 top-1/2 -translate-y-1/2 rotate-90 text-blue-600/40 pointer-events-none" size={20} />
                                            </div>
                                        </div>

                                        <div className="group">
                                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4 ml-1">Deployment Status</label>
                                            <div className="relative">
                                                <select
                                                    className={`w-full border rounded-2xl p-6 outline-none transition-all font-black appearance-none cursor-pointer shadow-sm pr-12 bg-slate-50 ${form.status === 'Available' ? 'border-emerald-200 text-emerald-600' : 'border-amber-200 text-amber-600'
                                                        }`}
                                                    value={form.status}
                                                    onChange={e => setForm({ ...form, status: e.target.value })}
                                                >
                                                    <option className="text-emerald-600" value="Available">OPERATIONAL</option>
                                                    <option className="text-amber-600" value="Maintenance">TECH BAY</option>
                                                    <option className="text-red-600" value="Disabled">OFFLINE</option>
                                                </select>
                                                <ChevronRight className="absolute right-6 top-1/2 -translate-y-1/2 rotate-90 text-slate-400/20 pointer-events-none" size={20} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-4 pt-6">
                                    <motion.button
                                        whileHover={{ scale: 1.02, boxShadow: "0 0 40px rgba(59,130,246,0.3)" }}
                                        whileTap={{ scale: 0.98 }}
                                        type="submit"
                                        className="w-full bg-gradient-to-r from-blue-700 to-indigo-700 text-white py-6 rounded-[2rem] font-black text-xl hover:from-blue-600 hover:to-indigo-600 transition-all border border-white/10"
                                    >
                                        {isAddModalOpen ? "AUTHORIZE SYNC" : "COMMIT CHANGES"}
                                    </motion.button>
                                    <button
                                        type="button"
                                        onClick={() => { setIsAddModalOpen(false); setIsUpdateModalOpen(false); }}
                                        className="w-full py-4 rounded-2xl font-black text-slate-500 hover:text-slate-700 transition-colors uppercase tracking-widest text-xs"
                                    >
                                        ABORT OPERATION
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
