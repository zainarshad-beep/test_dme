import React, { useState } from "react";
import { BiUpload } from "react-icons/bi";

const LeadManually = () => {
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="text-2xl sm:text-3xl font-bold mb-4 text-center sm:text-left">
        Create Lead Manually
      </h1>
      <div className="border-t-4 border-blue-400 rounded-md mb-6"></div>

      <div className="border border-gray-200 rounded-md overflow-hidden shadow-sm">
        {/* Prescription Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2">
          <div className="p-3 text-black">
            <p className="font-semibold">Prescription No.</p>
            <div className="mt-1 text-sm">0001</div>
          </div>
          <div className="p-3 text-black">
            <p className="font-semibold">Prescription Date</p>
            <div className="mt-1 text-sm">September 20, 2024</div>
          </div>
        </div>

        {/* Patient Info */}
        <div className="border-t-8 border-blue-400 w-[30%]  mb-1"></div>
        <div className="p-3 text-black font-medium text-lg">
          Patient Information
        </div>

        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            "Name",
            "Age",
            "Phone Number",
            "Date of Birth",
            "Email",
            "Gender",
            "Patient Id",
            "Address",
          ].map((label, i) => (
            <div key={i}>
              <label className="block text-blue-600 font-semibold mb-1">
                {label}
              </label>
              <input
                type={label === "Email" ? "email" : "text"}
                className="w-full border border-gray-300 rounded p-2"
              />
            </div>
          ))}

          <div className="md:col-span-2">
            <label className="block text-blue-600 font-semibold mb-1">
              Diagnosis
            </label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded p-2"
            />
          </div>
        </div>

        {/* Medications Upload */}
        <div className="border-t-[1.3rem] border-blue-400 w-[30%]  mb-1"></div>
        <div className="p-3 text-blue-900 font-semibold text-lg">
          Prescribed Medications
        </div>

        <div className="p-4">
          <div className="border border-gray-200 rounded-md p-6 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-2">
              <BiUpload className="text-blue-500" size={24} />
            </div>
            <p className="text-sm">Upload the prescription</p>
            <label className="mt-2 text-blue-500 text-sm cursor-pointer">
              {selectedFile ? selectedFile.name : "Select File"}
              <input
                type="file"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </div>
        </div>

        {/* Physician Info */}
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-blue-500 mb-1">
              Physician Name
            </label>
            <div className="text-sm">John</div>
          </div>
          <div>
            <label className="block text-blue-500 font-semibold mb-1">
              Physician Phone Number
            </label>
            <div className="text-sm">+1 5678 7987 8</div>
          </div>
          <div>
            <label className="block font-semibold text-blue-500 mb-1">
              Physician Signature
            </label>
            <div className="mt-1">
              <div className="h-10 w-32 bg-gray-200 flex items-center justify-center text-xs text-gray-500">
                Signature Image
              </div>
            </div>
          </div>
          <div>
            <label className="block text-blue-500 font-semibold mb-1">
              Physician Email
            </label>
            <div className="text-sm">dr.xyz@gmail.com</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadManually;
