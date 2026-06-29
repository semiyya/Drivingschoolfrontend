import { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { motion } from "framer-motion";
import {
    User,
    Users,
    CalendarCheck,
    ClipboardList,
    CheckCircle,
    CreditCard,
    Clock,
    Car,
    BookOpen,
    LayoutDashboard,
    ShieldCheck,
    Home,
} from "lucide-react";

export default function StudentDashboard() {
    const navigate = useNavigate();
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const [profile, setProfile] = useState(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await axios.get(`${import.meta.env.VITE_API_URL}my-profile`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setProfile(res.data);
            } catch (err) {
                console.error("Error fetching profile", err);
            }
        };
        fetchProfile();
    }, []);


    return (
        <div className="min-h-screen bg-gray-105 pb-20">
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 py-12 pt-32">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="flex items-center gap-6"
                    >
                        <div className="p-5 bg-white rounded-3xl shadow-xl shadow-slate-200/50">
                            <LayoutDashboard className="w-10 h-10 text-slate-900" />
                        </div>
                        <div>
                            <h1 className="text-6xl font-black tracking-tight text-slate-900 uppercase">
                                Student Dashboard
                            </h1>
                            <p className="text-slate-500 font-bold mt-2 text-lg">Experience premium driving education</p>
                        </div>
                    </motion.div>
                </div>

                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10"
                >
                    <DashboardCard
                        title="My Profile"
                        link="profile"
                        icon={<User className="w-6 h-6" />}
                        color="blue"
                        delay={0.1}
                    />
                    <DashboardCard
                        title="Attendance"
                        link="attendance"
                        icon={<CalendarCheck className="w-6 h-6" />}
                        color="indigo"
                        delay={0.2}
                    />
                    <DashboardCard
                        title="Driving Test"
                        link="driving-test"
                        icon={<ClipboardList className="w-6 h-6" />}
                        color="rose"
                        delay={0.3}
                    />
                    <DashboardCard
                        title="Eligibility"
                        link="license"
                        icon={<CheckCircle className="w-6 h-6" />}
                        color="emerald"
                        delay={0.4}
                    />
                    <DashboardCard
                        title="Payments"
                        link="payments"
                        icon={<CreditCard className="w-6 h-6" />}
                        color="blue"
                        delay={0.5}
                    />
                    <DashboardCard
                        title="Schedule"
                        link="schedule"
                        icon={<Clock className="w-6 h-6" />}
                        color="slate"
                        delay={0.6}
                    />
                    <DashboardCard
                        title="Vehicles"
                        link="vehicles"
                        icon={<Car className="w-6 h-6" />}
                        color="blue"
                        delay={0.7}
                    />
                    <DashboardCard
                        title="Study Room"
                        link="study-material"
                        icon={<BookOpen className="w-6 h-6" />}
                        color="indigo"
                        delay={0.8}
                    />
                </motion.div>
            </main>
        </div>
    );
}

function DashboardCard({ title, link, icon, color, delay }) {
    const colorVariants = {
        blue: {
            text: "text-blue-700",
            bg: "bg-blue-50",
            border: "border-blue-200",
            shadow: "shadow-blue-100",
            iconBg: "bg-blue-600",
            accent: "bg-blue-200/30"
        },
        indigo: {
            text: "text-indigo-700",
            bg: "bg-indigo-50",
            border: "border-indigo-200",
            shadow: "shadow-indigo-100",
            iconBg: "bg-indigo-600",
            accent: "bg-indigo-200/30"
        },
        rose: {
            text: "text-rose-700",
            bg: "bg-rose-50",
            border: "border-rose-200",
            shadow: "shadow-rose-100",
            iconBg: "bg-rose-600",
            accent: "bg-rose-200/30"
        },
        emerald: {
            text: "text-emerald-700",
            bg: "bg-emerald-50",
            border: "border-emerald-200",
            shadow: "shadow-emerald-100",
            iconBg: "bg-emerald-600",
            accent: "bg-emerald-200/30"
        },
        slate: {
            text: "text-slate-700",
            bg: "bg-slate-50",
            border: "border-slate-200",
            shadow: "shadow-slate-100",
            iconBg: "bg-slate-600",
            accent: "bg-slate-200/30"
        }
    };

    const v = colorVariants[color] || colorVariants.blue;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay }}
            whileHover={{ y: -10 }}
            className="group"
        >
            <Link
                to={`/student/${link}`}
                className={`block h-full p-8 ${v.bg} backdrop-blur-md rounded-[3rem] border-2 ${v.border} border-white shadow-2xl ${v.shadow} hover:shadow-hover transition-all duration-500 overflow-hidden relative`}
            >
                {/* Visual Polish - Watermark Icon */}
                <div className={`absolute -right-8 -bottom-8 opacity-10 group-hover:opacity-20 transition-opacity duration-500 scale-[2.5] rotate-12 ${v.text}`}>
                    {icon}
                </div>

                <div className="flex flex-col h-full gap-8 relative z-10">
                    <div className={`p-4 w-fit rounded-2xl shadow-lg transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 ${v.iconBg} text-white`}>
                        {icon}
                    </div>

                    <div>
                        <h2 className={`text-2xl font-black transition-colors uppercase tracking-wider group-hover:translate-x-1 duration-300 ${v.text}`}>
                            {title}
                        </h2>
                        <p className="text-sm text-gray-700 font-bold mt-3 leading-relaxed">
                            Manage your {title.toLowerCase()} and track your progress effortlessly.
                        </p>
                    </div>

                    <div className="mt-auto pt-8 flex items-center justify-between border-t border-black/5">
                        <span className="text-[10px] font-black text-gray-800 uppercase tracking-widest group-hover:text-blue-600 transition-colors">Launch Module</span>
                        <motion.div
                            animate={{ x: [0, 5, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            className={`p-2 rounded-xl text-white ${v.iconBg} shadow-lg`}
                        >
                            <CalendarCheck size={14} />
                        </motion.div>
                    </div>
                </div>

                {/* Decorative background element */}
                <div className={`absolute top-0 right-0 -mr-16 -mt-16 w-40 h-40 ${v.accent} rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700`} />
            </Link>
        </motion.div>
    );
}
