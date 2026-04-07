import { useState } from "react";
import axios from "axios";

export default function ContactUs() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        message: "",
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL}contact`, formData);
            if (res.data.success) {
                alert("Message submitted successfully");
                setFormData({ name: "", email: "", phone: "", message: "" });
            }
        } catch (error) {
            console.error("Submission error:", error);
            alert(error.response?.data?.message || "Failed to send message");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>

            <div className="min-h-screen bg-gray-100 py-12 px-6">
                <div className="max-w-6xl mx-auto">

                    {/* Heading */}
                    <div className="text-center mb-12">
                        <h1 className="text-4xl font-bold text-gray-800">
                            Contact Drive Own
                        </h1>
                        <p className="text-gray-600 mt-3">
                            Have questions about admission, schedules, or fees? Get in touch with us!
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 bg-white shadow-lg rounded-2xl p-6 sm:p-8">

                        {/* Contact Form */}
                        <div>
                            <h2 className="text-2xl font-semibold mb-6">Send Us a Message</h2>

                            <form onSubmit={handleSubmit} className="space-y-5">

                                <div>
                                    <label className="block mb-1 font-medium">Full Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter your name"
                                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block mb-1 font-medium">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter your email"
                                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block mb-1 font-medium">Phone Number</label>
                                    <input
                                        type="text"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="Enter your phone number"
                                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block mb-1 font-medium">Message</label>
                                    <textarea
                                        rows="4"
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
                                        required
                                        placeholder="Write your message..."
                                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    ></textarea>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition disabled:bg-blue-400"
                                >
                                    {loading ? "Sending..." : "Send Message"}
                                </button>

                            </form>
                        </div>

                        {/* Contact Info */}
                        <div className="bg-blue-200 rounded-xl p-6">
                            <h2 className="text-2xl font-semibold mb-6">Contact Information</h2>

                            <div className="space-y-5 text-gray-700">
                                <p>
                                    📍 <strong>Address:</strong><br />
                                    Drive Own,<br />
                                    Perinthalmanna,Malappuram, Kerala, India
                                </p>

                                <p>
                                    📞 <strong>Phone:</strong><br />
                                    +91 98765 43210
                                </p>

                                <p>
                                    ✉ <strong>Email:</strong><br />
                                    driveown@gmail.com
                                </p>

                                <p>
                                    🕒 <strong>Working Hours:</strong><br />
                                    Monday - Saturday: 8:00 AM – 6:00 PM
                                </p>
                            </div>

                            {/* Map
                            <div className="mt-6">
                                <iframe
                                    title="map"
                                    className="w-full h-48 rounded-lg"
                                    src="https://www.google.com/maps/embed?"
                                    loading="lazy"
                                ></iframe>
                            </div> */}

                        </div>

                    </div>

                </div>
            </div>
        </>
    );
}
