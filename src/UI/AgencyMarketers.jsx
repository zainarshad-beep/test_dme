import React, { useEffect, useState } from "react";
import { CiSearch } from "react-icons/ci";
import { IoAddCircleOutline } from "react-icons/io5";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import useGetAllAgencies from "../Services/useGetAllAgencies";
import { FaEdit } from "react-icons/fa";
import { RiDeleteBin6Line, RiEdit2Fill } from "react-icons/ri";
import { IoMdEye } from "react-icons/io";
import { useDeleteAgencyMarketer } from "./../Services/AgencyMarketer/useDeleteAgency";
import { toast } from "react-hot-toast"; // Import toast for notifications
import Loader from "../Components/Loader";
import Navbar from "../Components/Navbar";
import DynamicPagination from "../Components/DynamicPagination";

const AgencyMarketers = () => {
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  const { agency = [], isLoading: loading, refetch } = useGetAllAgencies();
  const { mutate: deleteAgencyMarketer, isLoading: isDeleting } =
    useDeleteAgencyMarketer();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [agencyToDelete, setAgencyToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredAgencies = agency?.filter(
    (agencyItem) =>
      agencyItem?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
      agencyItem?.email?.toLowerCase()?.includes(searchTerm?.toLowerCase())
  );

  // Calculate pagination
  const totalItems = filteredAgencies?.length || 0;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredAgencies?.slice(startIndex, endIndex) || [];

  const handleEdit = (id) => {
    if (detail?.is_admin) {
      navigate(`/admin/update-agency-marketer/${id}`, { state: { id } });
    } else {
      navigate(`/superadmin/update-agency-marketer/${id}`, { state: { id } });
    }
  };

  const handleDelete = (id) => {
    setAgencyToDelete(id);
    setIsModalOpen(true);
  };

  const confirmDelete = () => {
    deleteAgencyMarketer(agencyToDelete, {
      onSuccess: () => {
        setIsModalOpen(false);
        setAgencyToDelete(null);
        toast.success("Agency deleted successfully!");
        refetch();
        // Ensure modal is closed

        // Adjust pagination if needed
        if (currentItems.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      },
      onError: (error) => {
        // toast.error("Failed to delete agency.");
      },
    });
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  function formatPhoneNumber(number) {
    if (!number) return "Not Available";

    // Remove all non-numeric characters
    const cleaned = number.toString().replace(/\D/g, "");

    // Ensure it's a valid 10-digit US number
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(
        6
      )}`;
    }

    // If it starts with +1 and has 11 digits, format as US too
    if (cleaned.length === 11 && cleaned.startsWith("1")) {
      return `(${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(
        7
      )}`;
    }

    // Otherwise, return the raw input (could be international)
    return number;
  }

  return (
    <div className="">
      {/* <Navbar /> */}
      <div className="flex flex-col lg:flex-row px-3 justify-between items-center mb-6 pt-6">
        <h1 className="font-semibold text-2xl">Agency Marketers</h1>
      </div>

      {/* Search and Add Button */}
      <div className="flex flex-col md:flex-row px-3 justify-between items-center gap-4 mb-6">
        <div className="flex items-center border rounded-md p-2 bg-gray-100   ">
          <CiSearch className="text-2xl text-gray-500" />
          <input
            type="search"
            className="outline-none bg-gray-100  ml-2 text-gray-700 text-sm  md:text-base"
            value={searchTerm}
            onChange={(e) => {
              const value = e.target.value;
              // Block input if it's starting with a space
              if (searchTerm === "" && value.startsWith(" ")) return;
              setSearchTerm(value);
              setCurrentPage(1);
            }}
            placeholder="Search by Name"
          />
        </div>
        {/* {!detail?.is_superadmin && ( */}
        <NavLink
          to={
            detail?.is_admin
              ? "/admin/add-new-agency"
              : "/superadmin/add-new-agency"
          }
          className="w-full md:w-auto"
        >
          <button className="font-medium bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-3 rounded-md flex items-center gap-2 transition-colors">
            <IoAddCircleOutline className="text-xl" />
            Add New Agency Marketer
          </button>
        </NavLink>

      </div>

      {/* Table */}
      <div className="relative overflow-x-auto shadow-md sm:rounded-lg border-t border-gray-200 ">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500 ">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50  ">
            <tr>
              <th scope="col" className="px-6 py-3">
                Agency Name
              </th>
              <th scope="col" className="px-6 py-3 hidden lg:table-cell">
                DME License #
              </th>
              <th scope="col" className="px-6 py-3 hidden lg:table-cell">
                Business EIN #
              </th>
              <th scope="col" className="px-6 py-3">
                Email Address
              </th>
              <th scope="col" className="px-6 py-3 hidden lg:table-cell">
                Mobile Number
              </th>
              <th scope="col" className="px-6 py-3 text-left">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="py-10">
                  <Loader style="scale-80" />
                </td>
              </tr>
            ) : (
              currentItems?.map((agency) => (
                <tr
                  key={agency.id}
                  className="bg-white border-b hover:bg-gray-50 "
                >
                  <td className="px-5 py-4 ">
                    <div className="flex items-center space-x-3 font-medium text-gray-900">
                      {agency?.photo ? (
                      <img
                        src={agency?.photo}
                        alt="Lead"
                        className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full object-cover flex-shrink-0 bg-gray-300 flex items-center justify-center text-sm font-semibold text-white">
                        {agency.name
                          ? agency.name.charAt(0).toUpperCase()
                          : "AM"}
                      </div>
                    )}
                      <span>{agency.name}</span>
                    </div>
                  </td>

                  <td className="px-6 py-4 hidden lg:table-cell">
                    {agency.dme_license_number}
                  </td>
                  <td className="px-6 py-4 hidden lg:table-cell">
                    {agency.business_insurance_number}
                  </td>
                  <td className="px-6 py-4">{agency.email}</td>
                  <td className="px-6 py-4 hidden lg:table-cell">
                    {formatPhoneNumber(agency.mobile_number)}
                  </td>
                  <td className=" py-4">
                    <div className="flex items-center justify-center gap-2">
                      <NavLink
                        to={
                          detail?.is_admin
                            ? `/admin/agenciesdetail/${agency.id}`
                            : `/superadmin/agenciesdetail/${agency.id}`
                        }
                        state={{ agency }}
                        className="text-gray-600 hover:text-gray-800"
                      >
                        <IoMdEye className="text-xl" />
                      </NavLink>

                      <button
                        onClick={() => handleEdit(agency.id)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <RiEdit2Fill className="text-xl" />
                      </button>

                      <button
                        onClick={() => handleDelete(agency.id)}
                        className="text-red-600 hover:text-red-800 disabled:opacity-50"
                        disabled={isDeleting}
                      >
                        <RiDeleteBin6Line className="text-xl" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* {loading && (
          <div className="p-4 text-center text-gray-500">
            Loading agencies...
          </div>
        )} */}

        {!loading && filteredAgencies?.length === 0 && (
          <div className="p-4 text-center text-gray-500">No Agency Marketer is found.</div>
        )}

        {/* Pagination */}
        {currentItems?.length > 0 && (
          <nav className="flex items-center justify-between pt-4 px-1 mb-2">
            <span className="text-sm font-normal text-gray-500">
              Showing{" "}
              <span className="font-semibold">
                {startIndex + 1}-{Math.min(endIndex, totalItems)}
              </span>{" "}
              of <span className="font-semibold">{totalItems}</span>
            </span>
            <DynamicPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </nav>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold mb-4">Confirm Delete</h3>
            <p className="mb-6">Are you sure you want to delete this agency?</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg disabled:opacity-50"
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgencyMarketers;
