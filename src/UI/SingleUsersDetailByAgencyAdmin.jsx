import React, { useState } from "react";
import useSingleUsersDetailByAgencyAdmin from "../Services/AgencyMarketer/useSingleUsersDetailByAgencyAdmin";
import Loader from "../Components/Loader";
import PageCounter from "../Components/PageCounter";
import DynamicPagination from "../Components/DynamicPagination";
import { FaUserCircle } from "react-icons/fa";

const ITEMS_PER_PAGE = 10;

const SingleUsersDetailByAgencyAdmin = ({ agency }) => {
  const { users, isLoading, isError, error } =
    useSingleUsersDetailByAgencyAdmin(agency.id);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Filtered data
  const filteredUsers =
    users?.filter((user) => {
      const fullName = `${user.first_name} ${user.last_name}`.toLowerCase();
      return (
        fullName.includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.mobile_number?.includes(searchTerm)
      );
    }) || [];

  // Pagination calculations
  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const currentUsers = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);

  const handleSearchChange = (e) => {
    const value = e.target.value.trimStart();
    setSearchTerm(value);
    setCurrentPage(1);
  };

  return (
    <div className="pt-40 px-4 sm:px-8 md:px-3 lg:px-0">
      <div className="flex flex-col gap-4 md:flex-row justify-between items-start md:items-center p-4 bg-white">
        <h1 className="font-semibold text-2xl text-gray-800">DME AGENCY</h1>
        <div className="w-full md:w-auto flex flex-col gap-3 sm:flex-row">
          <div className="flex items-center border rounded-md p-2 bg-gray-100">
            <input
              type="search"
              className="outline-none bg-gray-100 ml-2 text-gray-700 text-sm md:text-base w-full"
              placeholder="Search by Name"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value.trimStart());
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </div>

      <div className="relative overflow-x-auto rounded-lg shadow-md sm:rounded-lg border-t border-gray-200 ">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">User Name</th>
              <th className="px-6 py-3">Email Address</th>
              <th className="px-6 py-3">Mobile Number</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="4" className="py-10 text-center">
                  <Loader style="scale-80" />
                </td>
              </tr>
            ) : currentUsers.length > 0 ? (
              currentUsers.map((user) => (
                <tr key={user.id} className="border-t hover:bg-gray-50">
                  <td className="px-6 py-3">{user.id}</td>
                  <td className="px-6 py-3 flex items-center gap-2 font-medium text-gray-900">
                    {/* <img
                      src={user.photo}
                      alt="profile"
                      className="w-10 h-10 rounded-full object-cover"
                    /> */}
                    {user.photo ? (
                      <img
                        src={user.photo}
                        alt="profile"
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <FaUserCircle className="w-10 h-10 text-gray-400" />
                    )}
                    {user.first_name} {user.last_name}
                  </td>
                  <td className="px-6 py-3">{user.email}</td>
                  <td className="px-6 py-3">{user.mobile_number}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="text-center py-6 text-gray-500 bg-white"
                >
                  No DME Agency found
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {currentUsers.length > 0 && (
          <nav className="flex flex-col md:flex-row items-center justify-between p-4 bg-white">
            <PageCounter
              currentPage={currentPage}
              totalItems={filteredUsers.length}
              itemsPerPage={ITEMS_PER_PAGE}
            />
            <DynamicPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </nav>
        )}
      </div>
    </div>
  );
};

export default SingleUsersDetailByAgencyAdmin;
