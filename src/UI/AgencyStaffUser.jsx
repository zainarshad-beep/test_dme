import React, { useMemo, useState } from "react";
import { CiSearch } from "react-icons/ci";
import { IoAddCircleOutline } from "react-icons/io5";
import { NavLink } from "react-router-dom";
import { RiDeleteBin6Line, RiEdit2Fill } from "react-icons/ri";
import Navbar from "../Components/Navbar";
import Loader from "../Components/Loader";
import { BASE_URL } from "../config/config";
import DeleteConfirmationModal from "../Reusable/DeleteConfirmationModal";
import toast from "react-hot-toast";
import useUpdateStaffStatus from "../Services/DMEStaffUser/useUpdateStaffStatus";
import DynamicPagination from "../Components/DynamicPagination";
import useGetAgencyStaffUser from "../Services/AgencyStaffUser/useGetAgencyStaffUser";
import { useDeleteAgencyStaffUser } from "../Services/AgencyStaffUser/useDeleteAgencyStaffUser";
import useUpdateAgencyStatus from "../Services/AgencyStaffUser/useUpdateStaffUserStatus";

const ITEMS_PER_PAGE = 10;

const AgencyStaffUser = () => {
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [enabled, setEnabled] = useState({});
  const { data: staffuser = [], isLoading, isError } = useGetAgencyStaffUser();
  const { mutate: deleteStaff, isLoading: isDeleting } =
    useDeleteAgencyStaffUser();
  const [staffid, setStaffid] = useState(null);
  const { mutate: updateStatus, isLoading: isUpdatingStatus } =
    useUpdateAgencyStatus();
  const [staffToDelete, setStaffToDelete] = useState(null);

  const filteredUsers = staffuser.filter((user) =>
    `${user.name}`.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const handleToggle = async (id, currentStatus) => {
    setStaffid(id);
    try {
      updateStatus({ id, is_active: !currentStatus });
    } catch (err) {
      console.error("Error during toggle:", err);
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value.trimStart();
    if (searchTerm === "" && value.startsWith(" ")) return;
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const paginatedUsers = filteredUsers.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleConfirmDelete = () => {
    deleteStaff(staffToDelete, {
      onSuccess: () => {
        setStaffToDelete(null);
        toast.success("Staff User deleted successfully!");
        if (currentPage > 1 && paginatedUsers.length === 1) {
          setCurrentPage(currentPage - 1);
        }
      },
      onError: () => {
        toast.error("Failed to delete staff user");
      },
    });
  };
  const handleDeleteClick = (id) => {
    setStaffToDelete(id);
  };
  return (
    <div className="px-4 sm:px-8 md:px-3 lg:px-8 ">
      <Navbar />
      <div className="pt-6  ">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="font-semibold text-2xl text-gray-800">Staff Users</h1>
        </div>

        {/* Search */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
          {/* Search Input */}
          <div className="flex items-center border rounded-md p-2 bg-gray-100 w-full md:w-auto">
            <CiSearch className="text-2xl text-gray-500" />
            <input
              type="search"
              className="outline-none bg-gray-100 w-full ml-2 text-gray-700"
              placeholder="Search by Name"
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
          <div className="justify-end flex-col flex mr-0 sm:mr-0 lg:mr-[30px] mt-2 sm:mt-2 lg:mt-0">
            <div className="bg-[#4755E5] rounded-md flex justify-center items-center">
              <NavLink
                to={
                  detail?.is_admin
                    ? "/admin/staffuser"
                    : detail?.is_dfc
                    ? "/agency/staffuser"
                    : "/dme/newstaffuser"
                }
              >
                <div className="bg-blue-600 rounded-md">
                  <NavLink to="/agency/new-agency-staff-user">
                    {" "}
                    <button className="flex items-center gap-2 text-base text-white px-5 py-3">
                      <IoAddCircleOutline className="w-6 h-6" /> Create new
                      Staff User
                    </button>
                  </NavLink>
                </div>
              </NavLink>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className=" relative overflow-x-auto rounded-lg shadow-md sm:rounded-lg border-gray-200 border-t">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500 ">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50  ">
            <tr>
              <th scope="col" className="px-4 py-3">
                User Name
              </th>
              <th scope="col" className="px-4 py-3">
                Mobile Number
              </th>
              <th scope="col" className="px-4 py-3">
                Email Address
              </th>
              <th scope="col" className="px-6 py-4">
                Status
              </th>
              <th scope="col" className="px-4 py-3">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr>
                <td colSpan="5" className="py-10">
                  <Loader style="scale-80" />
                </td>
              </tr>
            ) : paginatedUsers.length > 0 ? (
              [...paginatedUsers] // clone to avoid mutating original state
                .sort((a, b) => a.name?.localeCompare(b.name)) // sort alphabetically
                .map((staffUser) => (
                  <tr key={staffUser.id} className="bg-white hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 font-medium text-gray-900">
                        {staffUser?.photo ? (
                          <img
                            src={`${BASE_URL}${staffUser?.photo}`}
                            alt="Lead"
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-sm font-semibold text-white">
                            {staffUser?.name
                              ? staffUser?.name.charAt(0).toUpperCase()
                              : "STAFF USER"}
                          </div>
                        )}
                        <span className="font-medium">{staffUser.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">{staffUser?.mobile_number}</td>
                    <td className="px-4 py-3">{staffUser?.email}</td>

                    <td className="px-6 py-4 hidden sm:table-cell">
                      <label className="inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={!!staffUser.is_active}
                          onChange={() =>
                            handleToggle(staffUser.id, staffUser.is_active)
                          }
                          disabled={
                            isUpdatingStatus && staffid === staffUser.id
                          }
                        />
                        <div
                          className={`w-11 h-7 relative rounded-full transition-colors duration-300 ${
                            staffUser.is_active ? "bg-green-500" : "bg-gray-300"
                          }`}
                        >
                          <div
                            className={`w-6 h-6 absolute top-[2px] bg-white rounded-full shadow transform transition-transform duration-300 ${
                              staffUser.is_active
                                ? "translate-x-[18px]"
                                : "translate-x-1"
                            }`}
                          />
                        </div>
                      </label>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex gap-3 sm:gap-4">
                        <NavLink
                          to={
                            detail?.is_admin
                              ? `/admin/updatestaffuser/${staffUser.id}`
                              : detail?.is_dfc
                              ? `/agency/update-agency-staffuser/${staffUser.id}`
                              : `/dme/updatestaffuser/${staffUser.id}`
                          }
                          className="text-blue-500 hover:text-blue-700"
                          title="Edit"
                        >
                          <RiEdit2Fill className="text-lg" />
                        </NavLink>
                        <button
                          onClick={() => handleDeleteClick(staffUser.id)}
                          className="text-red-500 hover:text-red-700"
                          disabled={isDeleting}
                          title="Delete"
                        >
                          <RiDeleteBin6Line className="text-lg" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
            ) : null}
          </tbody>
        </table>

        {paginatedUsers?.length === 0 && !isLoading && (
          <div className="text-center py-8 text-gray-500">
            No Staff User Found
          </div>
        )}
        {/* Pagination */}
        {paginatedUsers?.length > 0 && (
          <div className="px-1 mb-2 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
            <span className="text-sm text-gray-500 ">
              Showing {startIndex + 1}–
              {Math.min(startIndex + ITEMS_PER_PAGE, paginatedUsers.length)} of{" "}
              {paginatedUsers.length}
            </span>
            <div className="flex gap-1">
              <DynamicPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        )}
      </div>
      <DeleteConfirmationModal
        isOpen={!!staffToDelete}
        onClose={() => setStaffToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Staff User"
        message="Are you sure you want to delete this staff user? This action cannot be undone."
        isLoading={isDeleting}
      />
    </div>
  );
};

export default AgencyStaffUser;
