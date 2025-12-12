import React, { useRef, useState } from "react";
import { FaAngleRight } from "react-icons/fa6";
import useGetAllLeadItems from "./../Services/useGetAllLeadItems";
import Loader from "../Components/Loader";
import namer from "color-namer";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const LeadDetails = () => {
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  const { data: lead, isLoading } = useGetAllLeadItems();

  const calculateAge = (dob) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const col_func = (color) => {
    const hell_col = namer(color);
    return hell_col.ntc[0].name;
  };

  const downloadPDF = async () => {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.text("Lead Details", 14, 20);

    // --- Product Information ---
    doc.setFontSize(14);
    doc.text("Product Information", 14, 30);

    autoTable(doc, {
      startY: 35,
      head: [["Field", "Value"]],
      body: [
        ["Product Name", lead?.product_name || "-"],
        ["Manufacturer", lead?.product_manufacturer || "-"],
        ["Weight Capacity (lbs)", `${lead?.product_capacity || "-"} lb`],
        ["Product Weight", `${lead?.product_weight || "-"} lb`],
        ["Size", lead?.product_size || "-"],
        ["Height", lead?.product_height || "-"],
        ["Material", lead?.product_material || "-"],
        ["Color", lead?.product_color ? col_func(lead.product_color) : "-"],
      ],
    });

    let finalY = doc.lastAutoTable.finalY + 10;

    // Add product image if available
    if (lead?.product_image) {
      try {
        const res = await fetch(lead.product_image);
        const blob = await res.blob();
        const base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });

        doc.text("Product Image:", 14, finalY); // <-- heading
        doc.addImage(base64, "JPEG", 14, finalY + 5, 60, 60);
        finalY += 75;
      } catch (e) {
        console.error("Failed to load product image", e);
      }
    }

    // --- Patient Information ---
    doc.text("Patient Information", 14, finalY);
    autoTable(doc, {
      startY: finalY + 5,
      head: [["Field", "Value"]],
      body: [
        ["Name", `${lead?.first_name || ""} ${lead?.last_name || ""}`],
        ["Age", lead?.date_of_birth ? calculateAge(lead.date_of_birth) : "-"],
        ["Phone Number", lead?.phone_number || "-"],
        ["Date of Birth", lead?.date_of_birth || "-"],
        ["Email", lead?.email || "-"],
        ["Gender", lead?.gender || "-"],
        [
          "Address",
          `${lead?.street || ""} ${lead?.city || ""} ${lead?.state || ""} ${lead?.zipcode || ""
          }`,
        ],
        ["Diagnosis", lead?.diagnosis || "-"],
      ],
    });

    finalY = doc.lastAutoTable.finalY + 10;

    // --- Created By ---
    doc.text("Created By", 14, finalY);
    autoTable(doc, {
      startY: finalY + 5,
      head: [["Field", "Value"]],
      body: [
        ["Name", lead?.created_by?.name || "-"],
        ["Email", lead?.created_by?.email || "-"],
        ["Phone Number", lead?.created_by?.phone_number || "-"],
        [
          "User Type",
          lead?.created_by?.type === "doctor" ? "Doctor" : "Agency Marketer",
        ],
        [
          "Address",
          `${lead?.created_by?.address || ""} ${lead?.created_by?.city || ""} ${lead?.created_by?.state || ""
          }`,
        ],
      ],
    });

    finalY = doc.lastAutoTable.finalY + 10;

    // --- Insurance Information ---
    doc.text("Insurance Information", 14, finalY);
    autoTable(doc, {
      startY: finalY + 5,
      head: [["Field", "Value"]],
      body: [
        ["Insurance Name", lead?.inssurance_name || "-"],
        ["Insurance Policy", lead?.insuurance_policy || "-"],
      ],
    });

    finalY = doc.lastAutoTable.finalY + 10;

    // --- Prescribed Medications ---
    doc.text("Prescribed Medications", 14, finalY);
    autoTable(doc, {
      startY: finalY + 5,
      head: [["Field", "Value"]],
      body: [
        ["Physician Name", lead?.physician_name || "-"],
        ["Physician Phone Number", lead?.physician_phone_number || "-"],
        ["Physician Email", lead?.physician_email || "-"],
      ],
    });

    finalY = doc.lastAutoTable.finalY + 10;

    // Prescription file (image)
    if (lead?.prescription_file) {
      try {
        const res = await fetch(lead.prescription_file);
        const blob = await res.blob();
        const base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });

        doc.text("Prescription File:", 14, finalY); // <-- heading
        doc.addImage(base64, "JPEG", 14, finalY + 5, 60, 60);
        finalY += 75;
      } catch (e) {
        console.error("Failed to load prescription file", e);
      }
    }

    // Physician signature
    if (lead?.physician_signature) {
      try {
        const res = await fetch(lead.physician_signature);
        const blob = await res.blob();
        const base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
        doc.text("Physician Signature:", 14, finalY);
        doc.addImage(base64, "PNG", 60, finalY - 10, 40, 20);
      } catch (e) {
        console.error("Failed to load signature", e);
      }
    }

    // Save PDF
    doc.save("lead-details.pdf");
  };

  if (isLoading) {
    return <Loader style="h-full" />;
  }

  const NA = (value) => (value ? value : "NaN");


  return (
    <div className="py-10 px-8">
      <div className="">
        <div className="flex flex-col ">
          <span className="font-semibold text-2xl">Leads Detail</span>
          <span className="text-[#111217] text-sm font-light flex justify-start items-center gap-1">
            Leads <FaAngleRight />
            Lead Details
          </span>
        </div>
      </div>
      {/* Download Button */}
      {/* <div className="flex justify-end mb-4">
        <div className="flex justify-end mb-4">
          {(detail?.is_admin || (lead?.is_purchased && detail?.is_dme)) && (
            <button
              onClick={downloadPDF}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Download PDF
            </button>
          )}
        </div>
      </div> */}
      <div className="flex flex-col lg:flex-row  justify-between items-start lg:items-center gap-5 mb-10">
        <div className="flex flex-col lg:flex-row gap-6"></div>
      </div>

      {/* <div className="border-blue-400 border-2 p-2 w-[35%]  bg-blue-400"></div> */}
      <div className="text-2xl font-bold text-blue-secondary mt-3 mb-6 ">
        Product Information
      </div>

      <div className="flex flex-col lg:flex-row justify-start md:gap-12 ">
        <div className="">
          {lead?.product_image && (
            <img
              src={lead?.product_image}
              alt="Product"
              className="w-[400px] h-[400px] object-contain bg-white rounded-lg shadow"
            />
          )}
        </div>
        <div className="">
          <p className="text-[#063483] text-3xl font-semibold mb-6 w-2/3">
            {NA(lead?.product_name)}
          </p>

          <p className="text-[#5D5D5D] font-semibold mb-4">
            Manufacturer: {NA(lead?.product_manufacturer)}
          </p>

          <p className="text-blue-400 font-semibold underline mb-4">
            Product details :
          </p>

          <div className="flex justify-between font-semibold mb-3">
            <p className="text-[#5D5D5D]">Weight Capacity (lbs)</p>
            <p className="px-28">{NA(lead?.product_capacity)} lb</p>
          </div>

          <div className="flex justify-between font-semibold mb-3">
            <p className="text-[#5D5D5D]">Product Weight</p>
            <p className="px-28">{NA(lead?.product_weight)} lb</p>
          </div>

          <div className="flex justify-between font-semibold mb-3">
            <p className="text-[#5D5D5D]">Size</p>
            <p className="px-28">{NA(lead?.product_size)}</p>
          </div>

          <div className="flex justify-between font-semibold mb-3">
            <p className="text-[#5D5D5D]">Height</p>
            <p className="px-28">{NA(lead?.product_height)}</p>
          </div>

          <div className="flex justify-between font-semibold mb-3">
            <p className="text-[#5D5D5D]">Material</p>
            <p className="px-28">{NA(lead?.product_material)}</p>
          </div>

          <div className="flex justify-between font-semibold mb-3">
            <p className="text-[#5D5D5D]">Color</p>
            <p className="px-28">
              {lead?.product_color ? col_func(lead?.product_color) : "NaN"}
            </p>
          </div>
        </div>

      </div>
      {(detail?.is_admin || (lead?.is_purchased && detail?.is_dme)) && (
        <>
          <div className="border-blue-400 border-2 p-2 w-[35%] mt-12 bg-blue-400"></div>
          <div className="text-2xl font-bold text-blue-secondary mt-4 mb-4">
            Patient Information
          </div>
          <div className="w-full sm:w-[90%] md:w-[70%] lg:w-[60%] ">
            <div className="grid grid-cols-2 gap-x-56 gap-y-5 text-sm font-medium">
              {/* Row 1 */}
              <div>
                <p className="text-blue-400 font-bold mb-1">Name</p>
                <p>
                  {" "}
                  {lead?.first_name} {lead?.last_name}
                </p>
              </div>
              <div>
                <p className="text-blue-400 font-bold mb-1">Age</p>
                <p>
                  {" "}
                  {lead?.date_of_birth && (
                    <p className="text-gray-600">
                      {calculateAge(lead.date_of_birth)}
                    </p>
                  )}
                </p>
              </div>

              {/* Row 2 */}
              <div>
                <p className="text-blue-400 font-bold mb-1">Phone Number</p>
                <p>{lead?.phone_number}</p>
              </div>
              <div>
                <p className="text-blue-400 font-bold mb-1">Date of Birth</p>
                <p>{lead?.date_of_birth}</p>
              </div>

              {/* Row 3 */}
              <div>
                <p className="text-blue-400 font-bold mb-1">Email</p>
                <p>{lead?.email}</p>
              </div>
              <div>
                <p className="text-blue-400 font-bold mb-1">Gender</p>
                <p>{lead?.gender}</p>
              </div>

              {/* Row 4 - Full Width */}
              <div className="col-span-2">
                <p className="text-blue-400 font-bold mb-1">Address</p>
                <p>
                  {lead?.street} {lead?.city}
                  {lead?.state} {lead?.zipcode}
                </p>
              </div>

              {/* Row 5 - Full Width */}
              <div className="col-span-2">
                <p className="text-blue-400 font-bold mb-1">Diagnosis</p>
                <p>{lead?.diagnosis}</p>
              </div>
            </div>
          </div>

          <div className="border-blue-400 border-2 p-2 w-[35%] mt-12 bg-blue-400"></div>
          <div className="text-2xl font-bold text-blue-secondary mt-4 mb-4">
            Created By
          </div>
          <div className="w-full sm:w-[90%] md:w-[70%] lg:w-[60%] ">
            <div className="grid grid-cols-2 gap-x-56 gap-y-5 text-sm font-medium">
              {/* Row 1 */}
              <div>
                <p className="text-blue-400 font-bold mb-1">Name</p>
                <p> {lead?.created_by?.name}</p>
              </div>
              <div>
                <p className="text-blue-400 font-bold mb-1">Email</p>
                <p>{lead?.created_by?.email}</p>
              </div>

              {/* Row 2 */}
              <div>
                <p className="text-blue-400 font-bold mb-1">Phone Number</p>
                <p>{lead?.created_by?.phone_number}</p>
              </div>
              <div>
                <p className="text-blue-400 font-bold mb-1">User Type</p>
                <p>
                  {lead?.created_by?.type === "doctor"
                    ? "Doctor"
                    : "Agency Marketer"}
                </p>
              </div>

              {/* Row 4 - Full Width */}
              <div>
                <p className="text-blue-400 font-bold mb-1">Address</p>
                <p>
                  {lead?.created_by?.address} {lead?.created_by?.city}{" "}
                  {lead?.created_by?.state}
                </p>
              </div>
            </div>
          </div>

          <div className="border-blue-400 border-2 p-2 w-[35%] mt-6 bg-blue-400"></div>
          <div className="text-2xl font-bold text-blue-secondary mt-4 mb-4">
            Insurance Information
          </div>
          <div className="w-full sm:w-[90%] md:w-[70%] lg:w-[60%] ">
            <div className="grid grid-cols-2 gap-x-56 gap-y-5 text-sm font-medium">
              {/* Row 1 */}
              <div>
                <p className="text-blue-400 font-bold mb-1">Insurance Name</p>
                <p>{lead?.inssurance_name}</p>
              </div>
              <div>
                <p className="text-blue-400 font-bold mb-1">Insurance Policy</p>
                <p>{lead?.insuurance_policy}</p>
              </div>
            </div>
          </div>
          <div className="border-blue-400 border-2 p-2 w-[35%] mt-8 bg-blue-400"></div>
          <div className="text-2xl font-extrabold text-blue-secondary mt-4 mb-4">
            Prescribed Medications
          </div>
          <div className="text-2xl font-extrabold text-blue-secondary mt-4 mb-4">
            <img src={`${lead?.prescription_file}`} className="w-[10%]" />
          </div>
          <div className="w-full sm:w-[90%] md:w-[70%] lg:w-[60%] ">
            <div className="grid grid-cols-2 gap-x-56 gap-y-5 text-sm font-medium">
              {/* Row 1 */}
              <div>
                <p className="text-blue-400 font-bold mb-1">Physician Name</p>
                <p>{lead?.physician_name}</p>
              </div>
              <div>
                <p className="text-blue-400 font-bold mb-1">
                  Physician Phone Number
                </p>
                <p>{lead?.physician_phone_number}</p>
              </div>

              {/* Row 2 */}
              <div>
                <p className="text-blue-400 font-bold mb-1">
                  Physician Signature
                </p>
                <img src={`${lead?.physician_signature}`} />
              </div>
              <div>
                <p className="text-blue-400 font-bold mb-1">Physician Email</p>
                <p>{lead?.physician_email}</p>
              </div>
            </div>
          </div>
          <div className="border-blue-400 border-2 p-2 w-[35%] mt-8 bg-blue-400"></div>
        </>
      )}
      {/* 
      {!lead?.is_purchased && (
        <div className="mt-10 p-6 border border-gray-300 rounded-lg bg-gray-50 text-center">
          <p className="text-xl font-semibold text-gray-700">
            This lead has not been purchased yet.
          </p>
          <p className="text-gray-500 mt-2">
            Patient and insurance details will be visible once you purchase this
            lead.
          </p>
          <button className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
            Purchase Lead
          </button>
        </div>
      )} */}

      {detail?.is_dme && !lead?.is_purchased && (
        <div className="mt-10 p-6 border border-gray-300 rounded-lg bg-gray-50 text-center">
          <div className="flex flex-col items-center">
            <span className="text-5xl text-gray-400">🔒</span>
            <p className="mt-4 text-lg font-semibold text-gray-700">
              Information Locked
            </p>
            <p className="text-gray-500 mt-1">
              Purchase this lead to view patient and insurance details.
            </p>
            {/* <button className="mt-4 px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">
              Purchase Lead
            </button> */}
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadDetails;
