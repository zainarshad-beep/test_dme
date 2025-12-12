import { CiSearch } from "react-icons/ci";
import { IoAddCircleOutline } from "react-icons/io5";
import { NavLink, useNavigate } from "react-router-dom";
import { RiDeleteBin6Line, RiEdit2Fill } from "react-icons/ri";
import { useState } from "react";
import useGetAllDMEUsers from "../Services/useGetAllDME";
import { useDeleteDMEUser } from "../Services/DMEAdmin/useDeleteDME";
import { useUpdateDMEStatus } from "../Services/DMEAdmin/useUpdateDMEStatus";
import Loader from "../Components/Loader";
import Navbar from "../Components/Navbar";
import { saveAs } from "file-saver";
import DynamicPagination from "../Components/DynamicPagination";
import { BASE_URL } from "../config/config";

const Users = () => {
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });

  const { dmeUsers, isLoading } = useGetAllDMEUsers();
  const {
    mutate: deleteDMEUser,
    isLoading: isDeleting,
    isError: isDeleteError,
    error: deleteError,
  } = useDeleteDMEUser();

  const { mutate: updateStatus, isLoading: isUpdatingStatus } =
    useUpdateDMEStatus();

  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredUsers = dmeUsers?.filter(
    (user) =>
      `${user.first_name} ${user.last_name}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatUSPhone = (phone) => {
    if (!phone) return "";
    let cleaned = ("" + phone).replace(/\D/g, "");
    if (cleaned.length === 11 && cleaned.startsWith("1")) {
      cleaned = cleaned.slice(1);
    }
    if (cleaned.length === 10) {
      const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return phone;
  };

  const totalItems = filteredUsers?.length || 0;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems =
    filteredUsers?.slice(startIndex, startIndex + itemsPerPage) || [];

  const handleEdit = (user) => {
    if (detail?.is_admin) {
      navigate(`/admin/update-dme-agency/${user.id}`, { state: { user } });
    } else {
      navigate(`/superadmin/update-dme-agency/${user.id}`, { state: { user } });
    }
  };

  const handleDeleteConfirm = () => {
    if (!userToDelete) return;

    deleteDMEUser(userToDelete.id, {
      onSuccess: () => {
        if (currentItems.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
        setIsModalOpen(false);
        setUserToDelete(null);
      },
      onError: () => {
        setIsModalOpen(false);
      },
    });
  };

  const handleDownload = () => {
    if (!dmeUsers || dmeUsers.length === 0) {
      alert("No users to download");
      return;
    }

    const headers = ["DME Name", "Mobile Number", "Email Address"];
    let csvContent = headers.join(",") + "\n";

    dmeUsers.forEach((user) => {
      const name = `${user.first_name} ${user.last_name}`.trim();
      const row = [name, user.mobile_number, user.email]
        .map((field) => `"${(field || "").replace(/"/g, '""')}"`)
        .join(",");
      csvContent += row + "\n";
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    saveAs(blob, `dme_users_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  return (
    <div className="">
      {/* <Navbar /> */}
      <div className="flex flex-col px-4 lg:flex-row justify-between items-center mb-6 pt-6">
        <h1 className="font-semibold text-2xl">DME Agency</h1>
      </div>

      {/* Search and Add Button */}
      <div className="flex flex-col px-3 md:flex-row justify-between items-center gap-4 mb-6">
        <div className="flex items-center border rounded-md p-2 bg-gray-100">
          <CiSearch className="text-2xl text-gray-500" />
          <input
            type="search"
            className="outline-none bg-gray-100 ml-2 text-gray-700 text-sm md:text-base"
            value={searchTerm}
            onChange={(e) => {
              const value = e.target.value;
              if (searchTerm === "" && value.startsWith(" ")) return;
              setSearchTerm(value);
              setCurrentPage(1);
            }}
            placeholder="Search by Name"
          />
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleDownload}
            className="font-medium bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-2 rounded-md flex items-center gap-2 transition-colors"
          >
            Download CSV
          </button>
          <NavLink
            to={
              detail?.is_admin
                ? "/admin/new-dme-agency"
                : "/superadmin/new-dme-agency"
            }
            className="w-full md:w-auto"
          >
            <button className="font-medium bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-md flex items-center gap-2 transition-colors">
              <IoAddCircleOutline className="text-xl" />
              Add New DME Agency
            </button>
          </NavLink>
        </div>
      </div>

      {/* Table */}
      <div className="relative overflow-x-auto shadow-md sm:rounded-lg border-t border-gray-200">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-6 py-3">DME Company Name</th>
              <th className="px-6 py-3">Mobile Number</th>
              <th className="px-6 py-3">Email Address</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="7" className="py-10">
                  <Loader style="scale-80" />
                </td>
              </tr>
            ) : (
              currentItems?.map((user) => {
                const photoURL = user?.photo
                  ? detail?.is_superadmin
                    ? `${BASE_URL}${user?.photo}`
                    : user?.photo
                  : null;
                return (
                  <tr
                    key={user.id}
                    className="bg-white border-b hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap flex items-center gap-2">
                      {photoURL ? (
                        <img
                          src={photoURL}
                          alt="User"
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-sm font-semibold text-white">
                          {user.name
                            ? user.name.charAt(0).toUpperCase()
                            : "DME"}
                        </div>
                      )}
                      {user.first_name} {user.last_name}
                    </td>
                    <td className="px-6 py-4">
                      {formatUSPhone(user.mobile_number)}
                    </td>
                    <td className="px-6 py-4">{user.email}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          user.is_active
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 space-x-3">
                      <button
                        onClick={() => handleEdit(user)}
                        className="text-blue-600 hover:text-blue-800"
                        aria-label="Edit user"
                      >
                        <RiEdit2Fill className="text-xl" />
                      </button>
                      <button
                        onClick={() => {
                          setUserToDelete(user);
                          setIsModalOpen(true);
                        }}
                        className="text-red-600 hover:text-red-800"
                        aria-label="Delete user"
                        disabled={isDeleting}
                      >
                        <RiDeleteBin6Line className="text-xl" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {!isLoading && filteredUsers?.length === 0 && (
          <div className="p-4 text-center text-gray-500"> No DME Agency found</div>
        )}

        {/* Pagination */}
        {currentItems?.length > 0 && (
          <div className="px-1 mb-2 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
            <span className="text-sm font-normal text-gray-500">
              Showing{" "}
              <span className="font-semibold">
                {startIndex + 1}-
                {Math.min(startIndex + itemsPerPage, totalItems)}
              </span>{" "}
              of <span className="font-semibold">{totalItems}</span>
            </span>
            <DynamicPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold mb-4">Confirm Delete</h3>
            <p className="mb-6">Are you sure you want to delete this user?</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg"
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {isDeleteError && (
        <div className="mt-4 p-4 text-center text-red-500">
          {deleteError?.response?.data?.message || "Failed to delete user"}
        </div>
      )}
    </div>
  );
};

export default Users;
