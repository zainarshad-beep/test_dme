import React, { useState } from "react";
import items from "../assets/Images/wheel.png";
import medical from "../assets/Images/medical.png";
import signature from "../assets/Images/signature.svg";
import avatar from "../assets/Images/demi_image.jpg";
import arrowDown from "../assets/Images/downArrowProfile.png";
import notifiIcon from "../assets/Images/Notification_icon.png";
import exporticon from "../assets/Images/export.svg";
import playbtn from "../assets/Images/playbtn.svg";
import audiobtn from "../assets/Images/audio.svg";
import { CiSearch } from "react-icons/ci";
import { FaAngleRight } from "react-icons/fa6";
import { useLocation } from "react-router-dom";
import { BASE_URL } from "../config/config";
import useGetLeadsDetail from "../Services/useGetLeadDetail";

const LeadDetails = () => {
  const { data: lead, isLoading, error } = useGetLeadsDetail();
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

  return (
    <div className="py-4 px-8">
      {/* <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4 md:gap-0">
        <div className="flex items-center border rounded-full p-2 bg-gray-100 w-full md:w-auto">
          <CiSearch className="text-2xl text-gray-500" />
          <input
            type="search"
            className="outline-none bg-gray-100 w-full ml-2 text-gray-700"
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-5">
          <div className="flex items-center gap-[10px] bg-[#89898919] px-2 py-1 rounded-full">
            <img
              className="  md:block w-[40px] h-[40px] rounded-full"
              src={avatar}
              alt="User"
            />
            <div className="flex justify-center items-center gap-3">
              <button>
                <p className="font-semibold text-sm sm:text-sm md:text-[16px] text-[#111217]">
                  Mark Watson
                </p>
                <p className=" text-xs text-start font-light text-[#898989]">
                  @mark.watson
                </p>
              </button>
              <div>
                <img
                  className="w-[8px] h-[5px] mr-1"
                  src={arrowDown}
                  alt="arrowDown"
                />
              </div>
            </div>
          </div>
          <div>
            <img
              className="w-[50px] h-[50px] mr-1"
              src={notifiIcon}
              alt="notification"
            />
          </div>
        </div>
      </div> */}
      <div className="flex flex-col lg:flex-row  justify-between items-start lg:items-center gap-5 mt-8 mb-10">
        <div className="flex flex-col ">
          <span className="font-semibold text-2xl">Leads Detail</span>
          <span className="text-[#111217] text-sm font-light flex justify-start items-center gap-1">
            Leads <FaAngleRight />
            Lead Details
          </span>
        </div>
        <div className="flex flex-col lg:flex-row gap-6">
          {/* <div className="flex items-center gap-2">
                        <div className="flex flex-col items-start relative bottom-3">
                            <div className="flex gap-2 items-center">

                                <div className="rounded-full w-3 h-3 bg-[#F73535] ">
                                </div>
                                <span className="text-[16px] font-light">
                                    Rec 1
                                </span>
                            </div>
                            <div className="bg-[#4755E5] rounded-full flex justify-center items-center">
                                <button className="flex items-center gap-2 text-base text-white px-4 py-2 font-light">
                                    <img className="w-[20px] h-[20px]" src={playbtn} alt="exporticon" />
                                    <img className="w-[70px] h-[26px]" src={audiobtn} alt="exporticon" />
                                </button>
                            </div>
                        </div>
                        <div className="bg-[#4755E5] rounded-full flex justify-center items-center">
                            <button className="flex items-center gap-2 text-base text-white px-4 py-2 font-light">
                                <img className="w-[20px] h-[20px]" src={exporticon} alt="exporticon" />
                                Upload Call Recording
                            </button>
                        </div>
                    </div> */}
        </div>
      </div>
      <div className="border-blue-400 border-2 p-2 w-[35%]  bg-blue-400"></div>
      <div className="text-2xl font-extrabold text-blue-secondary mt-6 mb-10 ml-6">
        Product
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="">
          {lead?.product_images?.length > 0 && (
            <img
              src={lead?.product_images[0]?.image}
              alt="Product"
              className="w-full h-full"
            />
          )}
        </div>
        <div className=" ">
          <p className="text-[#063483] text-3xl font-semibold mb-6 w-full  md:w-4/5">
            {lead?.product_name}
          </p>
          <p className="text-[#5D5D5D] font-semibold mb-4">
            Manufacturer: {lead?.product_manufacturer}
          </p>

          <p className="text-blue-400 underline mb-4">Product details :</p>
          <div className="flex justify-between  font-semibold mb-3">
            <p className="text-[#5D5D5D]">Weight Capacity (pounds)</p>
            <p className="px-32">{lead?.product_capacity} lb</p>
          </div>
          <div className="flex justify-between  font-semibold mb-3">
            <p className="text-[#5D5D5D]">Wheelchair Weight</p>
            <p className="px-32">{lead?.product_weight} lb</p>
          </div>
          <div className="flex justify-between  font-semibold mb-3">
            <p className="text-[#5D5D5D]">Size</p>
            <p className="px-32">{lead?.product_size}</p>
          </div>
          <div className="flex justify-between  font-semibold mb-3">
            <p className="text-[#5D5D5D]">Height</p>
            <p className="px-32">{lead?.product_height}</p>
          </div>
          <div className="flex justify-between  font-semibold mb-3">
            <p className="text-[#5D5D5D]">Material</p>
            <p className="px-32">{lead?.product_material}</p>
          </div>
          <div className="flex justify-between  font-semibold mb-3">
            <p className="text-[#5D5D5D]">Color</p>
            <p className="px-32">
              {lead?.product_color && col_func(lead?.product_color)}
            </p>
          </div>
        </div>
      </div>
      <div className="border-blue-400 border-2 p-2 w-[35%] mt-28 bg-blue-400"></div>
      <div className="text-2xl font-extrabold text-blue-secondary mt-4 mb-4 ml-6">
        Patient Information
      </div>
      <div className="w-full sm:w-[90%] md:w-[70%] lg:w-[60%] ml-6">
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
      <div className="border-blue-400 border-2 p-2 w-[35%] mt-6 bg-blue-400"></div>
      <div className="text-2xl font-extrabold text-blue-secondary mt-4 mb-4 ml-6">
        Insurance Information
      </div>
      <div className="w-full sm:w-[90%] md:w-[70%] lg:w-[60%] ml-6">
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
      <div className="text-2xl font-extrabold text-blue-secondary mt-4 mb-4 ml-6">
        Prescribed Medications
      </div>
      <div className="text-2xl font-extrabold text-blue-secondary mt-4 mb-4 ml-6">
        <img src={`${lead?.prescription_file}`} className="w-1/4 h-1/4" />
      </div>
      <div className="w-full sm:w-[90%] md:w-[70%] lg:w-[60%] ml-6">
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
            <p className="text-blue-400 font-bold mb-1">Physician Signature</p>
            <img src={`${lead?.physician_signature}`} />
          </div>
          <div>
            <p className="text-blue-400 font-bold mb-1">Physician Email</p>
            <p>{lead?.physician_email}</p>
          </div>
        </div>
      </div>
      <div className="border-blue-400 border-2 p-2 w-[35%] mt-8 bg-blue-400"></div>
    </div>
  );
};

export default LeadDetails;
