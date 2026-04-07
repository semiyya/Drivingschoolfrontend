import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../../components/Navbar";

export default function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const studentId = localStorage.getItem("studentId") || localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  const getAttendance = async () => {
    try {
      if (!studentId || !token) {
        setError("Student info missing. Please login again.");
        setLoading(false);
        return;
      }

      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}attendance/students/${studentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setAttendance(res.data);

      // 🔥 summary → latest attendance record-il ninn edukkunnu
      if (res.data.length > 0) {
        setSummary(res.data[0].summary);
      }

      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Error fetching attendance data");
      setLoading(false);
    }
  };

  useEffect(() => {
    getAttendance();
  }, []);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-105 p-6">
        <h2 className="text-3xl font-bold mb-6">📅 My Attendance</h2>

        {/* Loading */}
        {loading && <p className="text-gray-700">Loading attendance...</p>}

        {/* Error */}
        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded mb-4">
            {error}
          </div>
        )}

        {/* ✅ Summary */}
        {!loading && !error && summary && (
          <div className="bg-white p-6 rounded-xl shadow mb-8 grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            <div>
              <p className="text-gray-600 text-sm">Total Classes</p>
              <p className="text-xl font-bold">{summary.totalClasses}</p>
            </div>

            <div>
              <p className="text-gray-600 text-sm">Attended</p>
              <p className="text-xl font-bold text-green-600">
                {summary.attendance}
              </p>
            </div>

            <div>
              <p className="text-gray-600 text-sm">Extra Allowed</p>
              <p className="text-xl font-bold">
                {summary.extraClassesAllowed}
              </p>
            </div>

            <div>
              <p className="text-gray-600 text-sm">Extra Used</p>
              <p className="text-xl font-bold text-orange-600">
                {summary.extraClassesUsed}
              </p>
            </div>

            <div>
              <p className="text-gray-600 text-sm">Status</p>
              <p
                className={`font-bold ${summary.progressStatus === "Completed"
                  ? "text-green-700"
                  : "text-blue-700"
                  }`}
              >
                {summary.progressStatus}
              </p>
            </div>
          </div>
        )}

        {/* 📋 Attendance History */}
        {!loading && !error && attendance.length > 0 && (
          <div className="bg-white rounded-xl shadow w-1/2 mx-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-600 text-white">
                  <th className="p-3 text-left">Date</th>
                  <th className="p-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((a, i) => (
                  <tr key={i} className="border-b last:border-b-0">
                    <td className="p-3">
                      {new Date(a.date).toDateString()}
                    </td>
                    <td
                      className={`p-3 font-bold ${a.status === "Present"
                        ? "text-green-600"
                        : "text-red-600"
                        }`}
                    >
                      {a.status}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && attendance.length === 0 && (
          <p className="text-gray-600">No attendance records found.</p>
        )}
      </div>
    </>
  );
}
