import React, { useState, useMemo } from "react";
import { FiFilter } from "react-icons/fi";
import { CiSearch } from "react-icons/ci";
import { IoAddCircleOutline } from "react-icons/io5";
import { NavLink } from "react-router-dom";
import { RiDeleteBin6Line, RiEdit2Fill } from "react-icons/ri";
import { FaUserCircle } from "react-icons/fa";
import Navbar from "../Components/Navbar";
import Loader from "../Components/Loader";
import useGetAllUsers from "../Services/useGETALLUSERS";
import { BASE_URL } from "../config/config";
import DynamicPagination from "../Components/DynamicPagination";
import PageCounter from "../Components/PageCounter";
import useDeleteUser from "../Services/useDeleteUserList";
import ChangePasswordModal from "../Components/ChangePasswordModal";
import useUpdatePassword from "../Services/useUpdatePassword";

const ITEMS_PER_PAGE = 10;

const AdminUserList = () => {
  const { admins, dfcs, dmeUsers, subDmeUsers, dfcUsers, isLoading, isError } =
    useGetAllUsers();
  const users = [
    ...admins.map((user) => ({ ...user, type: "Admin", type_key: "admin" })),
    ...dfcs.map((user) => ({
      ...user,
      type: "Agency Marketer",
      type_key: "dfc",
    })),
    ...dmeUsers.map((user) => ({
      ...user,
      type: "DME",
      type_key: "dme_user",
    })),
    ...subDmeUsers.map((user) => ({
      ...user,
      type: "Staff User ( DME )",
      type_key: "sub_dme_user",
    })),
    ...dfcUsers.map((user) => ({
      ...user,
      type: "Staff User ( Agency Marketer )",
      type_key: "dfc_user",
    })),
  ];

  const [detail] = useState(() => {
    return JSON.parse(localStorage.getItem("detail")) || {};
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [selectedUserTypes, setSelectedUserTypes] = useState([]);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const { mutate: updatePassword, isLoading: updatingPassword } =
    useUpdatePassword();

  // ✅ Phone number formatter
  const formatUSPhoneNumber = (number) => {
    if (!number) return "Not Available";
    const cleaned = ("" + number).replace(/\D/g, "");
    if (cleaned.length === 10) {
      const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
      if (match) {
        return `(${match[1]}) ${match[2]}-${match[3]}`;
      }
    }
    return number;
  };

  const handleSearchChange = (e) => {
    const value = e.target.value.trimStart();
    if (searchTerm === "" && value.startsWith(" ")) return;
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const toggleUserType = (type) => {
    setSelectedUserTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
    setCurrentPage(1);
  };

  const handleOpenPasswordModal = (user) => {
    setSelectedUser(user);
    setIsPasswordModalOpen(true);
  };

  const handlePasswordUpdate = ({ new_password, confirm_password }) => {
    if (!selectedUser) return;

    updatePassword({
      user_type: selectedUser?.type_key,
      user_id: selectedUser?.id,
      new_password,
      confirm_password,
    });
  };

  const filteredUsers = useMemo(() => {
    return users?.filter((user) => {
      const fullName = `${user?.first_name || ""} ${user?.last_name || ""} ${
        user?.name || ""
      }`.toLowerCase();
      const email = (user?.email || "").toLowerCase();
      const phone = (
        user?.phone_number ||
        user?.mobile_number ||
        ""
      ).toLowerCase();
      const type = (user?.type || "").toLowerCase();
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        fullName.includes(search) ||
        email.includes(search) ||
        phone.includes(search) ||
        type.includes(search);

      const matchesTypeFilter =
        selectedUserTypes.length === 0 ||
        selectedUserTypes.includes(user?.type);

      return matchesSearch && matchesTypeFilter;
    });
  }, [users, searchTerm, selectedUserTypes]);

  const { deleteUser, isLoading: loading } = useDeleteUser();
  const handleDeleteClick = (user_type, user_id) => {
    deleteUser({ user_type, user_id });
  };

  const totalPages = Math.ceil(filteredUsers?.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedUsers = filteredUsers?.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  return (
    <div className="bg-gray-100">
      {/* <Navbar /> */}

      <h1 className="font-semibold px-4 text-2xl text-gray-800 mt-5">Users List</h1>

      <div className="flex flex-col gap-4 px-3 md:flex-row justify-between items-start md:items-center py-7 bg-gray-100">
        <div className="flex items-center border rounded-md p-2 bg-gray-100">
          <CiSearch className="text-2xl text-gray-500" />
          <input
            type="search"
            className="outline-none bg-gray-100 ml-2 text-gray-700 text-sm md:text-base w-full"
            placeholder="Search by User Name"
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>
        <div className="flex gap-5">
          <div
            className="relative"
            onMouseEnter={() => setShowFilterDropdown(true)}
            onMouseLeave={() => setShowFilterDropdown(false)}
          >
            <button className="flex items-center gap-2 px-4 py-2 border rounded-md bg-white shadow-sm">
              <FiFilter /> Filter
            </button>
            {showFilterDropdown && (
              <div className="absolute right-0 mt-1 w-60 bg-white border rounded-lg shadow-lg p-3 space-y-2 z-10">
                {[
                  "Admin",
                  "Agency Marketer",
                  "DME",
                  "Staff User ( DME )",
                  "Staff User ( Agency Marketer )",
                ].map((type) => (
                  <label key={type} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedUserTypes.includes(type)}
                      onChange={() => toggleUserType(type)}
                    />
                    {type}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="relative overflow-x-auto rounded-lg  shadow-md sm:rounded-lg border-t border-gray-200 ">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500 ">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50  ">
            <tr>
              <th className="px-4 py-3 text-left">User Name</th>
              <th className="px-4 py-3 text-left">User Type</th>
              <th className="px-4 py-3 text-left hidden sm:table-cell">
                Email Address
              </th>
              <th className="px-4 py-3 text-left hidden sm:table-cell">
                Mobile Number
              </th>
              <th className="px-4 py-3 text-left hidden sm:table-cell">
                Status
              </th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr>
                <td colSpan="6" className="py-10 text-center">
                  <Loader style="scale-80" />
                </td>
              </tr>
            ) : paginatedUsers.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-10 text-gray-500">
                  No users found
                </td>
              </tr>
            ) : (
              paginatedUsers.map((user, idx) => (
                <tr key={idx} className="">
                  <td className="px-4 py-3 flex items-center gap-2 font-medium text-gray-900">
                    {user?.photo || user?.profile_picture ? (
                      <img
                        src={`${BASE_URL}${
                          user?.photo || user?.profile_picture
                        }`}
                        alt={user?.first_name || user?.name || "User"}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <FaUserCircle className="w-8 h-8 text-gray-400" />
                    )}
                    <span>
                      {user?.first_name || ""} {user?.last_name || ""}{" "}
                      {user?.name || ""}
                    </span>
                  </td>
                  <td className="px-4 py-3">{user.type}</td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    {user.email}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    {formatUSPhoneNumber(
                      user.phone_number || user?.mobile_number
                    )}
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    <span
                      className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${
                        user.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {user.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex gap-3 sm:gap-4">
                      <button
                        className="text-blue-500 hover:text-blue-700"
                        title="Change Password"
                        onClick={() => handleOpenPasswordModal(user)}
                      >
                        <RiEdit2Fill className="text-lg" />
                      </button>
                      <button
                        className="text-red-500 hover:text-red-700"
                        title="Delete"
                        disabled={isLoading}
                        onClick={() =>
                          handleDeleteClick(user.type_key, user.id)
                        }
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

        <ChangePasswordModal
          isOpen={isPasswordModalOpen}
          onClose={() => setIsPasswordModalOpen(false)}
          onSubmit={handlePasswordUpdate}
          userName={
            selectedUser?.first_name ||
            selectedUser?.name ||
            selectedUser?.email
          }
        />

        {filteredUsers?.length > 0 && (
          <nav className="flex flex-col md:flex-row items-center justify-between p-4 bg-white">
            <PageCounter
              currentPage={currentPage}
              totalItems={filteredUsers?.length}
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
    </div>
  );
};

export default AdminUserList;
