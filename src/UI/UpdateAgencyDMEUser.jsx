// import React, { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import useGetSingleDMEUser from "../Services/useGetSingleDMEUser";
// import useUpdateDMEUser from "../Services/useUpdateDMEUser";
// import useGetAllStatesCities from "../Services/useGetStateCities";

// const UpdateDMEUser = () => {
//     const { id } = useParams();
//     const navigate = useNavigate();

//     const { data, isLoading, isError } = useGetSingleDMEUser(1);
//     const { updateDMEUser, isLoading: updatingUser, error: updateError } = useUpdateDMEUser();
//     const { stateCities, loading: loadingStatesCities } = useGetAllStatesCities();

//     const [formData, setFormData] = useState({
//         first_name: "",
//         last_name: "",
//         mobile_number: "",
//         email: "",
//         city: "",
//         state: "",
//         insuranceNumber: "",
//         licenseNumber: "",
//         insuranceCover: "",
//         npi: "",
//         pten_number: "",
//         licenseFile: null,
//         insuranceFile: null,
//     });

//     const [licensePreview, setLicensePreview] = useState(null);
//     const [insurancePreview, setInsurancePreview] = useState(null);

//     useEffect(() => {
//         if (userData) {
//             setFormData({
//                 first_name: userData.first_name || "",
//                 last_name: userData.last_name || "",
//                 mobile_number: userData.mobile_number || "",
//                 email: userData.email || "",
//                 city: userData.city || "",
//                 state: userData.state || "",
//                 insuranceNumber: userData.insuranceNumber || "",
//                 licenseNumber: userData.licenseNumber || "",
//                 insuranceCover: userData.insuranceCover || "",
//                 npi: userData.npi || "",
//                 pten_number: userData.pten_number || "",
//                 licenseFile: null,  // Only if user uploads a new file
//                 insuranceFile: null,
//             });

//             setLicensePreview(userData.licenseUrl || null); // Assuming license file URL
//             setInsurancePreview(userData.insuranceUrl || null); // Assuming insurance file URL
//         }
//     }, [userData]);

//     const handleChange = (e) => {
//         const { name, value } = e.target;
//         setFormData(prev => ({ ...prev, [name]: value }));
//     };

//     const handleFileChange = (e, type) => {
//         const file = e.target.files[0];
//         if (file) {
//             setFormData(prev => ({ ...prev, [type]: file }));
//             if (type === "licenseFile") {
//                 setLicensePreview(URL.createObjectURL(file));
//             } else if (type === "insuranceFile") {
//                 setInsurancePreview(URL.createObjectURL(file));
//             }
//         }
//     };

//     const handleSubmit = (e) => {
//         e.preventDefault();

//         const data = new FormData();
//         Object.entries(formData).forEach(([key, value]) => {
//             if (value instanceof File) {
//                 data.append(key, value);
//             } else {
//                 data.append(key, value);
//             }
//         });

//         updateDMEUser({ id, data }); // Assuming your mutation takes {id, data}

//         navigate("/admin/dme-users"); // Navigate back to list
//     };

//     const handleCancel = () => {
//         navigate("/admin/dme-users");
//     };

//     const states = stateCities?.countries?.USA ? Object.keys(stateCities.countries.USA) : [];
//     const cities = formData.state ? stateCities?.countries?.USA?.[formData.state] || [] : [];

//     if (loadingUser || loadingStatesCities) return <div>Loading...</div>;
//     if (userError) return <div>Error loading DME User</div>;

//     return (
//         <div className="p-8 bg-gray-50 min-h-screen">
//             <div className="max-w-4xl mx-auto bg-white p-8 shadow rounded">
//                 <h2 className="text-2xl font-semibold mb-6">Update DME User</h2>

//                 <form onSubmit={handleSubmit} className="space-y-6">
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                         {["first_name", "last_name", "email", "mobile_number", "pten_number"].map((field) => (
//                             <input
//                                 key={field}
//                                 type="text"
//                                 name={field}
//                                 placeholder={field.replace("_", " ").toUpperCase()}
//                                 value={formData[field]}
//                                 onChange={handleChange}
//                                 className="border p-3 rounded-md w-full"
//                             />
//                         ))}

//                         <select name="state" value={formData.state} onChange={handleChange} className="border p-3 rounded-md">
//                             <option value="">Select State</option>
//                             {states.map((state) => <option key={state} value={state}>{state}</option>)}
//                         </select>

//                         <select name="city" value={formData.city} onChange={handleChange} className="border p-3 rounded-md">
//                             <option value="">Select City</option>
//                             {cities.map((city, idx) => <option key={idx} value={city}>{city}</option>)}
//                         </select>

//                         <input type="text" name="insuranceNumber" placeholder="Insurance Number" value={formData.insuranceNumber} onChange={handleChange} className="border p-3 rounded-md" />
//                         <input type="text" name="licenseNumber" placeholder="License Number" value={formData.licenseNumber} onChange={handleChange} className="border p-3 rounded-md" />
//                         <input type="text" name="insuranceCover" placeholder="Insurance Cover" value={formData.insuranceCover} onChange={handleChange} className="border p-3 rounded-md" />
//                         <input type="text" name="npi" placeholder="NPI" value={formData.npi} onChange={handleChange} className="border p-3 rounded-md" />
//                     </div>

//                     {/* File Uploads */}
//                     <div className="space-y-4">
//                         <div>
//                             <label>License Document</label>
//                             <input type="file" onChange={(e) => handleFileChange(e, "licenseFile")} className="block mt-2" />
//                             {licensePreview && <img src={licensePreview} alt="License Preview" className="w-32 h-32 mt-2 object-cover" />}
//                         </div>

//                         <div>
//                             <label>Insurance Document</label>
//                             <input type="file" onChange={(e) => handleFileChange(e, "insuranceFile")} className="block mt-2" />
//                             {insurancePreview && <img src={insurancePreview} alt="Insurance Preview" className="w-32 h-32 mt-2 object-cover" />}
//                         </div>
//                     </div>

//                     {/* Buttons */}
//                     <div className="flex justify-end gap-4">
//                         <button type="button" onClick={handleCancel} className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400">
//                             Cancel
//                         </button>
//                         <button type="submit" disabled={updatingUser} className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">
//                             {updatingUser ? "Updating..." : "Update User"}
//                         </button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// };

// export default UpdateDMEUser;
