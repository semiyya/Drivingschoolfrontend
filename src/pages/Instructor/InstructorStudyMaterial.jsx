import { useState, useEffect } from "react";
import axios from "axios";
import { ArrowLeft, Upload, FileText, CheckCircle, AlertCircle, Eye, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

export default function InstructorStudyMaterial() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [file, setFile] = useState(null);
    const [base64, setBase64] = useState("");
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [materials, setMaterials] = useState([]);
    const [message, setMessage] = useState({ type: "", text: "" });

    const fetchMaterials = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${import.meta.env.VITE_API_URL}study-material`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMaterials(response.data);
        } catch (err) {
            console.error("Failed to fetch materials:", err);
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        fetchMaterials();
    }, []);

    const convertToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const fileReader = new FileReader();
            fileReader.readAsDataURL(file);
            fileReader.onload = () => {
                resolve(fileReader.result);
            };
            fileReader.onerror = (error) => {
                reject(error);
            };
        });
    };

    const handleFileChange = async (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            try {
                const base64String = await convertToBase64(selectedFile);
                setBase64(base64String);
            } catch (error) {
                console.error("Conversion error:", error);
                setMessage({ type: "error", text: "Failed to process file." });
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title || !base64) {
            setMessage({ type: "error", text: "Please provide both a title and a file." });
            return;
        }

        setLoading(true);
        setMessage({ type: "", text: "" });

        try {
            const token = localStorage.getItem("token");
            await axios.post(
                `${import.meta.env.VITE_API_URL}study-material`,
                { title, description, contentUrl: base64 },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setMessage({ type: "success", text: "Study material saved successfully!" });
            setTitle("");
            setDescription("");
            setFile(null);
            setBase64("");
            fetchMaterials(); // Refresh list
        } catch (error) {
            console.error("Upload error:", error);
            setMessage({
                type: "error",
                text: error.response?.data?.error || "Failed to save study material. File might be too large."
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this material?")) return;

        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${import.meta.env.VITE_API_URL}study-material/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMaterials(materials.filter(m => m._id !== id));
            setMessage({ type: "success", text: "Material deleted successfully." });
        } catch (error) {
            setMessage({ type: "error", text: "Failed to delete material." });
        }
    };

    const handleView = (base64String) => {
        try {
            const [metadata, base64Data] = base64String.split(",");
            const contentType = metadata.split(":")[1].split(";")[0];
            const byteCharacters = atob(base64Data);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: contentType });
            const url = URL.createObjectURL(blob);
            window.open(url, "_blank");
        } catch (error) {
            console.error("Error viewing file:", error);
            alert("Could not open file. It may be corrupted or too large.");
        }
    };

    return (
        <div className="min-h-screen bg-gray-105 p-4 md:p-8 mt-10">
            <div className="max-w-5xl mx-auto">
                <Link
                    to="/instructor/dashboard"
                    className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6 transition"
                >
                    <ArrowLeft size={20} className="mr-2" />
                    Back to Dashboard
                </Link>

                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Upload Form */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-2xl shadow-xl overflow-hidden self-start"
                    >
                        <div className="bg-blue-600 p-6 text-gray-600">
                            <div className="flex items-center gap-3">
                                <FileText size={82} />
                                <h2 className="text-4xl font-bold text-white">Study Material</h2>
                            </div>
                            <p className="mt-2 text-black opacity-90">
                                Upload and save documents from your system.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            {message.text && (
                                <div
                                    className={`flex items-center gap-3 p-4 rounded-xl ${message.type === "success"
                                        ? "bg-green-50 text-green-700 border border-green-200"
                                        : "bg-red-50 text-red-700 border border-red-200"
                                        }`}
                                >
                                    {message.type === "success" ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                                    <p className="font-medium">{message.text}</p>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Title *</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                                    placeholder="e.g. Traffic Rules & Signs"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                                    placeholder="Enter details..."
                                    rows="2"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">System File *</label>
                                <div className="relative group">
                                    <input
                                        type="file"
                                        onChange={handleFileChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        required
                                    />
                                    <div className="border-2 border-dashed border-gray-200 group-hover:border-blue-400 rounded-xl p-6 text-center transition bg-gray-50 group-hover:bg-blue-50">
                                        <Upload className="mx-auto text-gray-400 group-hover:text-blue-500 mb-2" size={32} />
                                        <p className="text-gray-600 text-sm font-medium">
                                            {file ? file.name : "Choose file from system"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full py-4 rounded-xl font-bold text-black shadow-lg transition transform active:scale-95 ${loading
                                    ? "bg-gray-400 cursor-not-allowed"
                                    : "bg-blue-600 hover:bg-blue-700 hover:-translate-y-1"
                                    }`}
                            >
                                {loading ? "Saving..." : "Save Material"}
                            </button>
                        </form>
                    </motion.div>

                    {/* View List */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-2xl shadow-xl overflow-hidden"
                    >
                        <div className="bg-gray-800 p-6 text-white">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <Eye size={24} />
                                Uploaded Materials
                            </h2>
                        </div>

                        <div className="p-6">
                            {fetching ? (
                                <div className="flex justify-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                </div>
                            ) : materials.length === 0 ? (
                                <div className="text-center py-12 text-gray-400">
                                    <FileText className="mx-auto mb-4 opacity-20" size={64} />
                                    <p>No materials uploaded yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <AnimatePresence>
                                        {materials.map((m) => (
                                            <motion.div
                                                key={m._id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-blue-200 transition"
                                            >
                                                <div className="flex-1 min-w-0 pr-4">
                                                    <h4 className="font-bold text-gray-800 truncate">{m.title}</h4>
                                                    <p className="text-xs text-gray-500 truncate">{m.description}</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleView(m.contentUrl)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                                        title="View"
                                                    >
                                                        <Eye size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(m._id)}
                                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
