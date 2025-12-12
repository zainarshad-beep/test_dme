import React from "react";
import { useParams } from "react-router-dom"; // assuming you're using route like /agency-marketer/:id
import useGetAgencyMarketer from "../Services/AgencyMarketer/useGetSingleAgency";
import { useLocation } from "react-router-dom";
import SingleLeadDetailByAgencyAdmin from "./SingleLeadDetailByAgencyAdmin";
import SingleUsersDetailByAgencyAdmin from "./SingleUsersDetailByAgencyAdmin";
import phoneIcon from "../assets/Images/phone_icon.png";
import emailIcon from "../assets/Images/email_icon.png";

const AgencyMarketerDetails = () => {
  const { id } = useParams();
  const { agency: AG, isLoading, isError, error } = useGetAgencyMarketer(id);
  const location = useLocation();
  const agency = location.state?.agency;
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        {AG?.photo ? (
          <img
            src={AG?.photo}
            alt="profile photo of AG marketer"
            className="  w-[70px] sm:w-[100px] md:w-[90px]  h-[70px] sm:h-[100px] md:h-[90px]  rounded-full object-cover"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-sm font-semibold text-white">
            DFC{" "}
          </div>
        )}
        <div>
          <h2 className="font-bold text-lg">{AG?.name || ""}</h2>
          <div className="text-sm text-gray-500 flex gap-4 pt-2">
            <div className="flex gap-1">
              <img className="w-[18px] h-[18px]" src={phoneIcon} alt="User" />
              <span>{AG?.mobile_number}</span>
            </div>
            <div className="flex gap-1">
              <img className="w-[18px] h-[18px]" src={emailIcon} alt="User" />
              <span>{AG?.email}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 mb-2">
        Agency Marketer &gt;{" "}
        <span className="text-gray-500">Agency Marketer Details</span>
      </div>

      {/* Title */}

      <div className="">
        <SingleLeadDetailByAgencyAdmin agency={agency} />
        <SingleUsersDetailByAgencyAdmin agency={agency} />
      </div>
    </div>
  );
};

export default AgencyMarketerDetails;
