import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import axios from "axios";

export default function InstructorStudents() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await axios.get(`${import.meta.env.VITE_API_URL}instructors/students`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStudents(response.data);
            } catch (err) {
                setError("Failed to load students");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchStudents();
    }, []);

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-gray-105 p-6 pt-20">
                <div className="max-w-6xl mx-auto">
                    <div className="flex items-center justify-between mb-6">
                        <h1 className="text-3xl font-bold">
                            👥 My Students
                        </h1>
                        <div className="flex items-center gap-2 px-4 py-2 bg-white/40 backdrop-blur-md rounded-xl border border-white/20 shadow-sm">
                            <span className="text-xs font-black text-indigo-700 tracking-widest uppercase">Instructor View</span>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-10">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                            <p className="mt-4 text-gray-600">Loading students...</p>
                        </div>
                    ) : error ? (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
                            <strong className="font-bold">Error!</strong>
                            <span className="block sm:inline">{error}</span>
                        </div>
                    ) : students.length === 0 ? (
                        <div className="bg-white p-10 rounded-xl shadow text-center">
                            <p className="text-gray-500 text-xl mb-4">No students assigned to you yet.</p>
                            <div className="text-sm text-gray-400 bg-gray-50 p-4 inline-block rounded">
                                <p>Diagnostic Info:</p>
                                <p>Your User ID: {localStorage.getItem("userId")}</p>
                                <p>If you believe this is an error, please contact the administrator to ensure students are assigned to your profile correctly.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl shadow overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-gray-800 text-white">
                                    <tr>
                                        <th className="p-4 text-left">Name</th>
                                        <th className="p-4 text-left">Verification</th>
                                        <th className="p-4 text-left">Progress</th>
                                        <th className="p-4 text-left">License Eligibility</th>
                                        <th className="p-4 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {students.map((student) => (
                                        <tr key={student._id} className="border-b hover:bg-gray-50">
                                            <td className="p-4 font-medium">
                                                {student.name || student.userId?.name || "Unknown Student"}
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${student.isVerified ? "bg-emerald-100 text-emerald-700 border border-emerald-200" : "bg-gray-100 text-gray-400 border border-gray-200"}`}>
                                                    {student.isVerified ? "Verified ✅" : "Unverified"}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${student.progressStatus === "Completed" ? "bg-green-100 text-green-700" :
                                                    student.progressStatus === "In Progress" ? "bg-blue-100 text-blue-700" :
                                                        "bg-gray-100 text-gray-700"
                                                    }`}>
                                                    {student.progressStatus}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${student.isEligibleForLicense ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                                                    }`}>
                                                    {student.isEligibleForLicense ? "Eligible" : "Not Eligible"}
                                                </span>
                                            </td>
                                            <td className="p-6 text-center">
                                                <div className="flex flex-col gap-2">
                                                    <Link
                                                        to={`/instructor/student/${student._id}`}
                                                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-md font-bold text-xs"
                                                    >
                                                        View Details
                                                    </Link>
                                                    <Link
                                                        to={`/instructor/license/${student._id}`}
                                                        className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition shadow-md font-bold text-xs"
                                                    >
                                                        Eligibility
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
