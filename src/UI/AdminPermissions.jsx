import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import Navbar from "../Components/Navbar";
import { CiSearch } from "react-icons/ci";
import useGetAdmins from "../Services/useGetAdmin";
import { FaUserCircle } from "react-icons/fa";
import useDeleteUser from "../Services/useDeleteUserList";
import Loader from "../Components/Loader";

const AdminPermissions = () => {
  const { admins, isLoading, isError } = useGetAdmins();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const { deleteUser, isLoading: isDeleting } = useDeleteUser();

  const filteredUsers = admins?.filter((user) =>
    `${user.first_name} ${user.last_name} ${user.email}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const handleSelectAll = () => {
    setSelectAll(!selectAll);
    setSelectedUsers(!selectAll ? filteredUsers.map((user) => user.id) : []);
  };

  const handleSelectUser = (id) => {
    setSelectedUsers((prev) =>
      prev.includes(id) ? prev.filter((uid) => uid !== id) : [...prev, id]
    );
  };

  return (
    <div className="">
      {/* <Navbar /> */}

      <div className="mt-5">
        <h1 className="text-xl px-4 lg:text-2xl font-semibold">
          User Roles & Permissions
        </h1>
      </div>

      {/* Team Section */}
      <div className="flex flex-col px-3 lg:flex-row mt-10 ">
        <div className="mb-6 w-full lg:w-[30%]">
          <h2 className="text-xl font-semibold text-gray-800">Team members</h2>
          <p className="text-sm text-gray-500">
            Manage roles and permissions here
          </p>
        </div>

        <div className="w-full overflow-x-auto">
          {/* Header: Checkbox + Search */}
          <div className="w-full flex sm:flex-row flex-col-reverse items-start sm:items-center justify-between gap-3 mb-4 px-4">
            <div className=" w-full lg:w-[30%]">
              {/* <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={selectAll}
                  onChange={handleSelectAll}
                  className="form-checkbox"
                />
                Select All
              </label> */}
            </div>
            <div className="flex items-center border rounded-md p-2 bg-gray-100 w-full">
              <CiSearch className="text-2xl text-gray-500" />
              <input
                type="search"
                className="outline-none bg-gray-100 ml-2 text-gray-700 text-sm md:text-base w-full"
                placeholder="Search by Name"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* User Rows */}
          {/* User Rows */}
          <div className="mt-4 border border-r-0 border-l-0 border-b-0 border-t-[#DBDCDE]  h-[400px] overflow-y-auto relative">
            {isLoading ? (
              <div className="h-[350px] flex justify-center items-center">
                <Loader />
              </div>
            ) : filteredUsers.length === 0 ? (
              <p className="text-gray-500 text-sm py-10 text-center">
                No admin found.
              </p>
            ) : (
              filteredUsers.map((user) => (
                <div
                  key={user.id}
                  className="flex  sm:flex-row sm:items-center justify-between border-b py-4 mx-4"
                >
                  <div className="flex items-center gap-3">
                    {/* <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.id)}
                      onChange={() => handleSelectUser(user.id)}
                      className="form-checkbox"
                    /> */}
                    <div className="flex items-center gap-3">
                      {user.profile_picture ? (
                        <img
                          src={user.profile_picture}
                          alt={user.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <FaUserCircle className="w-10 h-10 text-gray-400" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {user.first_name} {user.last_name}
                        </p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 mt-2 sm:mt-0">
                    <span className="hidden sm:block text-sm text-gray-600">
                      {user.role || "Admin"}
                    </span>
                    <button
                      onClick={() =>
                        deleteUser({ user_type: "admin", user_id: user.id })
                      }
                      className="text-sm text-red-500 hover:underline"
                      disabled={isDeleting}
                    >
                      {isDeleting ? "Deleting..." : "Delete"}
                    </button>

                    <NavLink to={`/superadmin/manage-permissions/${user.id}`}>
                      <button className="text-sm text-indigo-600 hover:underline">
                        Edit
                      </button>
                    </NavLink>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPermissions;
