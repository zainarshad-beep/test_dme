import React, { useState } from "react";
import { BASE_URL } from "../config/config";
import avatar from "../assets/Images/demi_image.jpg";
import phoneIcon from "../assets/Images/phone_icon.png";
import emailIcon from "../assets/Images/email_icon.png";
import { FaUserCircle } from "react-icons/fa";
import { GiHamburgerMenu } from "react-icons/gi";

const Navbar = ({ setIsSidebarOpen, isSidebarOpen }) => {
  const userDetail = JSON.parse(localStorage.getItem("data")) || {};
  const [openDropdown, setOpenDropdown] = useState(false);

  const profile = userDetail?.profile || {};

  return (
    // ADDED: sticky top-0 and z-10 (or higher if needed)
    <div className="w-full bg-white px-4 py-2 shadow-md sticky top-0 z-30"> 
      {/* Main navbar row */}
      <div className="flex items-center justify-between">

        {/* Left: Hamburger */}
        <GiHamburgerMenu
          className=" w-7 h-7 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            setIsSidebarOpen(!isSidebarOpen);
          }}
        />
        <div></div>
        {/* Right: Profile section */}
        <div className="relative flex items-center gap-3 cursor-pointer"
          onClick={() => setOpenDropdown(!openDropdown)}>

          {/* Profile picture */}
          {profile?.profile_picture ? (
            <img
              className="w-[45px] h-[45px] rounded-full object-cover"
              src={`${BASE_URL}${profile.profile_picture}`}
              alt="User"
            />
          ) : (
            <FaUserCircle className="w-[45px] h-[45px]" />
          )}

          {/* Name */}
          <p className="font-medium">
            {profile?.name ||
              `${profile?.first_name || ""} ${profile?.last_name || ""}`.trim()}
          </p>

          {/* Dropdown */}
          {openDropdown && (
            <div className="absolute right-0 top-[60px] w-[250px] bg-white text-black shadow-lg rounded-md py-4 px-4 animate-slideDown z-20">
              <p className="font-semibold text-lg mb-2">
                {profile?.name ||
                  `${profile?.first_name || ""} ${profile?.last_name || ""}`}
              </p>

              <div className="flex items-center gap-2 mb-2">
                <img src={phoneIcon} className="w-[18px]" alt="Phone" />
                <p>{profile?.mobile_number || "+1 (954)-272-8515"}</p>
              </div>

              <div className="flex items-center gap-2">
                <img src={emailIcon} className="w-[18px]" alt="Email" />
                <p>{profile?.email}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Animation */}
      <style>
        {`
        .animate-slideDown {
          animation: slideDown 0.25s ease-out forwards;
        }
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0px);
          }
        }
        `}
      </style>
    </div>
  );
};

export default Navbar;