import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../../components/Navbar";

export default function DrivingTest() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const studentId = localStorage.getItem("studentId") || localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchTests = async () => {
      try {
        if (!studentId || !token) {
          setError("Session expired. Please login again.");
          setLoading(false);
          return;
        }

        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}driving-test/${studentId}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        // The backend returns an array of drivingTest objects, each has a .tests array
        // We want to flatten these or just show the latest one.
        // Based on backend: DrivingTest.find({ student: studentId })
        setTests(res.data);
      } catch (err) {
        console.error("Driving Test Error:", err);
        setError(err.response?.data?.message || "No driving tests found.");
      } finally {
        setLoading(false);
      }
    };

    fetchTests();
  }, [studentId, token]);

  return (
    <div className="min-h-screen bg-gray-105 text-slate-700">
      <Navbar /><br /><br />
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-black mb-10 text-slate-900 flex items-center gap-4 tracking-tighter">
            <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
              <span className="text-2xl">📝</span>
            </div>
            Driving Test Details
          </h2>

          {loading ? (
            <div className="text-center py-32">
              <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-600 border-r-4 border-r-transparent mx-auto"></div>
              <p className="mt-6 text-slate-600 font-bold uppercase tracking-widest text-xs">Synchronizing Schedules...</p>
            </div>
          ) : error ? (
            <div className="bg-white p-16 rounded-[2.5rem] shadow-sm text-center border border-slate-200">
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl">⚠️</span>
              </div>
              <p className="text-slate-700 text-lg font-medium mb-8 max-w-sm mx-auto">{error}</p>
              <button
                onClick={() => window.history.back()}
                className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-black hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-200"
              >
                RETURN TO BRIDGE
              </button>
            </div>
          ) : (
            <div className="space-y-10">
              {tests.map((drivingDoc, idx) => (
                <div key={idx} className="bg-white rounded-[3rem] shadow-sm overflow-hidden border border-slate-200 group hover:shadow-md transition-shadow duration-500">
                  <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-10 text-white flex justify-between items-center">
                    <div>
                      <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mb-2">Protocol Date</p>
                      <h3 className="text-3xl font-black tracking-tighter">
                        {new Date(drivingDoc.testDate).toLocaleDateString(undefined, {
                          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                        })}
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className={`px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${drivingDoc.status === "ACTIVE"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-red-500/10 text-red-400 border-red-500/20"
                        }`}>
                        {drivingDoc.status}
                      </span>
                    </div>
                  </div>

                  <div className="p-10 grid md:grid-cols-2 gap-8 bg-slate-50/30">
                    {drivingDoc.tests.map((t, i) => (
                      <div key={i} className="relative p-8 rounded-[2.5rem] bg-white border border-slate-200 group-hover:border-blue-200 transition-all hover:shadow-sm">
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Classification</p>
                            <h4 className="text-3xl font-black text-slate-900 tracking-tight">{t.vehicleType}</h4>
                          </div>
                          <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-tighter ${t.result === "PASS" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" :
                            t.result === "FAIL" ? "bg-red-50 text-red-600 border border-red-100" : "bg-amber-50 text-amber-600 border border-amber-100"
                            }`}>
                            {t.result}
                          </span>
                        </div>
                        {t.remarks && (
                          <div className="mt-2 p-4 bg-slate-50 rounded-2xl text-sm text-slate-600 font-medium italic border-l-4 border-blue-500/30">
                            "{t.remarks}"
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
