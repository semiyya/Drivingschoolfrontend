import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { motion } from "framer-motion";
import {
  User,
  Clock,
  Users,
  CalendarCheck,
  ClipboardList,
  CheckCircle,
  BookOpen,
  LayoutDashboard,
  Home
} from "lucide-react";

export default function InstructorDashboard() {
  const navigate = useNavigate();
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  return (
    <div className="min-h-screen bg-gray-105 pb-20">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12 pt-32">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-6 mb-20"
        >
          <div className="p-5 bg-white rounded-3xl shadow-xl shadow-slate-200/50">
            <LayoutDashboard className="w-10 h-10 text-slate-900" />
          </div>
          <div>
            <h1 className="text-6xl font-black tracking-tight text-slate-900 uppercase">
              Instructor Hub
            </h1>
            <p className="text-slate-500 font-bold mt-2 text-lg">Your instructor management portal</p>
          </div>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10"
        >
          <DashboardCard
            title="My Profile"
            desc="View and update your profile"
            link="/instructor/profile"
            icon={<User className="w-6 h-6" />}
            color="blue"
          />

          <DashboardCard
            title="My Schedule"
            desc="View your driving schedule"
            link="/instructor/schedule"
            icon={<Clock className="w-6 h-6" />}
            color="indigo"
          />

          <DashboardCard
            title="My Students"
            desc="View students and their details"
            link="/instructor/students"
            icon={<Users className="w-6 h-6" />}
            color="blue"
          />

          <DashboardCard
            title="Attendance"
            desc="Mark and view attendance"
            link="/instructor/attendance"
            icon={<CalendarCheck className="w-6 h-6" />}
            color="rose"
          />

          <DashboardCard
            title="Driving Test"
            desc="Update driving test status"
            link="/instructor/driving-test"
            icon={<ClipboardList className="w-6 h-6" />}
            color="slate"
          />

          <DashboardCard
            title="Eligibility"
            desc="Check student eligibility status"
            link="/instructor/students"
            icon={<CheckCircle className="w-6 h-6" />}
            color="blue"
          />

          <DashboardCard
            title="Study Tools"
            desc="Upload & Manage materials"
            link="/instructor/study-material"
            icon={<BookOpen className="w-6 h-6" />}
            color="indigo"
          />
        </motion.div>
      </main>
    </div>
  );
}

function DashboardCard({ title, desc, link, icon, color, delay }) {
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

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <motion.div
      variants={itemVariants}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -10 }}
      className="group"
    >
      <Link
        to={link}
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
              {desc}
            </p>
          </div>

          <div className="mt-auto pt-8 flex items-center justify-between border-t border-black/5">
            <span className="text-[10px] font-black text-gray-800 uppercase tracking-widest group-hover:text-blue-600 transition-colors">Open Portal</span>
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
