import { useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import bgimg from "../assets/beautiful-female-women-driver-sitting-her-vehicle-holding-car-keys-ready-drive.jpg";
import Navbar from "../components/Navbar";
import { LogIn, Mail, Lock, Loader2, CheckCircle2 } from "lucide-react";

export default function Login() {
    const navigate = useNavigate();
    const [formdata, setformdata] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const handlechange = (e) => {
        setformdata({ ...formdata, [e.target.name]: e.target.value });
    };

    const handlelogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL}login`, formdata);
            if (res.status === 200) {
                setSuccess(true);
                localStorage.setItem("token", res.data.token);
                localStorage.setItem("role", res.data.role);
                localStorage.setItem("userId", res.data.userId);

                // Delay navigation for the "Success" animation
                setTimeout(() => {
                    if (res.data.role === 'student') navigate('/student/dashboard');
                    else if (res.data.role === 'instructor') navigate('/instructor/dashboard');
                    else if (res.data.role === 'admin') navigate('/admin/dashboard');
                    else navigate('/');
                }, 1500);
            }
        } catch (error) {
            setError(error.response?.data?.msg || "Invalid credentials. Please try again.");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen relative overflow-hidden font-['Plus_Jakarta_Sans']">
            <Navbar />

            {/* Background Layer with Overlay */}
            <div className="absolute inset-0 z-0">
                <img className="w-full h-full object-cover" src={bgimg} alt="Background" />
                <div className="absolute inset-0 bg-gradient-to-tr from-black/90 via-black/40 to-yellow-900/40 backdrop-blur-[2px]"></div>
            </div>

            {/* Success Overlay */}
            <AnimatePresence>
                {success && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="fixed inset-0 z-[100] bg-black backdrop-blur-3xl flex flex-col items-center justify-center text-white"
                    >
                        <motion.div
                            initial={{ scale: 0.5, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: "spring", stiffness: 260, damping: 20 }}
                        >
                            <CheckCircle2 className="w-24 h-24 text-yellow-400 mb-6" />
                        </motion.div>
                        <motion.h2
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="text-4xl font-black uppercase tracking-tighter"
                        >
                            Access Granted
                        </motion.h2>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.6 }}
                            transition={{ delay: 0.6 }}
                            className="mt-2 text-yellow-400 font-bold uppercase tracking-widest text-xs"
                        >
                            Redirecting to portal...
                        </motion.p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Login UI Container */}
            <div className="relative z-10 min-h-screen flex items-start justify-center p-4 pt-24 md:pt-30">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="w-full max-w-[400px]"
                >
                    <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2rem] shadow-2xl p-8 relative overflow-hidden group">
                        {/* Decorative background glow */}
                        <div className="absolute -top-24 -right-24 w-48 h-48 bg-yellow-400/20 rounded-full blur-3xl group-hover:bg-yellow-400/30 transition-colors duration-700"></div>

                        <div className="relative z-10">
                            <motion.div
                                initial={{ y: -10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="flex flex-col items-center mb-4"
                            >
                                <div className="p-2.5 bg-yellow-400 rounded-xl shadow-lg mb-3 rotate-3">
                                    <LogIn className="w-5 h-5 text-black" />
                                </div>
                                <h1 className="text-2xl font-black text-white uppercase tracking-tighter text-center">
                                    Drive Own <span className="text-yellow-400">Hub</span>
                                </h1>
                                <p className="text-white/50 font-bold text-[9px] uppercase tracking-widest mt-1 px-3 py-1 bg-white/5 rounded-full">
                                    Member Portal
                                </p>
                            </motion.div>

                            <AnimatePresence>
                                {error && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-2xl text-red-200 text-[10px] font-bold flex items-center gap-2"
                                    >
                                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                                        {error}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <form onSubmit={handlelogin} className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Email Address</label>
                                    <div className="relative group/input">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 group-focus-within/input:text-yellow-400 transition-colors" />
                                        <input
                                            type="email"
                                            name="email"
                                            required
                                            onChange={handlechange}
                                            disabled={loading || success}
                                            className="w-full pl-12 pr-6 py-3 bg-white/5 border border-white/10 rounded-2xl text-white font-medium focus:outline-none focus:border-yellow-400/50 focus:bg-white/10 transition-all disabled:opacity-50"
                                            placeholder="you@example.com"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Access Secret</label>
                                    <div className="relative group/input">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 group-focus-within/input:text-yellow-400 transition-colors" />
                                        <input
                                            type="password"
                                            name="password"
                                            required
                                            onChange={handlechange}
                                            disabled={loading || success}
                                            className="w-full pl-12 pr-6 py-3 bg-white/5 border border-white/10 rounded-2xl text-white font-medium focus:outline-none focus:border-yellow-400/50 focus:bg-white/10 transition-all disabled:opacity-50"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading || success}
                                    className="w-full py-4 bg-yellow-400 hover:bg-yellow-300 text-black font-black uppercase tracking-widest text-xs rounded-2xl transition-all shadow-lg disabled:opacity-70 relative overflow-hidden group/btn"
                                >
                                    <div className="relative z-10 flex items-center justify-center gap-3">
                                        {loading ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                <span>Authenticating...</span>
                                            </>
                                        ) : (
                                            <span>Secure Login</span>
                                        )}
                                    </div>
                                    <div className="absolute inset-x-0 bottom-0 h-1 bg-black/10 group-hover/btn:h-full transition-all duration-300 pointer-events-none"></div>
                                </button>
                            </form>

                            <div className="mt-6 pt-6 border-t border-white/5 flex flex-col items-center gap-3">
                                <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest">Authorized Personnel Only</p>
                                <motion.div
                                    whileHover={{ scale: 1.05 }}
                                    className="px-4 py-2 bg-yellow-400/10 border border-yellow-400/20 rounded-full cursor-pointer"
                                    onClick={() => navigate('/')}
                                >
                                    <span className="text-yellow-400 text-[10px] font-black uppercase tracking-tighter">Return to Main Terminal</span>
                                </motion.div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
