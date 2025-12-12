import React, { useState } from "react";
import { CiSearch } from "react-icons/ci";
import { RiEdit2Fill, RiDeleteBin6Line } from "react-icons/ri";
import { IoAddCircleOutline } from "react-icons/io5";
import { NavLink } from "react-router-dom";
import Navbar from "../Components/Navbar";
import Loader from "../Components/Loader";
import PageCounter from "../Components/PageCounter";
import DynamicPagination from "../Components/DynamicPagination";
import useGETALLDOCTORS from "../Services/useGetAllDoctors";
import { BASE_URL } from "../config/config";
import toast from "react-hot-toast"; // ✅ import toast
import { useDeleteDoctor } from "../Services/Doctors/useDeleteDoctor"; // ✅ import hook

const Doctors = () => {
  const [detail] = useState(() => {
    return JSON.parse(localStorage.getItem("detail")) || {};
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);

  const ITEMS_PER_PAGE = 10;

  const { data, isLoading, isError, error } = useGETALLDOCTORS();
  const { mutate: deleteDoctor, isLoading: deletingDoctor } = useDeleteDoctor();

  const doctors = data?.data || [];

  if (isError) return <p>Error: {error.message}</p>;

  // Filter logic
  const filteredDoctors = doctors.filter((doctor) => {
    const fullName = `${doctor.first_name} ${doctor.last_name}`.toLowerCase();
    return (
      fullName.includes(searchTerm.toLowerCase()) ||
      doctor.phone_number?.includes(searchTerm) ||
      doctor.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  // Pagination logic
  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const currentDoctors = filteredDoctors.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  const totalPages = Math.ceil(filteredDoctors.length / ITEMS_PER_PAGE);

  const handleSearchChange = (e) => {
    const value = e.target.value.trimStart();
    setSearchTerm(value);
    setCurrentPage(1);
  };

  // ✅ Open modal before delete
  const openDeleteModal = (id) => {
    setSelectedDoctorId(id);
    setShowModal(true);
  };

  // ✅ Confirm delete with toast
  const confirmDelete = () => {
    if (selectedDoctorId) {
      deleteDoctor(selectedDoctorId, {
        onSuccess: () => {
          toast.success("Doctor deleted successfully!");
          setShowModal(false);
          setSelectedDoctorId(null);
        },
        onError: (err) => {
          toast.error(err?.response?.data?.message || "Failed to delete doctor");
        },
      });
    }
  };

  // ✅ Cancel delete
  const cancelDelete = () => {
    setShowModal(false);
    setSelectedDoctorId(null);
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
    <div className="bg-gray-100">
      {/* <Navbar /> */}

      {/* Header Section */}
      <div className="flex flex-col gap-4 md:flex-row justify-between items-start md:items-center p-4 bg-gray-100">
        <h1 className="font-semibold text-2xl text-gray-800">
          Practices / Clinics
        </h1>
        <div className="w-full md:w-auto flex flex-col gap-3 sm:flex-row items-center">
          {/* Search Box */}
          <div className="flex items-center border rounded-md p-2 bg-gray-100">
            <CiSearch className="text-2xl text-gray-500" />
            <input
              type="search"
              className="outline-none bg-gray-100 ml-2 text-gray-700 text-sm md:text-base w-full"
              placeholder="Search by Practice Name"
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>

          {/* Add Doctor Button */}
          <NavLink
            to={
              detail?.is_admin
                ? `/admin/add-new-doctor`
                : `/superadmin/add-new-doctor`
            }
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-[.70rem] rounded-md text-sm font-medium shadow hover:bg-blue-700 transition"
          >
            <IoAddCircleOutline className="text-lg" />
            Add New Practice / Clinic
          </NavLink>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="relative overflow-x-auto rounded-lg shadow-md sm:rounded-lg">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">Practice Id</th>
              <th className="px-4 py-3 text-left">Practice Name</th>
              <th className="px-4 py-3 text-left">Mobile Number</th>
              <th className="px-4 py-3 text-left hidden sm:table-cell">
                Email Address
              </th>
              <th className="px-4 py-3 text-left">Email Verification</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr>
                <td colSpan="7" className="py-10">
                  <Loader style="scale-80" />
                </td>
              </tr>
            ) : currentDoctors.length > 0 ? (
              currentDoctors?.map((doctor) => (
                <tr key={doctor.id} className="bg-white hover:bg-gray-50">
                  <td className="px-4 py-3">{doctor.id}</td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 font-medium text-gray-900">
                      {doctor?.profile_picture ? (
                        <img
                          src={`${BASE_URL}${doctor?.profile_picture?.replace(
                            /^\/media\//,
                            ""
                          )}`}
                          alt={doctor.name}
                          className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover border"
                          onError={(e) => {
                            e.target.src = "/placeholder-image.png";
                            e.target.onerror = null;
                          }}
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-sm font-normal text-white">
                          DOC
                        </div>
                      )}
                      {doctor.first_name} {doctor.last_name}
                    </div>
                  </td>

                  <td className="px-4 py-3"> {formatPhoneNumber(doctor.phone_number)}</td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    {doctor.email}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${doctor?.is_email_verified
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                        }`}
                    >
                      {doctor?.is_email_verified ? "Verified" : "Not Verified"}
                    </span>
                  </td>
                  <td className="px-4 py-6 flex gap-3">
                    <NavLink
                      to={
                        detail?.is_admin
                          ? `/admin/update-doctor/${doctor.id}/`
                          : `/superadmin/update-doctor/${doctor.id}/`
                      }
                      className="text-blue-600 hover:text-blue-800 text-lg"
                    >
                      <RiEdit2Fill />
                    </NavLink>
                    <button
                      onClick={() => openDeleteModal(doctor.id)}
                      className="text-red-600 hover:text-red-800 text-lg disabled:opacity-50"
                      disabled={deletingDoctor}
                    >
                      <RiDeleteBin6Line />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="7"
                  className="text-center py-8 text-gray-500 bg-white"
                >
                  {searchTerm
                    ? `No results found for "${searchTerm}"`
                    : "No doctors available"}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {currentDoctors.length > 0 && (
          <nav className="flex flex-col md:flex-row items-center justify-between p-4 bg-white">
            <PageCounter
              currentPage={currentPage}
              totalItems={filteredDoctors.length}
              itemsPerPage={ITEMS_PER_PAGE}
            />
            <div className="flex items-center space-x-1">
              <DynamicPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          </nav>
        )}
      </div>

      {/* ✅ Delete Confirmation Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-96 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Confirm Delete
            </h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this doctor? This action cannot be
              undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={cancelDelete}
                className="px-4 py-2 rounded-md border text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deletingDoctor}
                className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deletingDoctor ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Doctors;
