import React, { useState } from "react";
import { BiEdit, BiUser } from "react-icons/bi";
import { CiLocationOn, CiPhone, CiSearch } from "react-icons/ci";
import { FaUserShield } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

const MyLeads = () => {
  return (
    <div>
      <div className="flex justify-between p-6">
        <div className="font-semibold text-xl py-8"></div>
        <div className="flex items-center gap-2">
          {/* <img className="w-12 rounded-full" src={usman} alt="User" /> */}
        </div>
      </div>
      <div className="flex justify-between px-12">
        <div className="flex w-[50%]">
          <div className="flex items-center gap-2">
            {/* <img className="w-10 rounded-full" src={usman} alt="User" /> */}
            <div>
              <p className="font-semibold">Mark Watson</p>
              <div className="flex gap-3">
                <p className="flex items-center gap-1 text-gray-400 text-sm">
                  <CiPhone className="text-black text-base" />
                  (302) 555-0107
                </p>
                <p className="flex items-center gap-1 text-gray-400 text-sm">
                  <MdEmail className="text-black" />
                  markwatson@example.com
                </p>
              </div>
              <p className="flex items-center gap-2 text-gray-400 text-sm">
                <CiLocationOn className="text-black" />
                2118 Thornridge Cir. Syracuse, Connecticut 35624
              </p>
            </div>
          </div>
        </div>
      </div>
      <p className="px-12 py-6 font-bold text-xl">My Leads</p>

      <div className="flex justify-between p-12">
        <div className="border rounded-full p-2 bg-gray-200 font-medium flex items-center gap-2">
          <CiSearch className="text-2xl text-gray-500" />
          <input
            type="search"
            id="search"
            name="search"
            className="outline-none bg-gray-200 w-full"
            placeholder="Search"
            aria-required="true"
          />
        </div>
      </div>
      <div className="flex justify-between items-center px-12 text-gray-400">
        <p>Lead Number</p>
        <p>Category Name</p>
        <p>Price</p>
        <p>Prescription</p>
        <p>Action</p>
      </div>
    </div>
  );
};

export default MyLeads;
