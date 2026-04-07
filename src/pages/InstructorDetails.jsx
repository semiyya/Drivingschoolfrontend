import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

export default function InstructorDetails() {
    const { id } = useParams();
    const [instructor, setInstructor] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInstructor = async () => {
            try {
                const response = await axios.get(`${import.meta.env.VITE_API_URL}instructors/${id}`);
                setInstructor(response.data);
            } catch (error) {
                console.error("Error fetching instructor details:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchInstructor();
    }, [id]);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
    );

    if (!instructor) return (
        <div className="min-h-screen flex items-center justify-center">
            <h2 className="text-2xl font-bold text-gray-800">Instructor Not Found</h2>
        </div>
    );

    return (
        <>
            <br /><br />
            <div className="min-h-screen bg-gray-100 py-12 px-6">
                <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl p-8">

                    <div className="text-center">
                        {instructor.image ? (
                            <img
                                src={instructor.image}
                                alt={instructor.name}
                                className="w-40 h-40 mx-auto rounded-full object-cover mb-4 border-4 border-blue-100 shadow-md"
                            />
                        ) : (
                            <div className="w-40 h-40 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-5xl font-bold mb-4 border-4 border-blue-100 shadow-inner">
                                {instructor.name?.charAt(0) || "I"}
                            </div>
                        )}

                        <h1 className="text-3xl font-bold">{instructor.name}</h1>
                        <p className="text-gray-600 mt-2 font-medium">{instructor.experience} Years Experience</p>
                        <p className="text-gray-500">{instructor.license}</p>
                    </div>

                    <div className="mt-8 border-t pt-8 grid md:grid-cols-2 gap-6 text-gray-700">
                        <div>
                            <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-2">Contact Info</h3>
                            <p className="font-medium"><strong>Phone:</strong> {instructor.phone}</p>
                            <p className="font-medium"><strong>Email:</strong> {instructor.userId?.email || "N/A"}</p>
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-2">Biography</h3>
                            <p className="leading-relaxed">{instructor.about || "No biography provided."}</p>
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
}
