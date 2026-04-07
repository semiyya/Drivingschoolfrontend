

import React, { useState } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import "../App.css"
import bgimg from "../assets/5536500c658b51b920aeae8ac438b6d2fb26a891.jpg"
function Register() {

    const navigate = useNavigate()
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)
    const [formdata, setformdata] = useState({
        name: '',
        email: '',
        password: '',
        cpassword: '',
        role: 'student',
        dob: '',
        address: '',
        phone: '',
        licenseType: [],
        trainingCertificate: ''
    })

    const handleChange = (e) => {
        setformdata({
            ...formdata, [e.target.name]: e.target.value
        })
    }

    const handleCheckboxChange = (type) => {
        setformdata(prev => ({
            ...prev,
            licenseType: prev.licenseType.includes(type)
                ? prev.licenseType.filter(t => t !== type)
                : [...prev.licenseType, type]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        if (formdata.password !== formdata.cpassword) {
            return setError("Passwords do not match");
        }

        setLoading(true)
        try {

            const res = await axios.post(`${import.meta.env.VITE_API_URL}register`, formdata)
            console.log(res);

            if (res.status == 201) {
                setSuccess("Registration successful!")
                setTimeout(() => {
                    navigate('/login')
                }, 1500)
            }

        } catch (error) {
            setError(error.response?.data?.message || "Registration Failed")
        } finally {
            setLoading(false)
        }
    }
    return (
        <div className="min-h-screen relative flex items-center justify-center">
            {/* Background Image */}
            <img
                className="absolute inset-0 w-full h-full object-cover"
                src={bgimg}
                alt="Background"
            />

            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-black/40 z-10"></div>

            {/* Registration Form */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -30 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 z-20 mx-4 mt-30"
            >
                <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
                    Create Account
                </h2>

                {error && (
                    <div className="bg-red-100 text-red-600 p-3 rounded mb-4 text-sm">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-green-100 text-green-600 p-3 rounded mb-4 text-sm">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        name="name"
                        placeholder="Full Name"
                        value={formdata.name}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />

                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={formdata.email}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formdata.password}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />

                    <input
                        type="password"
                        name="cpassword"
                        placeholder="Confirm Password"
                        value={formdata.cpassword}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />

                    <select
                        name="role"
                        value={formdata.role}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="student">Student</option>
                        <option value="instructor">Instructor</option>
                    </select>

                    {formdata.role === 'student' && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="space-y-4 pt-2 border-t border-gray-100"
                        >
                            <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Student Details</p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-500 ml-1">DOB</label>
                                    <input
                                        type="date"
                                        name="dob"
                                        value={formdata.dob}
                                        onChange={handleChange}
                                        required={formdata.role === 'student'}
                                        className="w-full px-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-500 ml-1">Phone</label>
                                    <input
                                        type="text"
                                        name="phone"
                                        placeholder="Phone Number"
                                        value={formdata.phone}
                                        onChange={handleChange}
                                        required={formdata.role === 'student'}
                                        className="w-full px-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>

                            <textarea
                                name="address"
                                placeholder="Permanent Address"
                                value={formdata.address}
                                onChange={handleChange}
                                required={formdata.role === 'student'}
                                rows="2"
                                className="w-full px-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            ></textarea>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-gray-500 ml-1">License Type</label>
                                <div className="flex flex-wrap gap-2">
                                    {["LMV", "HMV", "MCWG", "MCWOG"].map((type) => (
                                        <label key={type} className={`flex items-center space-x-2 px-3 py-1.5 rounded-full border transition-all cursor-pointer ${formdata.licenseType.includes(type) ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-gray-50 border-gray-100 text-gray-500'}`}>
                                            <input
                                                type="checkbox"
                                                checked={formdata.licenseType.includes(type)}
                                                onChange={() => handleCheckboxChange(type)}
                                                className="hidden"
                                            />
                                            <span className="text-[10px] font-bold">{type}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-500 ml-1">Primary ID Proof</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file) {
                                                const reader = new FileReader();
                                                reader.onloadend = () => {
                                                    setformdata({ ...formdata, idProof1: reader.result });
                                                };
                                                reader.readAsDataURL(file);
                                            }
                                        }}
                                        required={formdata.role === 'student'}
                                        className="w-full px-4 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-50 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[9px] file:font-black file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                    />
                                    <p className="text-[8px] text-gray-400 italic ml-1">e.g. Aadhaar Card</p>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-500 ml-1">Secondary ID Proof</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file) {
                                                const reader = new FileReader();
                                                reader.onloadend = () => {
                                                    setformdata({ ...formdata, idProof2: reader.result });
                                                };
                                                reader.readAsDataURL(file);
                                            }
                                        }}
                                        required={formdata.role === 'student'}
                                        className="w-full px-4 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-50 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[9px] file:font-black file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                    />
                                    <p className="text-[8px] text-gray-400 italic ml-1">e.g. Voter ID / Other ID</p>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {formdata.role === 'instructor' && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="space-y-4 pt-2 border-t border-gray-100"
                        >
                            <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Instructor Details</p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-500 ml-1">Experience (Years)</label>
                                    <input
                                        type="number"
                                        name="experience"
                                        placeholder="e.g. 5"
                                        value={formdata.experience}
                                        onChange={handleChange}
                                        required={formdata.role === 'instructor'}
                                        className="w-full px-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-500 ml-1">Phone</label>
                                    <input
                                        type="text"
                                        name="phone"
                                        placeholder="Phone Number"
                                        value={formdata.phone}
                                        onChange={handleChange}
                                        required={formdata.role === 'instructor'}
                                        className="w-full px-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-500 ml-1">License Number</label>
                                    <input
                                        type="text"
                                        name="licenseNumber"
                                        placeholder="e.g. DL-12345678"
                                        value={formdata.licenseNumber}
                                        onChange={handleChange}
                                        required={formdata.role === 'instructor'}
                                        className="w-full px-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-500 ml-1">License Type/Certifications</label>
                                    <input
                                        type="text"
                                        name="license"
                                        placeholder="e.g. Government Approved / LMV Specialist"
                                        value={formdata.license}
                                        onChange={handleChange}
                                        required={formdata.role === 'instructor'}
                                        className="w-full px-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>

                            <textarea
                                name="about"
                                placeholder="Briefly describe your professional background..."
                                value={formdata.about}
                                onChange={handleChange}
                                required={formdata.role === 'instructor'}
                                rows="2"
                                className="w-full px-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            ></textarea>

                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-gray-500 ml-1">Profile Photo</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files[0];
                                        if (file) {
                                            const reader = new FileReader();
                                            reader.onloadend = () => {
                                                setformdata({ ...formdata, image: reader.result });
                                            };
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                    className="w-full px-4 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-50 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[9px] file:font-black file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-gray-500 ml-1">Training Certificate (for Admin Verification)</label>
                                <input
                                    type="file"
                                    accept="image/*,.pdf"
                                    onChange={(e) => {
                                        const file = e.target.files[0];
                                        if (file) {
                                            const reader = new FileReader();
                                            reader.onloadend = () => {
                                                setformdata({ ...formdata, trainingCertificate: reader.result });
                                            };
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                    required={formdata.role === 'instructor'}
                                    className="w-full px-4 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-50 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[9px] file:font-black file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                            </div>
                        </motion.div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold transition duration-300 disabled:bg-indigo-400 disabled:cursor-not-allowed"
                    >
                        {loading ? "Registering..." : "Register"}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-600 mt-6">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="text-indigo-600 font-semibold hover:underline"
                    >
                        Login
                    </Link>
                </p>
            </motion.div>
        </div>
    );
}

export default Register;