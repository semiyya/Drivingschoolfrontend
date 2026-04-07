import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function OurTeam() {
    const [instructors, setInstructors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInstructors = async () => {
            try {
                const response = await axios.get(`${import.meta.env.VITE_API_URL}instructors`);
                setInstructors(response.data);
            } catch (error) {
                console.error("Error fetching instructors:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchInstructors();
    }, []);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
    );
    return (
        <>
            
            <div className="min-h-screen bg-gray-100 py-17 px-5">
                <h1 className="text-3xl md:text-4xl font-bold text-center mb-10">
                    Meet Our Professional Instructors
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {instructors.map((inst) => (
                        <div
                            key={inst._id}
                            className="bg-white shadow-lg rounded-2xl p-6 text-center hover:shadow-2xl transition flex flex-col items-center"
                        >
                            {inst.image ? (
                                <img
                                    src={inst.image}
                                    alt={inst.name}
                                    className="w-32 h-32 mx-auto rounded-full object-cover mb-4 shadow-md"
                                />
                            ) : (
                                <div className="w-32 h-32 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-4xl font-bold mb-4 shadow-inner">
                                    {inst.name?.charAt(0) || "I"}
                                </div>
                            )}

                            <h2 className="text-xl font-semibold">{inst.name}</h2>
                            <p className="text-gray-600">{inst.experience} Years Experience</p>
                            <p className="text-gray-600 font-medium">{inst.license}</p>

                            <p className="mt-3 text-sm text-gray-500 line-clamp-3">
                                {inst.about}
                            </p>

                            <Link
                                to={`/instructor-details/${inst._id}`}
                                className="inline-block mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 w-full font-semibold transition-colors"
                            >
                                View More
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
