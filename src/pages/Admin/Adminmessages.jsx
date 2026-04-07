import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Trash2, User, Phone, MessageSquare, Reply, X, Send, CheckCircle } from "lucide-react";

export default function AdminMessages() {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Reply Modal State
    const [selectedMsg, setSelectedMsg] = useState(null);
    const [replyText, setReplyText] = useState("");
    const [sendingReply, setSendingReply] = useState(false);

    const fetchMessages = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get(`${import.meta.env.VITE_API_URL}contact`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.data.success) {
                setMessages(res.data.data);
            }
        } catch (err) {
            console.error("Fetch Messages Error:", err);
            setError("Failed to fetch messages");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this message?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${import.meta.env.VITE_API_URL}contact/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setMessages(messages.filter((m) => m._id !== id));
            alert("Message deleted successfully");
        } catch (err) {
            console.error("Delete Error:", err);
            alert("Failed to delete message");
        }
    };

    const handleSendReply = async (e) => {
        e.preventDefault();
        if (!replyText.trim()) return;

        setSendingReply(true);
        try {
            const token = localStorage.getItem("token");
            const res = await axios.put(
                `${import.meta.env.VITE_API_URL}contact/reply/${selectedMsg._id}`,
                { replyMessage: replyText },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                alert("Reply sent successfully via email!");
                setMessages(messages.map(m =>
                    m._id === selectedMsg._id ? { ...m, replied: true, reply: replyText } : m
                ));
                setSelectedMsg(null);
                setReplyText("");
            }
        } catch (err) {
            console.error("Reply Error:", err);
            alert(err.response?.data?.message || "Failed to send reply");
        } finally {
            setSendingReply(false);
        }
    };

    if (loading) return <div className="p-8 text-center font-medium text-gray-600">Loading messages...</div>;

    return (
        <div className="min-h-screen bg-gray-105 p-8 mt-0">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold flex items-center gap-3 text-blue-900">
                        Messages<Mail size={47} className="text-black" />
                    </h1>
                    <div className="text-sm bg-blue-100 text-blue-700 px-4 py-1 rounded-full font-bold shadow-sm">
                        {messages.length} Total
                    </div>
                </div>

                {error && <div className="text-red-500 mb-4 bg-red-50 p-3 rounded-lg border border-red-200">{error}</div>}

                <div className="grid gap-6">
                    {messages.length === 0 ? (
                        <div className="bg-white p-12 text-center rounded-2xl shadow-sm border border-gray-200">
                            <Mail size={48} className="mx-auto text-gray-300 mb-4" />
                            <p className="text-gray-500 text-lg font-medium">No messages found.</p>
                        </div>
                    ) : (
                        messages.map((msg) => (
                            <motion.div
                                key={msg._id}
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className={`bg-white p-6 rounded-2xl shadow-sm border-l-8 ${msg.replied ? 'border-green-500' : 'border-blue-600'} hover:shadow-md transition-all`}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 text-gray-800 font-bold text-lg">
                                            <User size={18} className="text-blue-500" /> {msg.name}
                                            {msg.replied && (
                                                <span className="ml-2 flex items-center gap-1 text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded-full font-black">
                                                    <CheckCircle size={10} /> REPLIED
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-500 text-sm font-medium">
                                            <Mail size={16} /> {msg.email}
                                        </div>
                                        {msg.phone && (
                                            <div className="flex items-center gap-2 text-gray-500 text-sm font-medium">
                                                <Phone size={16} /> {msg.phone}
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-xs text-gray-400 font-bold">
                                        {new Date(msg.createdAt).toLocaleString()}
                                    </div>
                                </div>

                                <div className="bg-blue-50/50 p-4 rounded-xl mb-4 flex gap-3 border border-blue-100/50">
                                    <MessageSquare size={20} className="text-blue-400 shrink-0" />
                                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                                </div>

                                {msg.replied && (
                                    <div className="bg-green-50/50 p-4 rounded-xl mb-4 flex gap-3 border border-green-100/50">
                                        <Reply size={20} className="text-green-500 shrink-0" />
                                        <div>
                                            <p className="text-[10px] text-green-600 font-black uppercase mb-1 tracking-wider">Our Reply:</p>
                                            <p className="text-gray-700 whitespace-pre-wrap italic leading-relaxed">{msg.reply}</p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex justify-end gap-3 pt-2">
                                    {!msg.replied && (
                                        <button
                                            onClick={() => setSelectedMsg(msg)}
                                            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 hover:scale-105 transition-all shadow-lg shadow-blue-200 font-bold text-sm"
                                        >
                                            <Reply size={16} /> Reply Now
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(msg._id)}
                                        className="flex items-center gap-2 px-6 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all font-bold text-sm"
                                    >
                                        <Trash2 size={16} /> Delete
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>

            {/* Reply Modal */}
            <AnimatePresence>
                {selectedMsg && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden"
                        >
                            <div className="bg-blue-600 p-8 text-white flex justify-between items-center">
                                <div>
                                    <h2 className="text-2xl font-black flex items-center gap-3">
                                        <Reply size={28} /> Send Reply
                                    </h2>
                                    <p className="text-blue-100 text-sm mt-1 font-medium">To: {selectedMsg.name} ({selectedMsg.email})</p>
                                </div>
                                <button
                                    onClick={() => setSelectedMsg(null)}
                                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="p-8">
                                <div className="mb-8">
                                    <label className="block text-[10px] font-black text-gray-400 tracking-widest uppercase mb-3">Original Message</label>
                                    <div className="bg-gray-50 p-4 rounded-2xl text-sm text-gray-600 italic border-l-4 border-blue-200">
                                        "{selectedMsg.message}"
                                    </div>
                                </div>

                                <form onSubmit={handleSendReply}>
                                    <label className="block text-[10px] font-black text-gray-400 tracking-widest uppercase mb-3">Your Email Reply</label>
                                    <textarea
                                        required
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        placeholder="Type your message here students will receive this via email..."
                                        rows="6"
                                        className="w-full border-2 border-gray-100 rounded-2xl p-5 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all resize-none text-gray-700 font-medium"
                                    ></textarea>

                                    <div className="mt-8 flex justify-end gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedMsg(null)}
                                            className="px-6 py-2 text-gray-500 hover:text-gray-800 font-bold transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={sendingReply}
                                            className="flex items-center gap-3 px-10 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 hover:scale-105 transition-all shadow-xl shadow-blue-200 disabled:opacity-50 font-black"
                                        >
                                            {sendingReply ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                                                    Sending...
                                                </>
                                            ) : (
                                                <>
                                                    <Send size={20} /> Send Reply
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
