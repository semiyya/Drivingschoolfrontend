// // 


// import { useState, useEffect } from "react";
// import axios from "axios";
// import Navbar from "../../components/Navbar";

// export default function InstructorSchedule() {
//   const [schedules, setSchedules] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const fetchSchedules = async () => {
//       try {
//         const token = localStorage.getItem("token");
//         const response = await axios.get(
//           `${import.meta.env.VITE_API_URL}my-instructor-schedule`,
//           { headers: { Authorization: `Bearer ${token}` } }
//         );
//         setSchedules(response.data);
//       } catch (err) {
//         const msg =
//           err.response?.data?.message ||
//           err.response?.data?.msg ||
//           "Failed to load schedule";
//         setError(msg);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchSchedules();
//   }, []);

//   if (loading) {
//     return (
//       <>
//         <Navbar />
//         <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex justify-center items-center">
//           <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-500 border-t-transparent"></div>
//         </div>
//       </>
//     );
//   }

//   return (
//     <>
//       <Navbar />

//       <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 py-10 px-6">
//         <div className="max-w-7xl mx-auto">

//           {/* Page Title */}
//           <h1 className="text-4xl font-bold mb-8 text-gray-800">
//             📅 My Teaching Schedule
//           </h1>

//           {/* Error Message */}
//           {error && (
//             <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 shadow-sm">
//               {error}
//             </div>
//           )}

//           {/* Empty State */}
//           {schedules.length === 0 ? (
//             <div className="bg-white/70 backdrop-blur-md p-12 rounded-2xl shadow-lg text-center border border-gray-200">
//               <p className="text-gray-500 text-xl">
//                 No classes scheduled yet.
//               </p>
//             </div>
//           ) : (
//             <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">

//               <table className="w-full text-sm">
//                 <thead className="bg-gray-100 text-gray-700 uppercase text-xs tracking-wider">
//                   <tr>
//                     <th className="p-5 text-left">Date</th>
//                     <th className="p-5 text-left">Time</th>
//                     <th className="p-5 text-left">Student</th>
//                     <th className="p-5 text-left">Vehicle</th>
//                     <th className="p-5 text-left">Status</th>
//                   </tr>
//                 </thead>

//                 <tbody className="divide-y divide-gray-100">
//                   {schedules.map((item) => (
//                     <tr
//                       key={item._id}
//                       className="hover:bg-blue-50 transition duration-200"
//                     >
//                       <td className="p-5 font-medium text-gray-800">
//                         {item.date}
//                       </td>

//                       <td className="p-5 text-gray-600">
//                         {item.startTime} - {item.endTime}
//                       </td>

//                       <td className="p-5 font-semibold text-gray-900">
//                         {item.student?.name || "N/A"}
//                       </td>

//                       <td className="p-5">
//                         <div className="font-medium text-gray-800">
//                           {item.vehicle?.name} ({item.vehicle?.model})
//                         </div>
//                         <div className="text-xs text-gray-500">
//                           No: {item.vehicle?.vehicleNumber || "N/A"}
//                         </div>

//                         <div
//                           className={`text-xs mt-2 font-medium ${
//                             item.vehicle?.availabilityStatus
//                               ? "text-green-600"
//                               : "text-orange-500"
//                           }`}
//                         >
//                           {item.vehicle?.availabilityStatus
//                             ? "● Available"
//                             : "● Maintenance"}
//                         </div>
//                       </td>

//                       <td className="p-5">
//                         <span
//                           className={`px-4 py-1.5 rounded-full text-xs font-semibold shadow-sm ${
//                             item.status === "Completed"
//                               ? "bg-green-100 text-green-700"
//                               : item.status === "Cancelled"
//                               ? "bg-red-100 text-red-600"
//                               : "bg-blue-100 text-blue-600"
//                           }`}
//                         >
//                           {item.status}
//                         </span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>

//             </div>
//           )}
//         </div>
//       </div>
//     </>
//   );
// }

// import { useState, useEffect } from "react";
// import axios from "axios";
// import Navbar from "../../components/Navbar";

// export default function InstructorSchedule() {
//   const [schedules, setSchedules] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const fetchSchedules = async () => {
//       try {
//         const token = localStorage.getItem("token");

//         const response = await axios.get(
//           `${import.meta.env.VITE_API_URL}my-instructor-schedule`,
//           {
//             headers: { Authorization: `Bearer ${token}` },
//           }
//         );

//         setSchedules(response.data);
//       } catch (err) {
//         const msg =
//           err.response?.data?.message ||
//           err.response?.data?.msg ||
//           "Failed to load schedule";
//         setError(msg);
//         console.error(err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchSchedules();
//   }, []);

//   return (
//     <>
//       <Navbar />

//       <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 pt-24 px-6 pb-10">

//         <div className="max-w-7xl mx-auto">

//           {/* Page Title */}
//           <h1 className="text-4xl font-bold mb-8 text-gray-800">
//             📅 My Teaching Schedule
//           </h1>

//           {/* Loading Spinner */}
//           {loading && (
//             <div className="flex justify-center items-center py-20">
//               <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-500 border-t-transparent"></div>
//             </div>
//           )}

//           {/* Error Message */}
//           {error && (
//             <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 shadow-sm">
//               {error}
//             </div>
//           )}

//           {/* Empty State */}
//           {!loading && schedules.length === 0 && (
//             <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
//               <p className="text-gray-500 text-lg">
//                 No classes scheduled yet.
//               </p>
//             </div>
//           )}

//           {/* Schedule Table */}
//           {!loading && schedules.length > 0 && (
//             <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">

//               <table className="w-full text-sm">

//                 <thead className="bg-gray-100 text-gray-700 uppercase text-xs tracking-wider">
//                   <tr>
//                     <th className="p-5 text-left">Date</th>
//                     <th className="p-5 text-left">Time</th>
//                     <th className="p-5 text-left">Student</th>
//                     <th className="p-5 text-left">Vehicle</th>
//                     <th className="p-5 text-left">Status</th>
//                   </tr>
//                 </thead>

//                 <tbody className="divide-y divide-gray-100">
//                   {schedules.map((item) => (
//                     <tr
//                       key={item._id}
//                       className="hover:bg-blue-50 transition duration-200"
//                     >
//                       <td className="p-5 font-medium text-gray-800">
//                         {item.date}
//                       </td>

//                       <td className="p-5 text-gray-600">
//                         {item.startTime} - {item.endTime}
//                       </td>

//                       <td className="p-5 font-semibold text-gray-900">
//                         {item.student?.name || "N/A"}
//                       </td>

//                       <td className="p-5">
//                         <div className="font-medium text-gray-800">
//                           {item.vehicle?.name} ({item.vehicle?.model})
//                         </div>

//                         <div className="text-xs text-gray-500">
//                           No: {item.vehicle?.vehicleNumber || "N/A"}
//                         </div>

//                         <div
//                           className={`text-xs mt-2 font-medium ${
//                             item.vehicle?.availabilityStatus
//                               ? "text-green-600"
//                               : "text-orange-500"
//                           }`}
//                         >
//                           {item.vehicle?.availabilityStatus
//                             ? "● Available"
//                             : "● Maintenance"}
//                         </div>
//                       </td>

//                       <td className="p-5">
//                         <span
//                           className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
//                             item.status === "Completed"
//                               ? "bg-green-100 text-green-700"
//                               : item.status === "Cancelled"
//                               ? "bg-red-100 text-red-600"
//                               : "bg-blue-100 text-blue-600"
//                           }`}
//                         >
//                           {item.status}
//                         </span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>

//               </table>
//             </div>
//           )}
//         </div>
//       </div>
//     </>
//   );
// }

import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../../components/Navbar";

export default function InstructorSchedule() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}my-instructor-schedule`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setSchedules(response.data);
      } catch (err) {
        const msg =
          err.response?.data?.message ||
          err.response?.data?.msg ||
          "Failed to load schedule";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchSchedules();
  }, []);

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-105 pt-24 px-6 pb-10">
        <div className="max-w-7xl mx-auto">

          {/* Title */}
          <h1 className="text-4xl font-bold mb-10 text-gray-800">
            📅 My Schedule
          </h1>

          {/* Loading */}
          {loading && (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-500 border-t-transparent"></div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 shadow-sm">
              {error}
            </div>
          )}

          {/* Empty */}
          {!loading && schedules.length === 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <p className="text-gray-500 text-lg">
                No classes scheduled yet.
              </p>
            </div>
          )}

          {/* Cards */}
          {!loading && schedules.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {schedules.map((item) => (
                <div
                  key={item._id}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition duration-300 p-6 border border-gray-100"
                >
                  {/* Header */}
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-lg font-semibold text-gray-800">
                      📅 {item.date}
                    </span>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${item.status === "Completed"
                          ? "bg-green-100 text-green-700"
                          : item.status === "Cancelled"
                            ? "bg-red-100 text-red-600"
                            : "bg-blue-100 text-blue-600"
                        }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  {/* Details (Perfect Alignment) */}
                  <div className="grid grid-cols-[110px_1fr] gap-y-4 text-sm">

                    <span className="text-gray-500 font-medium">Time:</span>
                    <span className="font-semibold text-gray-800">
                      {item.startTime} - {item.endTime}
                    </span>

                    <span className="text-gray-500 font-medium">Student:</span>
                    <span className="font-semibold text-gray-900">
                      {item.student?.name || "N/A"}
                    </span>

                    <div className="col-span-2 mt-2 pt-4 border-t border-gray-100 flex items-center gap-4">
                      {item.vehicle?.image ? (
                        <img src={item.vehicle.image} alt="Vehicle" className="w-14 h-14 rounded-xl object-cover border border-gray-100 shadow-sm shrink-0" />
                      ) : (
                        <div className="w-14 h-14 shrink-0 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-100 text-xl">
                          🚗
                        </div>
                      )}
                      <div className="flex flex-col">
                        <p className="font-bold text-gray-800">{item.vehicle?.model || "N/A"} <span className="text-gray-500 font-medium whitespace-nowrap">({item.vehicle?.type})</span></p>
                        <div className="flex flex-wrap items-center gap-3 mt-1">
                          <span className="text-[10px] text-gray-600 font-black uppercase tracking-widest bg-gray-100/80 px-2 py-0.5 rounded-md border border-gray-200">
                            {item.vehicle?.vehicleNumber || "NO PLATE"}
                          </span>

                          {item.vehicle?.status && (
                            <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md border ${item.vehicle.status === 'Available' ? 'bg-green-50 border-green-100' :
                                item.vehicle.status === 'Maintenance' ? 'bg-amber-50 border-amber-100' :
                                  'bg-red-50 border-red-100'
                              }`}>
                              <span className={`w-2 h-2 rounded-full ${item.vehicle.status === 'Available' ? 'bg-green-500 animate-pulse' :
                                  item.vehicle.status === 'Maintenance' ? 'bg-amber-500' :
                                    'bg-red-500'
                                }`}></span>
                              <span className={`text-[9px] font-black uppercase tracking-widest ${item.vehicle.status === 'Available' ? 'text-green-700' :
                                  item.vehicle.status === 'Maintenance' ? 'text-amber-700' :
                                    'text-red-700'
                                }`}>
                                {item.vehicle.status}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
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