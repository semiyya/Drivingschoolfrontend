import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../../components/Navbar";

export default function LicenseEligibility() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const studentId = id || localStorage.getItem("studentId") || localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const checkEligibility = async () => {
      try {
        if (!studentId || !token) {
          setError("Session expired. Please login again.");
          setLoading(false);
          return;
        }

        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}license-eligibility/${studentId}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setData(res.data);
      } catch (err) {
        console.error("Eligibility Error:", err);
        setError(err.response?.data?.message || "Failed to check eligibility");
      } finally {
        setLoading(false);
      }
    };

    checkEligibility();
  }, [studentId, token]);

  return (
    <>
      <Navbar /><br /><br />
      <div className="min-h-screen bg-gray-105 p-6 flex items-center justify-center">
        <div className="max-w-2xl w-full bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-2xl border border-white/20">
          <h2 className="text-4xl font-extrabold mb-8 text-center text-gray-800 tracking-tight">
            🎫 License Eligibility
          </h2>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600 font-medium">Analyzing your progress...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-xl">
              <p className="text-red-700 font-bold">{error}</p>
              <p className="text-sm text-red-600 mt-2">Ensure you have an active driving test scheduled.</p>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="text-center">
                <div className={`inline-block px-8 py-4 rounded-3xl text-2xl font-black uppercase shadow-lg ${data.eligibleForLicense
                  ? "bg-green-100 text-green-700 ring-4 ring-green-50"
                  : "bg-orange-100 text-orange-700 ring-4 ring-orange-50"
                  }`}>
                  {data.eligibleForLicense ? "🏆 Eligible" : "⏳ Pending"}
                </div>
              </div>

              <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                <p className="text-xl text-gray-800 text-center font-medium leading-relaxed">
                  {data.message}
                </p>
              </div>

              {!data.eligibleForLicense && (
                <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 border-dashed">
                  <h4 className="text-blue-800 font-bold mb-2 flex items-center gap-2">
                    💡 Requirements
                  </h4>
                  <p className="text-blue-700 text-sm leading-relaxed">
                    To become eligible for your license, you must successfully pass all tests in your scheduled training program (Bike, Car, or Both).
                  </p>
                </div>
              )}

              <div className="pt-4 flex justify-center">
                <button
                  onClick={() => window.history.back()}
                  className="px-8 py-3 bg-gray-800 text-white rounded-xl font-bold hover:bg-black transition-all active:scale-95 shadow-xl"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
