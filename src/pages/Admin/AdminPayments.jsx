import { useState, useEffect } from "react";
import axios from "axios";
import {
    CreditCard,
    User,
    CheckCircle2,
    XCircle,
    Info,
    Search,
    Trash2,
    Edit,
    TrendingUp,
    Clock,
    DollarSign,
    MoreVertical,
    ChevronRight,
    PlusCircle
} from "lucide-react";

export default function AdminPayments() {
    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    // Stats state
    const [stats, setStats] = useState({
        totalAmount: 0,
        receivedAmount: 0,
        pendingAmount: 0,
        totalCount: 0
    });

    // Update Modal State
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [updateForm, setUpdateForm] = useState({
        amount: "",
        paymentMode: "Cash",
        status: "Pending"
    });

    // Add Modal State
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [studentsList, setStudentsList] = useState([]);
    const [addForm, setAddForm] = useState({
        studentId: "",
        amount: "",
        paymentMode: "Cash"
    });

    const fetchPayments = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${import.meta.env.VITE_API_URL}payments`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPayments(response.data);
            setFilteredPayments(response.data);
            calculateStats(response.data);
        } catch (err) {
            setError("Failed to load payments");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${import.meta.env.VITE_API_URL}students`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudentsList(response.data);
        } catch (err) {
            console.error("Failed to load students list", err);
        }
    };

    const calculateStats = (data) => {
        const total = data.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
        const received = data.filter(p => p.status === 'Paid').reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
        const pending = data.filter(p => p.status !== 'Paid').reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

        setStats({
            totalAmount: total,
            receivedAmount: received,
            pendingAmount: pending,
            totalCount: data.length
        });
    };

    useEffect(() => {
        fetchPayments();
        fetchStudents();
    }, []);

    useEffect(() => {
        const filtered = payments.filter(p => {
            const studentName = p.studentId?.name || p.studentId?.userId?.name || "N/A";
            return studentName.toLowerCase().includes(searchTerm.toLowerCase());
        });
        setFilteredPayments(filtered);
    }, [searchTerm, payments]);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this payment record?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${import.meta.env.VITE_API_URL}payments/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const updatedPayments = payments.filter(p => p._id !== id);
            setPayments(updatedPayments);
            calculateStats(updatedPayments);
            alert("Payment deleted successfully");
        } catch (err) {
            console.error("Delete Error:", err);
            alert("Failed to delete payment");
        }
    };

    const openUpdateModal = (payment) => {
        setSelectedPayment(payment);
        setUpdateForm({
            amount: payment.amount || "",
            paymentMode: payment.paymentMode || "Cash",
            status: payment.status
        });
        setIsUpdateModalOpen(true);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            await axios.put(`${import.meta.env.VITE_API_URL}payments/${selectedPayment._id}`, updateForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsUpdateModalOpen(false);
            fetchPayments();
            alert("Payment updated successfully");
        } catch (err) {
            console.error("Update Error:", err);
            alert("Failed to update payment");
        }
    };

    const handleAddPaymentSub = async (e) => {
        e.preventDefault();
        if (!addForm.studentId) return alert("Please select a student");
        try {
            const token = localStorage.getItem("token");
            await axios.post(`${import.meta.env.VITE_API_URL}payments`, addForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsAddModalOpen(false);
            setAddForm({
                studentId: "",
                amount: "",
                paymentMode: "Cash"
            });
            fetchPayments();
            alert("Payment recorded successfully");
        } catch (err) {
            console.error("Add Error:", err);
            alert(err.response?.data?.message || "Failed to add payment");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center">
                <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="mt-4 text-gray-600 font-medium tracking-wide">Fetching financial records...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-105 pb-12 mt-0">

            <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
                {/* Modern Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div>
                        <h3 className="text-4xl font-black text-gray-900 flex items-center gap-3 tracking-tight">
                            <TrendingUp className="text-blue-600" size={36} />
                            Revenue Center
                        </h3>
                        <p className="text-gray-600 mt-2 font-medium">Detailed financial breakdown and student payment management.</p>
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
                        <div className="relative w-full md:w-80 group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-blue-500 transition-colors" size={20} />
                            <input
                                type="text"
                                placeholder="Find student records..."
                                className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-[1.25rem] focus:ring-4 focus:ring-blue-50/50 focus:border-blue-400 outline-none transition-all font-bold text-gray-900"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="w-full md:w-auto flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-4 rounded-[1.25rem] font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-95"
                        >
                            <PlusCircle size={20} />
                            Add Payment
                        </button>
                    </div>
                </div>

                {/* Stats Grid - Glassmorphism inspired */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-50 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                                <DollarSign size={24} />
                            </div>
                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full">Total Generated</span>
                        </div>
                        <div>
                            <p className="text-3xl font-black text-gray-900 tracking-tight">₹{stats.totalAmount.toLocaleString()}</p>
                            <p className="text-gray-500 text-sm font-bold mt-1">From {stats.totalCount} invoices</p>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-50 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                                <CheckCircle2 size={24} />
                            </div>
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">Received</span>
                        </div>
                        <div>
                            <p className="text-3xl font-black text-emerald-600 tracking-tight">₹{stats.receivedAmount.toLocaleString()}</p>
                            <p className="text-gray-500 text-sm font-bold mt-1">Successfully processed</p>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-50 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
                                <Clock size={24} />
                            </div>
                            <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full">Pending</span>
                        </div>
                        <div>
                            <p className="text-3xl font-black text-amber-600 tracking-tight">₹{stats.pendingAmount.toLocaleString()}</p>
                            <p className="text-gray-500 text-sm font-bold mt-1">Awaiting completion</p>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[2rem] shadow-xl text-white flex flex-col justify-between relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <TrendingUp size={100} />
                        </div>
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-4">
                                <CreditCard size={24} />
                            </div>
                        </div>
                        <div className="relative z-10">
                            <p className="text-3xl font-black tracking-tight">{((stats.receivedAmount / (stats.totalAmount || 1)) * 100).toFixed(1)}%</p>
                            <p className="text-blue-100 text-sm font-bold mt-1">Recovery Rate</p>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-2xl shadow-sm mb-8 flex items-center gap-4">
                        <XCircle className="text-red-500" size={24} />
                        <span className="text-red-700 font-bold">{error}</span>
                    </div>
                )}

                {/* Modern List View */}
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-50 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/50">
                                    <th className="px-8 py-6 text-xs font-black text-gray-500 uppercase tracking-widest">Student & Scope</th>
                                    <th className="px-8 py-6 text-xs font-black text-gray-500 uppercase tracking-widest">Transaction</th>
                                    <th className="px-8 py-6 text-xs font-black text-gray-500 uppercase tracking-widest text-center">Financial Summary</th>
                                    <th className="px-8 py-6 text-xs font-black text-gray-500 uppercase tracking-widest">Status</th>
                                    <th className="px-8 py-6 text-xs font-black text-gray-500 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredPayments.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-8 py-20 text-center text-gray-500 font-bold italic">
                                            No payment records matched your current selection.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredPayments.map((item) => (
                                        <tr key={item._id} className="group hover:bg-blue-50/20 transition-all">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-gray-50 group-hover:bg-white rounded-2xl flex items-center justify-center transition-colors">
                                                        <User className="text-gray-500 group-hover:text-blue-500" size={20} />
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-gray-900">{item.studentId?.name || item.studentId?.userId?.name || "N/A"}</p>
                                                        <div className="flex gap-1 mt-1">
                                                            {(item.studentId?.licenseType || []).map(type => (
                                                                <span key={type} className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[8px] font-black uppercase tracking-tighter">
                                                                    {type}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <p className="text-lg font-black text-gray-900">₹{item.amount || "0"}</p>
                                                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{item.paymentMode || "Cash"} • {new Date(item.paymentDate || item.createdAt).toLocaleDateString()}</p>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col items-center">
                                                    <div className="flex items-center gap-4 w-full justify-center">
                                                        <div className="text-center">
                                                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Total Fee</p>
                                                            <p className="text-xs font-black text-gray-900">₹{item.studentId?.totalFee || 0}</p>
                                                        </div>
                                                        <div className="h-6 w-px bg-gray-100"></div>
                                                        <div className="text-center">
                                                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest text-amber-500">Pending</p>
                                                            <p className="text-xs font-black text-amber-600">
                                                                ₹{(item.studentId?.totalFee || 0) - (payments.filter(p => p.studentId?._id === item.studentId?._id && p.status === 'Paid').reduce((acc, curr) => acc + (curr.amount || 0), 0))}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-center">
                                                {item.status === 'Paid' ? (
                                                    <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl w-fit mx-auto">
                                                        <CheckCircle2 size={14} />
                                                        <span className="text-[10px] font-black uppercase tracking-widest">Paid</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-4 py-2 rounded-xl w-fit mx-auto">
                                                        <Clock size={14} />
                                                        <span className="text-[10px] font-black uppercase tracking-widest">Pending</span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className="flex items-center justify-end gap-3 translate-x-2 group-hover:translate-x-0 transition-transform">
                                                    <button
                                                        onClick={() => openUpdateModal(item)}
                                                        className="p-3 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-xl transition-all shadow-sm"
                                                        title="Update Payment"
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(item._id)}
                                                        className="p-3 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all shadow-sm"
                                                        title="Delete Record"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                    <ChevronRight className="text-gray-300 group-hover:text-blue-300 transition-colors ml-2" size={20} />
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Premium Update Modal */}
            {isUpdateModalOpen && (
                <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-[3rem] shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in slide-in-from-bottom-10 duration-300 border border-white">
                        <div className="p-12 border-b border-gray-50 bg-gray-50/30">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h2 className="text-3xl font-black text-gray-900 tracking-tight">Modify Transaction</h2>
                                    <p className="text-gray-600 mt-2 font-medium">Update the student's financial record.</p>
                                </div>
                                <button onClick={() => setIsUpdateModalOpen(false)} className="w-14 h-14 rounded-2xl hover:bg-white flex items-center justify-center text-gray-400 hover:text-red-500 transition-all shadow-sm group">
                                    <XCircle size={36} className="group-hover:rotate-90 transition-transform duration-300" />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleUpdate} className="p-12 space-y-10">
                            <div className="space-y-8">
                                <div className="group">
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-3 ml-1">Payment Amount (INR)</label>
                                    <div className="relative">
                                        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none font-black">₹</div>
                                        <input
                                            type="number"
                                            className="w-full bg-gray-50/50 border-2 border-gray-50 focus:border-blue-500 focus:bg-white rounded-2xl p-5 pl-12 outline-none transition-all font-black text-gray-900 text-lg shadow-inner"
                                            value={updateForm.amount}
                                            onChange={e => setUpdateForm({ ...updateForm, amount: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="group">
                                        <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-3 ml-1">Transaction Mode</label>
                                        <div className="relative">
                                            <select
                                                className="w-full bg-gray-50/50 border-2 border-gray-50 focus:border-blue-500 focus:bg-white rounded-2xl p-5 outline-none transition-all font-black text-gray-900 appearance-none shadow-inner"
                                                value={updateForm.paymentMode}
                                                onChange={e => setUpdateForm({ ...updateForm, paymentMode: e.target.value })}
                                            >
                                                <option value="Cash">Cash</option>
                                                <option value="Online">Online</option>
                                            </select>
                                            <ChevronRight className="absolute right-6 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none" size={20} />
                                        </div>
                                    </div>

                                    <div className="group">
                                        <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-3 ml-1">Current Status</label>
                                        <div className="relative">
                                            <select
                                                className={`w-full border-2 focus:bg-white rounded-2xl p-5 outline-none transition-all font-black appearance-none shadow-inner ${updateForm.status === 'Paid' ? 'bg-emerald-50/50 border-emerald-50 text-emerald-700 focus:border-emerald-500' : 'bg-amber-50/50 border-amber-50 text-amber-700 focus:border-amber-500'
                                                    }`}
                                                value={updateForm.status}
                                                onChange={e => setUpdateForm({ ...updateForm, status: e.target.value })}
                                            >
                                                <option value="Pending">Pending</option>
                                                <option value="Paid">Paid</option>
                                            </select>
                                            <ChevronRight className="absolute right-6 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none" size={20} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-4 pt-4">
                                <button
                                    type="submit"
                                    className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black text-lg hover:bg-blue-700 hover:shadow-2xl hover:shadow-blue-200 transition-all active:scale-[0.98]"
                                >
                                    Confirm Update
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsUpdateModalOpen(false)}
                                    className="w-full py-4 rounded-2xl font-bold text-gray-500 hover:text-gray-700 transition-colors"
                                >
                                    Cancel and Close
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Premium Add Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-[3rem] shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in slide-in-from-bottom-10 duration-300 border border-white">
                        <div className="p-12 border-b border-gray-50 bg-gray-50/30">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h2 className="text-3xl font-black text-gray-900 tracking-tight">Record Payment</h2>
                                    <p className="text-gray-600 mt-2 font-medium">Add a manual transaction for a student.</p>
                                </div>
                                <button onClick={() => setIsAddModalOpen(false)} className="w-14 h-14 rounded-2xl hover:bg-white flex items-center justify-center text-gray-400 hover:text-red-500 transition-all shadow-sm group">
                                    <XCircle size={36} className="group-hover:rotate-90 transition-transform duration-300" />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleAddPaymentSub} className="p-12 space-y-10">
                            <div className="space-y-8">
                                <div className="group">
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-3 ml-1">Select Student</label>
                                    <div className="relative">
                                        <select
                                            className="w-full bg-gray-50/50 border-2 border-gray-50 focus:border-blue-500 focus:bg-white rounded-2xl p-5 outline-none transition-all font-black text-gray-900 appearance-none shadow-inner"
                                            value={addForm.studentId}
                                            onChange={e => setAddForm({ ...addForm, studentId: e.target.value })}
                                            required
                                        >
                                            <option value="">Select a student...</option>
                                            {studentsList.map(student => (
                                                <option key={student._id} value={student._id}>
                                                    {student.name || student.userId?.name}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronRight className="absolute right-6 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none" size={20} />
                                    </div>
                                </div>

                                <div className="group">
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-3 ml-1">Payment Amount (INR)</label>
                                    <div className="relative">
                                        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none font-black">₹</div>
                                        <input
                                            type="number"
                                            className="w-full bg-gray-50/50 border-2 border-gray-50 focus:border-blue-500 focus:bg-white rounded-2xl p-5 pl-12 outline-none transition-all font-black text-gray-900 text-lg shadow-inner"
                                            placeholder="0.00"
                                            value={addForm.amount}
                                            onChange={e => setAddForm({ ...addForm, amount: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="group">
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-3 ml-1">Transaction Mode</label>
                                    <div className="relative">
                                        <select
                                            className="w-full bg-gray-50/50 border-2 border-gray-50 focus:border-blue-500 focus:bg-white rounded-2xl p-5 outline-none transition-all font-black text-gray-900 appearance-none shadow-inner"
                                            value={addForm.paymentMode}
                                            onChange={e => setAddForm({ ...addForm, paymentMode: e.target.value })}
                                        >
                                            <option value="Cash">Cash</option>
                                            <option value="Online">Online</option>
                                        </select>
                                        <ChevronRight className="absolute right-6 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none" size={20} />
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-4 pt-4">
                                <button
                                    type="submit"
                                    className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black text-lg hover:bg-blue-700 hover:shadow-2xl hover:shadow-blue-200 transition-all active:scale-[0.98]"
                                >
                                    Record Payment
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="w-full py-4 rounded-2xl font-bold text-gray-500 hover:text-gray-700 transition-colors"
                                >
                                    Cancel and Close
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
