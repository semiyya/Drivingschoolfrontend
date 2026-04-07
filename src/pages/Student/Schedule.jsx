import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../../components/Navbar";
import {
  Calendar,
  Clock,
  User,
  Car,
  Activity,
  ChevronRight
} from "lucide-react";

export default function Schedule() {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("All");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const getSchedule = async () => {
      try {
        if (!token) {
          setError("No authentication token found. Please log in.");
          setLoading(false);
          return;
        }

        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}my-schedule`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        setSchedule(res.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching schedule:", error);
        setError("Error fetching schedule data. Please try again later.");
        setLoading(false);
      }
    };

    getSchedule();
  }, [token]);

  const filteredSchedule = filter === "All"
    ? schedule
    : schedule.filter(s => s.type === filter || s.status === filter);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  return (
    <div className="min-h-screen bg-gray-105 pb-20">
      <Navbar /><br /><br />

      <div className="max-w-6xl mx-auto px-6 py-12 mt-10">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h2 className="text-4xl font-black text-gray-900 tracking-tight flex items-center gap-4">
              <Calendar className="text-indigo-600" size={32} />
              Training Schedule
            </h2>
            <p className="text-gray-600 font-bold mt-2 ml-12">Manage your upcoming driving sessions and tests</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 bg-white/50 backdrop-blur-md p-2 rounded-2xl border border-white/20 shadow-sm"
          >
            {["All", "CLASS", "TEST"].map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-6 py-2 rounded-xl text-xs font-black tracking-widest uppercase transition-all ${filter === type
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                  : "text-gray-500 hover:text-indigo-600 hover:bg-white"
                  }`}
              >
                {type}
              </button>
            ))}
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4" />
              <p className="text-indigo-600 font-black tracking-widest uppercase text-sm">Syncing Schedule...</p>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-red-50 border border-red-100 p-8 rounded-[2rem] text-center"
            >
              <p className="text-red-600 font-black">{error}</p>
            </motion.div>
          ) : filteredSchedule.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/80 backdrop-blur-md p-16 rounded-[3rem] border border-white shadow-xl text-center max-w-2xl mx-auto"
            >
              <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Calendar size={40} className="text-gray-400" />
              </div>
              <h3 className="text-2xl font-black text-gray-800 mb-2">No Sessions Found</h3>
              <p className="text-gray-600 font-bold mb-8">Your schedule is currently clear. Contact your instructor to book a session.</p>
            </motion.div>
          ) : (
            <motion.div
              key="grid"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
            >
              {filteredSchedule.map((s, i) => (
                <motion.div
                  key={i}
                  variants={itemVariants}
                  whileHover={{ y: -10 }}
                  className="group relative bg-white/80 backdrop-blur-lg rounded-[2.5rem] p-8 border border-white shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden"
                >
                  {/* Type Indicator */}
                  <div className={`absolute top-0 right-0 px-8 py-2 rounded-bl-3xl text-[10px] font-black tracking-[0.2em] uppercase text-white shadow-lg ${s.type === 'TEST' ? 'bg-rose-500' : 'bg-indigo-600'
                    }`}>
                    {s.type}
                  </div>

                  <div className="flex flex-col h-full">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-500">
                        <Calendar size={24} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-gray-600 tracking-widest uppercase mb-1">Session Date</p>
                        <p className="text-lg font-black text-gray-900">{new Date(s.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      </div>
                    </div>

                    <div className="space-y-6 flex-1">
                      <div className="flex items-center gap-4">
                        <Clock size={16} className="text-blue-600" />
                        <span className="text-sm font-black text-red-700">{s.startTime}AM - {s.endTime}AM</span>
                      </div>

                      <div className="flex items-center gap-4">
                        <User size={16} className="text-blue-600" />
                        <div>
                          <p className="text-[10px] font-black text-gray-600 tracking-widest uppercase">Expert Instructor</p>
                          <p className="text-sm font-black text-gray-800">{s.instructor?.name || "Not Assigned"}</p>
                        </div>
                      </div>

                      {s.vehicle && (
                        <div className="mt-4 pt-4 border-t border-gray-50 flex flex-col gap-3">
                          <p className="text-[10px] font-black text-gray-400 tracking-widest uppercase mb-1">Training Vehicle</p>
                          <div className="flex items-center gap-4">
                            {s.vehicle?.image ? (
                              <img src={s.vehicle.image} alt="Vehicle" className="w-14 h-14 rounded-xl object-cover border border-gray-100 shadow-sm shrink-0" />
                            ) : (
                              <div className="w-14 h-14 shrink-0 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-100 font-bold text-xl">
                                🚗
                              </div>
                            )}
                            <div className="flex flex-col">
                              <p className="font-bold text-gray-800 flex items-center gap-1.5">{s.vehicle?.model || "N/A"} <span className="text-gray-400 font-medium text-xs whitespace-nowrap">({s.vehicle?.type})</span></p>
                              <div className="flex flex-wrap items-center gap-2 mt-1">
                                <span className="text-[10px] text-gray-600 font-black uppercase tracking-widest bg-gray-100/80 px-2 py-0.5 rounded-md border border-gray-200">
                                  {s.vehicle?.vehicleNumber || "NO PLATE"}
                                </span>

                                {s.vehicle?.status && (
                                  <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md border ${s.vehicle.status === 'Available' ? 'bg-green-50 border-green-100' :
                                      s.vehicle.status === 'Maintenance' ? 'bg-amber-50 border-amber-100' :
                                        'bg-red-50 border-red-100'
                                    }`}>
                                    <span className={`w-2 h-2 rounded-full ${s.vehicle.status === 'Available' ? 'bg-green-500 animate-pulse' :
                                        s.vehicle.status === 'Maintenance' ? 'bg-amber-500' :
                                          'bg-red-500'
                                      }`}></span>
                                    <span className={`text-[9px] font-black uppercase tracking-widest ${s.vehicle.status === 'Available' ? 'text-green-700' :
                                        s.vehicle.status === 'Maintenance' ? 'text-amber-700' :
                                          'text-red-700'
                                      }`}>
                                      {s.vehicle.status}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-10 pt-6 border-t border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Activity size={14} className={
                          s.status === "Completed" ? "text-emerald-500" :
                            s.status === "Cancelled" ? "text-rose-500" : "text-amber-500"
                        } />
                        <span className={`text-[10px] font-black tracking-widest uppercase ${s.status === "Completed" ? "text-emerald-600" :
                          s.status === "Cancelled" ? "text-rose-600" : "text-amber-600"
                          }`}>
                          {s.status}
                        </span>
                      </div>
                      <motion.button
                        whileHover={{ x: 5 }}
                        className="text-indigo-600 p-2 bg-indigo-50 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm"
                      >
                        <ChevronRight size={16} />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
