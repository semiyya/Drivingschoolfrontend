import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../../components/Navbar";
import {
  Car,
  Bike,
  ShieldCheck,
  Activity,
  Info,
  CheckCircle2,
  AlertCircle,
  Gauge
} from "lucide-react";

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        if (!token) {
          setError("Authentication required.");
          setLoading(false);
          return;
        }

        const res = await axios.get(`${import.meta.env.VITE_API_URL}vehicle`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setVehicles(res.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching vehicles:", err);
        setError("Failed to load vehicle data.");
        setLoading(false);
      }
    };

    fetchVehicles();
  }, [token]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="min-h-screen bg-gray-105 pb-20">
      <Navbar /><br /><br />

      <div className="max-w-6xl mx-auto px-6 py-12 mt-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6"
        >
          <div>
            <h2 className="text-4xl font-black text-blue-900 tracking-tight flex items-center gap-4">
              <div className="flex gap-2">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg border border-blue-100">
                  <Car className="text-blue-600" size={28} />
                </div>
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg border border-blue-100">
                  <Bike className="text-blue-600" size={28} />
                </div>
              </div>
              Training Fleet
            </h2>
            <p className="text-gray-700 font-bold mt-2 ml-2">Explore our modern fleet of instruction vehicles</p>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4" />
              <p className="text-indigo-600 font-black tracking-widest uppercase text-sm">Inspecting Fleet...</p>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-red-50 border border-red-100 p-8 rounded-[2rem] text-center max-w-md mx-auto"
            >
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <p className="text-red-600 font-black">{error}</p>
            </motion.div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
            >
              {vehicles.map((v, i) => {
                const isBike = v.type?.toLowerCase().includes('bike') || v.type?.toLowerCase().includes('two');

                return (
                  <motion.div
                    key={v._id}
                    variants={itemVariants}
                    whileHover={{ y: -10 }}
                    className="group relative bg-white/80 backdrop-blur-lg rounded-[2.5rem] p-8 border border-white shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-6">
                      <div className={`w-3 h-3 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.1)] ${v.status === 'Available' ? 'bg-green-600 animate-pulse' : 'bg-amber-500'
                        }`} />
                    </div>

                    <div className="flex flex-col h-full">
                      <div className="flex items-center gap-5 mb-8">
                        <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                          {isBike ? <Bike size={24} /> : <Car size={24} />}
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-gray-700 tracking-widest uppercase mb-1">Registration</p>
                          <p className="text-lg font-black text-gray-900 leading-tight">{v.vehicleNumber}</p>
                        </div>
                      </div>

                      <div className="space-y-6 flex-1">
                        <div className="flex items-center gap-4">
                          <Info size={16} className="text-blue-600" />
                          <div>
                            <p className="text-[10px] font-black text-gray-700 tracking-widest uppercase">Make & Model</p>
                            <p className="text-sm font-black text-gray-800">{v.model || "Standard Edition"}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <Gauge size={16} className="text-blue-600" />
                          <div>
                            <p className="text-[10px] font-black text-gray-700 tracking-widest uppercase">Vehicle Class</p>
                            <p className="text-sm font-black text-gray-800 uppercase tracking-tight">{v.type}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <ShieldCheck size={16} className="text-blue-600" />
                          <div>
                            <p className="text-[10px] font-black text-gray-700 tracking-widest uppercase">Service Status</p>
                            <p className="text-sm font-black text-gray-800">{v.status}</p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-10 pt-6 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-green-600" />
                          <span className="text-[10px] font-black tracking-widest uppercase text-green-600">Verified Unit</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
