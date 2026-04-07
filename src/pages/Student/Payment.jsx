import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../../components/Navbar";

export default function Payments() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchPayments = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    setError("Please log in to view payments.");
                    setLoading(false);
                    return;
                }

                // Use the new student-specific endpoint
                const response = await axios.get(
                    `${import.meta.env.VITE_API_URL}my-payments`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setPayments(response.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching payments:", err);
                setError(err.response?.data?.message || "Failed to load payment data");
                setLoading(false);
            }
        };

        fetchPayments();
    }, []);

    return (
        <>
            <Navbar /><br /><br />

            <div className="min-h-screen bg-gray-105 p-6"><br />
                <h2 className="text-3xl font-bold mb-6">💰 Payments</h2>

                {loading && (
                    <div className="text-center py-8">
                        <p className="text-gray-700">Loading payments...</p>
                    </div>
                )}

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        {error}
                    </div>
                )}

                {!loading && !error && payments.length === 0 && (
                    <div className="bg-white p-8 rounded-xl shadow text-center">
                        <p className="text-gray-700">No payment records found.</p>
                    </div>
                )}

                {!loading && !error && payments.length > 0 && (
                    <div className="bg-white rounded-xl shadow overflow-hidden max-w-5xl mx-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr className="border-b">
                                    <th className="p-4 text-left text-blue-800">Amount</th>
                                    <th className="p-4 text-left  text-blue-800">Mode</th>
                                    <th className="p-4 text-left  text-blue-800">Status</th>
                                    <th className="p-4 text-left  text-blue-800" >Receipt Number</th>
                                    <th className="p-4 text-left  text-blue-800">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.map((p, i) => (
                                    <tr key={i} className={`hover:bg-gray-50 ${i === payments.length - 1 ? "" : "border-b"}`}>
                                        <td className="p-4">₹{p.amount}</td>
                                        <td className="p-4">{p.paymentMode}</td>

                                        <td className="p-4">
                                            <span className={`font-bold ${p.status === "Paid" ? "text-green-600" : "text-red-600"
                                                }`}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td className="p-4">{p.receiptNumber}</td>

                                        <td className="p-4">
                                            {p.paymentDate
                                                ? new Date(p.paymentDate).toLocaleDateString()
                                                : "N/A"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    );
}
