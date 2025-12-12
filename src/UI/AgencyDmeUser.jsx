import React, { useState } from "react";
import { CiSearch } from "react-icons/ci";
import { IoAddCircleOutline } from "react-icons/io5";
import { NavLink } from "react-router-dom";
import { RiDeleteBin6Line, RiEdit2Fill } from "react-icons/ri";
import { useGetAllDMEAGENCY } from "../Services/useGetDmeUserByAgency";
import useDFCStatus from "../Services/useDFCStatus";
import { useDELDMEUser } from "../Services/useDELDMEUser";
import DeleteConfirmationModal from "../Reusable/DeleteConfirmationModal";
import Navbar from "../Components/Navbar";
import Loader from "../Components/Loader";
import DynamicPagination from "../Components/DynamicPagination";

const ITEMS_PER_PAGE = 10;

const AgencyDmeUser = () => {
  const { users, isLoading, isError, error, refetch } = useGetAllDMEAGENCY();
  const { mutate } = useDFCStatus();
  const { mutate: deleteUser, isLoading: isDeleting } = useDELDMEUser();
  const [usertToDelete, setUsertToDelete] = useState(null);

  const dmeUsers = users?.dmeinfo || [];

  const [selectedLeads, setSelectedLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [enabled, setEnabled] = useState({});

  const filteredUsers = dmeUsers.filter(
    (user) =>
      `${user.first_name} ${user.last_name}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.mobile_number?.includes(searchTerm)
  );

  const handleToggle = async (id) => {
    try {
      setEnabled((prev) => ({
        ...prev,
        [id]: !prev[id],
      }));
      await mutate(id);
      await refetch();
    } catch (err) {
      console.error("Error during mutation or refetch:", err);
    }
  };

  function formatPhoneNumber(number) {
    if (!number) return "Not Available";
    const cleaned = number.toString().replace(/\D/g, "");
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(
        6
      )}`;
    }
    if (cleaned.length === 11 && cleaned.startsWith("1")) {
      return `(${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(
        7
      )}`;
    }
    return number;
  }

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

  const handleDeleteClick = (id) => {
    setUsertToDelete(id);
  };

  const handleConfirmDelete = () => {
    if (usertToDelete) {
      deleteUser(usertToDelete, {
        onSuccess: () => {
          setUsertToDelete(null);
          if (paginatedUsers?.length === 1 && currentPage > 1) {
            setCurrentPage(currentPage - 1);
          }
          toast.success("DME Agency deleted successfully!");
        },
        onError: (err) => {
          toast.error("Failed to delete DME Agency");
        },
      });
    }
  };

  // if (isLoading) return <div className="text-center mt-10">Loading...</div>;
  if (isError)
    return (
      <div className="text-center text-red-500">Error: {error.message}</div>
    );

  return (
    <>
      <div className="px-4 sm:px-8 md:px-3 lg:px-8 ">
        <Navbar />
        <div className="pt-6  ">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="font-semibold text-2xl text-gray-800">DME Agency</h1>
          </div>

          {/* Search */}
          <div className="flex justify-between items-center gap-4 mb-6">
            {/* Search Input */}
            <div className="flex items-center border rounded-md p-2 bg-gray-100">
              <CiSearch className="text-2xl text-gray-500" />
              <input
                type="search"
                className="outline-none bg-gray-100 w-full ml-2 text-gray-700"
                placeholder="Search by Name"
                value={searchTerm}
                onChange={(e) => {
                  const value = e.target.value;
                  // Block input if it's starting with a space
                  if (searchTerm === "" && value.startsWith(" ")) return;
                  setSearchTerm(value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <div className="bg-[#4755E5] rounded-md sm:flex hidden  justify-center items-center">
              <NavLink to="/agency/add-dme-agency">
                <div className="bg-[#4755E5] rounded-md">
                  <button className="flex items-center gap-2 text-sm text-white px-2 py-3">
                    <IoAddCircleOutline className="w-6 h-6 " /> Create New DME
                    Agency
                  </button>
                </div>
              </NavLink>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className=" relative overflow-x-auto rounded-lg shadow-md sm:rounded-lg border-t border-gray-200 ">
          <table className="w-full text-sm text-left rtl:text-right text-gray-500 ">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50  ">
              <tr>
                <th scope="col" className="px-6 py-4">
                  Agency Name
                </th>
                <th scope="col" className="px-6 py-4">
                  Mobile Number
                </th>
                <th scope="col" className="px-6 py-4 hidden sm:table-cell">
                  Email Address
                </th>
                <th scope="col" className="px-6 py-4 hidden sm:table-cell">
                  Status
                </th>
                <th scope="col" className="px-6 py-4">
                  Action
                </th>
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
                paginatedUsers?.map((lead) => (
                  <tr
                    key={lead?.id}
                    className={`bg-white border-b  hover:bg-gray-50  ${
                      selectedLeads?.includes(lead?.id) ? "bg-blue-50" : ""
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex  items-center gap-1 font-medium text-gray-900">
                        <div className="hidden lg:block">
                          {lead?.photo ? (
                            <img
                              src={lead?.photo}
                              alt="Lead"
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-sm font-semibold text-white">
                              {lead.name
                                ? lead.name.charAt(0).toUpperCase()
                                : "DME"}
                            </div>
                          )}
                        </div>

                        <div>
                          {lead?.first_name} {lead?.last_name}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      {formatPhoneNumber(lead?.mobile_number)}
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      {lead?.email}
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <label className="inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={!!lead.is_active}
                          onChange={() => handleToggle(lead.id)}
                        />
                        <div
                          className={`w-11 h-7 relative rounded-full transition-colors duration-300 ${
                            lead.is_active ? "bg-green-500" : "bg-gray-300"
                          }`}
                        >
                          <div
                            className={`w-6 h-6 absolute top-[2px] bg-white rounded-full shadow transform transition-transform duration-300 ${
                              lead.is_active
                                ? "translate-x-[18px]"
                                : "translate-x-1"
                            }`}
                          />
                        </div>
                      </label>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex gap-4">
                        <NavLink
                          to={`/agency/updatedmeuser/${lead.id}`}
                          className="font-medium text-blue-600  hover:underline"
                        >
                          <RiEdit2Fill className="text-lg" />
                        </NavLink>
                        <button
                          onClick={() => handleDeleteClick(lead.id)}
                          className="font-medium text-red-600  hover:underline"
                          disabled={isDeleting}
                          aria-label="Delete"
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

          {paginatedUsers?.length === 0 && !isLoading && (
            <div className="text-center py-8 text-gray-500">
              No DME Agency found
            </div>
          )}
          {/* Pagination */}
          {paginatedUsers.length > 0 && (
            <div className="px-1 mb-2 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
              <span className="text-sm text-gray-500 ">
                Showing
                <span className="font-semibold  "> {startIndex + 1}</span>–
                <span className="font-semibold  ">
                  {Math.min(startIndex + ITEMS_PER_PAGE, filteredUsers.length)}
                </span>
                {" of "}
                <span className="font-semibold  ">{filteredUsers.length}</span>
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
      </div>

      <DeleteConfirmationModal
        isOpen={!!usertToDelete}
        onClose={() => setUsertToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete DME Agency"
        message="Are you sure you want to delete this DME Agency? This action cannot be undone."
        isLoading={isDeleting}
      />
    </>
  );
};

export default AgencyDmeUser;
