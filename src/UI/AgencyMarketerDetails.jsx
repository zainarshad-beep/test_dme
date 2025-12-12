import React from "react";
import { CiSearch } from "react-icons/ci";
import { IoAddCircleOutline } from "react-icons/io5";
import { NavLink } from "react-router-dom";

const AgencyMarketerDetails = () => {
  return (
    <div className="p-4 sm:p-6 md:p-8 lg:p-12">
      <div className="flex flex-col lg:flex-row justify-between items-center mb-6">
        <div className="font-semibold text-xl">Agency Marketer Details</div>
        <div className="flex items-center gap-2 mt-4 lg:mt-0">
          <button>
            <p className="font-semibold">Mark Watson</p>
            <p className="text-xs">@mark.watson</p>
          </button>
        </div>
      </div>
      {/* Search and Add Button */}
      <div className="flex flex-col md:flex-row justify-between px-8 items-center gap-4 mb-6">
        <div className="flex items-center border rounded-md p-2 bg-gray-200 w-full md:w-auto">
          <CiSearch className="text-2xl text-gray-500" />
          <input
            type="search"
            id="search"
            name="search"
            className="outline-none bg-gray-200 w-full ml-2"
            placeholder="Search"
            aria-required="true"
          />
        </div>
        <NavLink to="/admin/viewdetailagency ">
          <button className="font-medium bg-blue-500 text-sm text-white p-2 rounded-md flex items-center gap-1">
            <IoAddCircleOutline className="text-2xl" />
            Add New Agency Marketer
          </button>
        </NavLink>
      </div>
      {/* Table Headers */}
      <div className="grid grid-cols-3 md:grid-cols-4 text-sm lg:text-base lg:grid-cols-7 gap-4 px-4 md:px-2 text-gray-600 font-semibold mb-2">
        <p className="text-center">ID</p>
        <p className="text-center hidden lg:block">Lead Name</p>
        <p className="text-center hidden lg:block">Category Name</p>
        <p className="text-center">Price</p>
        <p className="text-center hidden lg:block">Lead Fee</p>
        <p className="text-center">Thumbnail</p>
        <p className="text-center">Action</p>
      </div>
    </div>
  );
};

export default AgencyMarketerDetails;
