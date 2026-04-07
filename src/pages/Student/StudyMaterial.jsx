import { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import axios from "axios";

export default function StudyMaterial() {
    const [materials, setMaterials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchMaterials = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await axios.get(`${import.meta.env.VITE_API_URL}study-material`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setMaterials(response.data);
            } catch (err) {
                setError("Failed to load study materials");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchMaterials();
    }, []);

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

    const handleDownload = (base64String, fileName) => {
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

            const link = document.createElement("a");
            link.href = url;
            link.download = fileName || "study-material";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error downloading file:", error);
            alert("Could not download file.");
        }
    };

    return (
        <>
            <Navbar /><br /><br />
            <div className="min-h-screen bg-gray-105 p-6">
                <div className="max-w-6xl mx-auto">
                    <h1 className="text-3xl font-bold mb-6">📖 Study Material</h1>

                    {loading ? (
                        <div className="text-center py-10">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                            <p className="mt-4 text-gray-700">Loading materials...</p>
                        </div>
                    ) : error ? (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                            <strong className="font-bold">Error! </strong>
                            <span className="block sm:inline">{error}</span>
                        </div>
                    ) : materials.length === 0 ? (
                        <div className="bg-white p-10 rounded-xl shadow text-center">
                            <p className="text-gray-600 text-xl">No study materials available yet.</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {materials.map((material) => (
                                <div key={material._id} className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition flex flex-col h-full">
                                    <h2 className="text-xl font-semibold mb-2">{material.title}</h2>
                                    <p className="text-gray-700 mb-4 flex-grow">{material.description}</p>
                                    <div className="mt-auto">
                                        <p className="text-sm text-gray-500 mb-4">
                                            Uploaded on: {new Date(material.createdAt).toLocaleDateString()}
                                        </p>
                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                onClick={() => handleView(material.contentUrl)}
                                                className="w-full text-center bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition"
                                            >
                                                View
                                            </button>
                                            <button
                                                onClick={() => handleDownload(material.contentUrl, material.title)}
                                                className="w-full text-center bg-gray-800 text-white font-semibold py-2 rounded-lg hover:bg-gray-900 transition"
                                            >
                                                Download
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
