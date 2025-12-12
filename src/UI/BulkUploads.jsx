import React, { useState, useRef } from "react";
import downalodIcon from "../assets/Images/downloadIcon.png";
import UploadIcon from "../assets/Images/uploadFileIcon.svg";
import { useMutation } from "@tanstack/react-query";
import { uploadPrescriptionBulk } from "../Services/useBULKUPLOAD"; // Adjust path as needed
import Navbar from "../Components/Navbar";
import { toast } from "react-hot-toast";

const BulkUploads = () => {
  const [fileName, setFileName] = useState(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFile = (file) => {
    if (file && file.type) {
      if (
        file.type ===
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        file.type === "application/vnd.ms-excel"
      ) {
        setFileName(file.name);
        setError("");
      } else {
        setFileName(null);
        setError("Only Excel files (.xls, .xlsx) are allowed.");
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    handleFile(file);
  };

  const handleCancel = () => {
    setFileName(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const uploadMutation = useMutation({
    mutationFn: uploadPrescriptionBulk,
    onSuccess: (data) => {
      // alert(data.message);
      handleCancel();
    },
    onError: (error) => {
      if (error) {
        toast.error(error?.response?.data?.errors[0]);
      } else {
        toast.error("Upload failed. Please try again.");
      }
    },
  });

  return (
    <div className="px-4 sm:px-8 md:px-3 lg:px-8 ">
      <div className="flex justify-between ">
        <Navbar />
        <div className="flex flex-col justify-end mr-0 lg:mr-[30px] mt-2 lg:mt-0">
          <div className="  justify-center items-center hidden sm:flex">
            <a
              href="https://docs.google.com/spreadsheets/d/1K9p6zztZzyOneSyvSUlp2hqWiQXlrL7Y-Yigd-xaScM/export?format=xlsx"
              download
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-base text-white px-5 py-3 font-light bg-[#4755E5] rounded-md"
            >
              <img
                className="w-[24px] h-[24px]"
                src={downalodIcon}
                alt="Download"
              />
              Download Template
            </a>
          </div>
        </div>
      </div>
      <div className="mt-8 mb-10  flex  items-start justify-between">
        <div>
          <p className="font-semibold text-[24px] text-[#111217]">
            Bulk Upload
          </p>
          <p className="font-light text-[14px] text-[#111217]">
            Upload Leads in Bulk
          </p>
        </div>
        <div className="  items-center flex sm:hidden">
          <a
            href="https://docs.google.com/spreadsheets/d/1K9p6zztZzyOneSyvSUlp2hqWiQXlrL7Y-Yigd-xaScM/export?format=xlsx"
            download
            target="_blank"
            rel="noopener noreferrer"
            className=" flex items-center gap-2 text-sm md:text-base text-white px-2 py-3 font-light bg-[#4755E5] rounded-md"
          >
            <img
              className="w-[20px] h-[20px] md:w-[24px] md:h-[24px]"
              src={downalodIcon}
              alt="Download"
            />
            Download Template
          </a>
        </div>
      </div>
      <div className="">
        <p className="block mb-2 text-sm font-medium text-gray-700">
          Upload Here
        </p>
        <input
          ref={fileInputRef}
          type="file"
          name="bulkupload"
          id="bulkupload"
          accept=".xls,.xlsx"
          className="hidden"
          onChange={handleFileChange}
        />
        <label
          htmlFor="bulkupload"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="flex flex-col items-center justify-center gap-2 border border-[#4755E5] border-dashed p-6 rounded-md cursor-pointer h-40"
        >
          <img className="w-[40px] h-[40px]" src={UploadIcon} alt="Upload" />
          <p className="text-sm text-[#111217] font-light">
            Drag & Drop or <span className="text-[#4755E5]">choose file</span>{" "}
            to upload
          </p>
          <p className="text-[11px] text-[#898989] font-light">
            Supported formats : Excel
          </p>
          {fileName && (
            <p className="text-sm text-green-600 font-medium mt-1">
              ✅ {fileName} selected
            </p>
          )}
          {error && (
            <p className="text-sm text-red-500 font-medium mt-1">⚠ {error}</p>
          )}
        </label>
        {fileName && (
          <div className="flex gap-5 justify-center md:justify-end mt-6">
            <button
              className="rounded-md h-12 w-24 flex items-center justify-center text-base text-[#111217] border border-[#89898919] shadow-md"
              onClick={handleCancel}
            >
              Cancel
            </button>
            <button
              className={`rounded-md h-12 ${
                uploadMutation.isLoading || isUploading
                  ? "w-32 opacity-60 "
                  : "w-24 "
              } flex items-center justify-center text-base text-white bg-[#4755E5] border border-[#4755E5]`}
              disabled={
                !fileName || !!error || uploadMutation.isLoading || isUploading
              }
              onClick={() => {
                // Extra safety: prevent multiple rapid clicks
                if (isUploading || uploadMutation.isLoading) return;

                const file = fileInputRef.current.files[0];
                if (file) {
                  setIsUploading(true); // Lock UI immediately
                  uploadMutation.mutate(file, {
                    onSettled: () => {
                      setIsUploading(false); // Reset after success or error
                    },
                  });
                }
              }}
            >
              {uploadMutation.isLoading || isUploading ? (
                <span className="flex items-center gap-2 justify-center">
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    ></path>
                  </svg>
                  Uploading...
                </span>
              ) : (
                "Add"
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BulkUploads;
