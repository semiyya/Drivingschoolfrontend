import { useEffect, useState } from "react";
import axios from "axios";

export default function Instructor() {
  const [instructor, setInstructor] = useState(null);
  const studentId = localStorage.getItem("studentId") || localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!studentId || !token) return;

    axios
      .get(`${import.meta.env.VITE_API_URL}students/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => setInstructor(res.data.instructorId))
      .catch(err => console.error("Error fetching instructor:", err));
  }, [studentId, token]);

  if (!instructor) return <p>Loading...</p>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">👨‍🏫 Assigned Instructor</h2>
      <div className="bg-white p-4 rounded shadow">
        <p>Name: {instructor.name}</p>
        <p>Phone: {instructor.phone}</p>
      </div>
    </div>
  );
}
