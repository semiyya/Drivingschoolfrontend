import { useState } from "react";
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    Car,
    LayoutDashboard,
    Users,
    UserCheck,
    Calendar,
    CreditCard,
    ClipboardCheck,
    ChevronRight,
    Menu,
    X,
    LogOut,
    Home,
} from "lucide-react";
import NotificationBell from "./NotificationBell";

const navItems = [
    { title: "Dashboard", icon: <LayoutDashboard size={20} />, link: "/admin/dashboard", exact: true },
    { title: "Students", icon: <Users size={20} />, link: "/admin/students" },
    { title: "Instructors", icon: <UserCheck size={20} />, link: "/admin/instructors" },
    { title: "Schedules", icon: <Calendar size={20} />, link: "/admin/schedule" },
    { title: "Payments", icon: <CreditCard size={20} />, link: "/admin/payments" },
    { title: "Fleet", icon: <Car size={20} />, link: "/admin/vehicle" },
    { title: "Attendance", icon: <ClipboardCheck size={20} />, link: "/admin/attendance" },
];

export default function AdminLayout() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        if (window.confirm("Are you sure you want to logout?")) {
            localStorage.clear();
            navigate("/login");
        }
    };

    const isActive = (link, exact) => {
        if (exact) return location.pathname === link;
        return location.pathname.startsWith(link);
    };

    return (
        <div className="flex min-h-screen bg-gray-105 text-slate-900 overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-50 blur-[120px] rounded-full opacity-60" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-sky-50 blur-[120px] rounded-full opacity-60" />
            </div>

            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* ── STICKY SIDEBAR ── */}
            <aside
                className={`
          fixed top-0 left-0 h-screen w-72 bg-slate-950 border-r border-white/5 z-50
          transition-transform duration-500 ease-out shadow-2xl shadow-indigo-950/20
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          flex flex-col
        `}
            >
                {/* Mobile close button */}
                <div className="flex items-center justify-between p-8 lg:hidden">
                    <h2 className="text-xl font-black tracking-tight text-white uppercase italic">DriveMaster</h2>
                    <button
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="p-2 text-slate-400 hover:text-white transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Sidebar content */}
                <div className="p-8 pt-0 lg:pt-8 flex-1 overflow-y-auto custom-scrollbar">
                    {/* Logo */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="hidden lg:flex items-center gap-3 mb-12"
                    >
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/40 transform -rotate-3">
                            <Car className="text-white" size={22} />
                        </div>
                        <h2 className="text-xl font-black tracking-tight text-white uppercase italic">
                            DriveMaster
                        </h2>
                    </motion.div>

                    {/* Nav */}
                    <nav className="space-y-1">
                        <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500 font-extrabold mb-4 px-3">
                            Admin Panel
                        </div>
                        {navItems.map((item, index) => {
                            const active = isActive(item.link, item.exact);
                            return (
                                <Link
                                    key={index}
                                    to={item.link}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`
                    flex items-center justify-between group p-3.5 rounded-xl transition-all duration-300
                    ${active
                                            ? "bg-indigo-600 text-white shadow-xl shadow-indigo-600/20"
                                            : "text-slate-400 hover:bg-white/5 hover:text-white"
                                        }
                  `}
                                >
                                    <div className="flex items-center gap-4">
                                        <span
                                            className={`transition-colors duration-300 ${active
                                                ? "text-white"
                                                : "text-slate-600 group-hover:text-indigo-400"
                                                }`}
                                        >
                                            {item.icon}
                                        </span>
                                        <span className="text-[11px] font-black uppercase tracking-widest">
                                            {item.title}
                                        </span>
                                    </div>
                                    <ChevronRight
                                        size={14}
                                        className={`transition-all ${active
                                            ? "opacity-100 translate-x-0 text-white"
                                            : "opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 text-indigo-400"
                                            }`}
                                    />
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Bottom: status + logout */}
                <div className="p-8 pt-0">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 p-4 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all duration-300 group"
                    >
                        <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
                        <span className="text-xs font-black uppercase tracking-widest">Terminate Session</span>
                    </button>
                </div>
            </aside>

            {/* ── RIGHT SIDE: header + page content ── */}
            <div className="flex-1 flex flex-col min-h-screen overflow-hidden z-10 lg:ml-72">
                {/* Sticky top header */}
                <header className="sticky top-0 px-4 lg:px-8 py-4 flex justify-between items-center bg-slate-900/90 backdrop-blur-xl z-30 border-b border-white/5 shadow-2xl shadow-slate-950/20 flex-shrink-0">
                    <div className="flex items-center gap-4">
                        {/* Mobile burger */}
                        <button
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="p-2.5 rounded-xl bg-white/5 text-white hover:bg-white/10 transition-all lg:hidden border border-white/10"
                        >
                            <Menu size={20} />
                        </button>
                        <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }}>
                            <h1 className="text-lg lg:text-2xl font-black text-white tracking-tight uppercase italic truncate max-w-[160px] sm:max-w-none">
                                Admin Dashboard
                            </h1>
                            <p className="text-slate-400 text-[10px] font-bold mt-0.5 tracking-wide hidden sm:block">
                                System-wide monitoring &amp; control center
                            </p>
                        </motion.div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => navigate("/")}
                                className="p-3 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all"
                                aria-label="Go to Home"
                            >
                                <Home size={20} />
                            </button>
                            <NotificationBell />
                        </div>
                        <div className="flex flex-col text-right">
                            <span className="text-xs font-black text-white">Master Admin</span>
                            <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-[0.2em]">
                                Level 04 Clearance
                            </span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/5 p-0.5 border border-white/10 shadow-lg">
                            <div className="w-full h-full rounded-lg bg-slate-800 flex items-center justify-center overflow-hidden">
                                <img
                                    src="https://ui-avatars.com/api/?name=Admin&background=4F46E5&color=fff"
                                    alt="Avatar"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page content rendered here */}
                <main className="flex-1 overflow-y-auto custom-scrollbar bg-gray-105">
                    <Outlet />
                </main>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #475569; }
      `}} />
        </div>
    );
}
