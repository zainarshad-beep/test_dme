import React, { useState, useMemo } from "react";
import { CiSearch } from "react-icons/ci";
import { IoAddCircleOutline } from "react-icons/io5";
import { NavLink } from "react-router-dom";
import { RiDeleteBin6Line, RiEdit2Fill } from "react-icons/ri";
import { FaUserCircle } from "react-icons/fa";
import useAdminInSuperAdmin from "../Services/AdminInSuperAdmin/useAdminInSuperAdmin";
import { useDeleteAdminUser } from "../Services/AdminInSuperAdmin/useDeleteAdminUser";
import toast from "react-hot-toast";
import Loader from "../Components/Loader";
import Navbar from "../Components/Navbar";
import PageCounter from "../Components/PageCounter";
import DynamicPagination from "../Components/DynamicPagination";

const ITEMS_PER_PAGE = 10;

// Phone number formatting utility function
const formatPhoneNumber = (phoneNumber) => {
  if (!phoneNumber) return "Not Available";

  // Remove all non-digit characters
  const cleaned = phoneNumber.replace(/\D/g, "");

  // Check if the phone number matches expected length
  if (cleaned.length === 10) {
    // Format as (XXX) XXX-XXXX for US numbers
    return `(${cleaned.substring(0, 3)}) ${cleaned.substring(
      3,
      6
    )}-${cleaned.substring(6)}`;
  } else if (cleaned.length > 10) {
    // For international numbers, format with + and country code
    return `+${cleaned.substring(0, cleaned.length - 10)} (${cleaned.substring(
      cleaned.length - 10,
      cleaned.length - 7
    )}) ${cleaned.substring(
      cleaned.length - 7,
      cleaned.length - 4
    )}-${cleaned.substring(cleaned.length - 4)}`;
  }

  // Return original if doesn't match expected patterns
  return phoneNumber;
};

const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Confirm Deletion
        </h3>
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete this admin? This action cannot be
          undone.
        </p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:bg-red-400"
            disabled={isLoading}
          >
            {isLoading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminInSuperAdmin = () => {
  const {
    admins: apiAdmins = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useAdminInSuperAdmin();

  const { mutate: deleteAdmin, isLoading: isDeleting } = useDeleteAdminUser();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStatus, setSelectedStatus] = useState([]);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [adminToDelete, setAdminToDelete] = useState(null);

  const handleSearchChange = (e) => {
    const value = e.target.value.trimStart();
    if (searchTerm === "" && value.startsWith(" ")) return;
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleDeleteClick = (userId) => {
    setAdminToDelete(userId);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (adminToDelete) {
      deleteAdmin(
        { user_id: adminToDelete },
        {
          onSuccess: () => {
            refetch();
            setDeleteModalOpen(false);
            toast.success("Admin deleted successfully");
          },
          onError: (error) => {
            toast.error(`Failed to delete admin: ${error.message}`);
          },
        }
      );
    }
  };

  const sortedAdmin = useMemo(() => {
    const users = [...apiAdmins];

    return users.sort((a, b) => {
      const nameA = `${a.first_name || ""} ${a.last_name || ""}`.toLowerCase();
      const nameB = `${b.first_name || ""} ${b.last_name || ""}`.toLowerCase();
      return nameA.localeCompare(nameB);
    });
  }, [apiAdmins]);

  const filteredUsers = useMemo(() => {
    if (!sortedAdmin) return [];

    return sortedAdmin.filter((user) => {
      const fullName = `${user?.first_name || ""} ${
        user?.last_name || ""
      }`.toLowerCase();
      const email = (user?.email || "").toLowerCase();
      const phone = (user?.phone_number || "").toLowerCase();
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        fullName.includes(search) ||
        email.includes(search) ||
        phone.includes(search);

      const matchesStatusFilter =
        selectedStatus.length === 0 ||
        (selectedStatus.includes("active") && user.is_active) ||
        (selectedStatus.includes("inactive") && !user.is_active) ||
        (selectedStatus.includes("blocked") && user.is_blocked);

      return matchesSearch && matchesStatusFilter;
    });
  }, [sortedAdmin, searchTerm, selectedStatus]);

  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedUsers = filteredUsers.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const toggleStatusFilter = (status) => {
    setSelectedStatus((prev) =>
      prev.includes(status)
        ? prev.filter((s) => s !== status)
        : [...prev, status]
    );
    setCurrentPage(1);
  };

  // if (isLoading) return <Loader />;

  if (isError) {
    return (
      <div className="">
        Error: {error.message}
        <button onClick={refetch}>Retry</button>
      </div>
    );
  }

  return (
    <div className="">
      {/* <Navbar /> */}
      <h1 className="font-semibold text-2xl px-2 text-gray-800 mt-5">Admin Users</h1>

      <div className="border-b border-gray-100  bg-gray-100 p-2 flex flex-col gap-4 md:flex-row justify-between items-start md:items-center py-7">
        <div className="flex items-center border rounded-md p-2 bg-gray-100 w-full md:w-auto">
          <CiSearch className="text-2xl text-gray-500" />
          <input
            type="search"
            className="outline-none bg-gray-100 ml-2 text-gray-700 text-sm md:text-base w-full"
            placeholder="Search by Name"
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>

        <div className="flex items-center gap-3">
          <NavLink
            to="/superadmin/add-admin"
            className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <IoAddCircleOutline className="shrink-0" />
            <span>Add New Admin</span>
          </NavLink>
        </div>
      </div>

      <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">Admin Name</th>
              <th className="px-4 py-3 text-left">Email Address</th>
              <th className="px-4 py-3 text-left">Mobile Number</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr>
                <td colSpan="6" className="py-10">
                  <Loader style="scale-80" />
                </td>
              </tr>
            ) : paginatedUsers.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-10 text-gray-500">
                  {apiAdmins.length === 0
                    ? "No admin users found"
                    : "No matching admin user found"}
                </td>
              </tr>
            ) : (
              paginatedUsers.map((user) => (
                <tr key={user.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 flex items-center gap-3 font-medium text-gray-900">
                    {user.profile_picture ? (
                      <img
                        src={user.profile_picture}
                        alt={`${user.first_name} ${user.last_name}`}
                        className="w-8 h-8 rounded-full object-cover border border-gray-300"
                      />
                    ) : (
                      <FaUserCircle className="w-8 h-8 text-gray-400" />
                    )}
                    <span className="text-sm font-medium text-gray-900">
                      {user.first_name} {user.last_name}
                    </span>
                  </td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">
                    {formatPhoneNumber(user.phone_number)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.is_blocked
                          ? "bg-red-100 text-red-800"
                          : user.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {user.is_blocked
                        ? "Blocked"
                        : user.is_active
                        ? "Active"
                        : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3 sm:gap-4">
                      <NavLink
                        to={`/superadmin/edit-admin/${user.id}`}
                        className="text-blue-500 hover:text-blue-700"
                        title="Edit"
                      >
                        <RiEdit2Fill className="text-lg" />
                      </NavLink>
                      <button
                        className="text-red-500 hover:text-red-700"
                        title="Delete"
                        onClick={() => handleDeleteClick(user.id)}
                      >
                        <RiDeleteBin6Line className="text-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {filteredUsers.length > 0 && (
          <nav className="flex flex-col md:flex-row items-center justify-between p-4 bg-white ">
            <PageCounter
              currentPage={currentPage}
              totalItems={filteredUsers.length}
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

      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default AdminInSuperAdmin;
