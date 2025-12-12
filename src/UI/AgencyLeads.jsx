import React, { useEffect, useState } from "react";
import { CiLocationOn, CiPhone, CiSearch } from "react-icons/ci";
import { NavLink } from "react-router-dom";
import sort from "../assets/Images/sort.png";
import AssignModal from "../UI/AssignModal";
import { IoEyeOutline } from "react-icons/io5";
import ViewLeadModal from "../Components/ViewLeadModal";
import { useGetAllLEADSAGENCY } from "../Services/useGETLEADSBYAGENCY";
import { useGetAllDMEAGENCY } from "../Services/useGetDmeUserByAgency";
import useAssignLeadsToDME from "../Services/useAssignLeadsToDME";
import { toast } from "react-hot-toast";
import { BASE_URL } from "../config/config";
import Navbar from "../Components/Navbar";
import Loader from "../Components/Loader";

const ITEMS_PER_PAGE = 10;

const AgencyLeads = () => {
  const [view, setView] = useState("all");
  const { leads, isLoading, isError, error, refetch } =
    useGetAllLEADSAGENCY(view);
  const { users } = useGetAllDMEAGENCY();
  const { mutate: assignLeads } = useAssignLeadsToDME();
  const mockDmes = users?.dmeinfo;
  const agencyleads = leads?.data || [];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredLeads = agencyleads?.filter((lead) => {
    const matchesName = lead?.product?.name
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesId = lead?.id?.toString()?.includes(searchTerm);

    return matchesName || matchesId;
  });
  // In your component
  // useEffect(() => {
  //   refetch(); // Now works because it's exposed from the hook
  // }, [view, refetch]); // Add refetch to dependencies

  const totalPages =
    view === "all"
      ? Math?.ceil(filteredLeads?.length / ITEMS_PER_PAGE)
      : view === "assigned"
      ? Math?.ceil(filteredLeads?.length / ITEMS_PER_PAGE)
      : Math?.ceil(filteredLeads?.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedCategories = filteredLeads?.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [activeLead, setActiveLead] = useState(null);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Handle assigning a single lead
  const handleAssignClick = (id) => {
    setIsModalOpen(true);
    setSelectedLeads([id]);
  };

  // Toggle multiple selection mode
  const handleMultipleSelect = () => {
    setIsSelectMode((prev) => !prev);
    setSelectedLeads([]);
  };

  // Handle individual lead selection
  const handleLeadSelect = (id) => {
    setSelectedLeads((prev) =>
      prev?.includes(id)
        ? prev?.filter((leadId) => leadId !== id)
        : [...prev, id]
    );
  };

  // Select all leads in current view
  const handleSelectAll = () => {
    const currentLeads =
      view === "all"
        ? filteredLeads
        : view === "assigned"
        ? filteredLeads
        : filteredLeads;
    const allSelected = currentLeads?.every((lead) =>
      selectedLeads?.includes(lead.id)
    );

    if (allSelected) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(currentLeads?.map((lead) => lead?.id));
    }
  };

  // Open modal for selected leads
  const handleAssignSelectedLeads = () => {
    if (selectedLeads?.length > 0) {
      setIsModalOpen(true);
    }
  };

  if (isError) {
    return (
      <div className="text-center py-8 text-red-500">Error loading leads.</div>
    );
  }
  const handleSubmitAssignment = (selectedDMEIds) => {
    const detail = JSON.parse(localStorage.getItem("detail"));
    if (!detail?.id) {
      return;
    }

    const payload = {
      dfc_user_id: detail.id,
      admin_id: null,
      assignments: selectedDMEIds.map((dmeId) => ({
        dme_user_id: dmeId?.id,
        prescription_ids: selectedLeads,
      })),
    };

    assignLeads(payload, {
      onSuccess: () => {
        toast.success("Prescriptions assigned successfully.");
        refetch();
      },
      onError: (err) => {
        toast.error("Failed to assign prescriptions.");
      },
    });
  };

  const generatePaginationButtons = (totalPages, currentPage) => {
    const maxVisiblePages = 3; // Maximum number of visible page buttons (excluding "...")
    const halfMaxVisible = Math.floor(maxVisiblePages / 2);

    const pages = [];

    // Always show the first page
    if (currentPage >= 1) {
      pages.push(
        <button
          key={1}
          onClick={() => handlePageChange(1)}
          className={`px-3 py-1 rounded-lg ${
            currentPage === 1
              ? "bg-blue-500 text-white"
              : "hover:bg-gray-100 border"
          }`}
        >
          1
        </button>
      );

      // Add ellipsis if there are skipped pages between 1 and the current page
      if (currentPage > 3) {
        pages.push(
          <span key="ellipsis-start" className="px-3 py-1">
            ...
          </span>
        );
      }
    }

    // Show pages around the current page
    const start = Math.max(2, currentPage - halfMaxVisible);
    const end = Math.min(totalPages - 1, currentPage + halfMaxVisible);

    for (let i = start; i <= end; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-3 py-1 rounded-lg ${
            currentPage === i
              ? "bg-blue-500 text-white"
              : "hover:bg-gray-100 border"
          }`}
        >
          {i}
        </button>
      );
    }

    // Add ellipsis if there are skipped pages between the current page and the last page
    if (currentPage < totalPages - 2) {
      pages.push(
        <span key="ellipsis-end" className="px-3 py-1">
          ...
        </span>
      );
    }

    // Always show the last page
    if (currentPage < totalPages) {
      pages.push(
        <button
          key={totalPages}
          onClick={() => handlePageChange(totalPages)}
          className={`px-3 py-1 rounded-lg ${
            currentPage === totalPages
              ? "bg-blue-500 text-white"
              : "hover:bg-gray-100 border"
          }`}
        >
          {totalPages}
        </button>
      );
    }

    return pages;
  };

  return (
    <div className="px-4 sm:px-8 md:px-3 lg:px-8">
      <Navbar />
      <div className="pt-6  ">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="font-semibold text-2xl text-gray-800">Leads</h1>
        </div>

        {/* Search and Actions */}
        <div className="flex  md:flex-row justify-between items-center gap-4 mb-6">
          {/* Search Input */}
          <div className="flex items-center border rounded-md p-2 bg-gray-100   ">
            <CiSearch className="text-2xl text-gray-500" />
            <input
              type="search"
              className="outline-none bg-gray-100  ml-2 text-gray-700 text-sm  md:text-base"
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

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleMultipleSelect}
              className={`text-sm font-light md:text-base md:font-bold px-6 py-2 rounded-md ${
                isSelectMode
                  ? "bg-red-500 text-white"
                  : "bg-gray-100 text-blue-500"
              }`}
            >
              {isSelectMode ? "Cancel Select" : "Multiple Select"}
            </button>
            {isSelectMode && selectedLeads?.length > 0 && view !== "sold" && (
              <button
                onClick={handleAssignSelectedLeads}
                className="text-sm font-light md:text-base md:font-bold bg-blue-500 text-white px-6 py-2 rounded-md"
              >
                Assign Selected
              </button>
            )}
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex justify-between items-center">
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setView("all")}
              className={`text-sm font-light md:text-base md:font-semibold flex justify-center items-center gap-2 px-6 py-2 rounded-full ${
                view === "all"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-blue-500"
              }`}
            >
              All Leads
            </button>
            <button
              onClick={() => setView("assigned")}
              className={`text-sm font-light md:text-base md:font-semibold flex justify-center items-center gap-2 px-6 py-2 rounded-full ${
                view === "assigned"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-blue-500"
              }`}
            >
              Assigned Leads
            </button>
            <button
              onClick={() => setView("sold")}
              className={`text-sm font-light md:text-base md:font-semibold flex justify-center items-center gap-2 px-6 py-2 rounded-full ${
                view === "sold"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-blue-500"
              }`}
            >
              Purchased Leads
            </button>
          </div>
          <div className="relative group mr-16 hidden lg:block">
            {/* <p className="px-0 py-0 font-light text-[14px] text-[#111217] cursor-pointer flex gap-2 justify-center items-center">
              <img className="w-[20px] h-[20px] text-white" src={sort} />
              sort by
            </p> */}

            {/* Dropdown appears on hover */}
            <div className="absolute top-3 right-1 hidden group-hover:flex flex-col mt-2 bg-[#F0F0F0] shadow-lg rounded-md w-48 z-10 border border-[#C3C3C3] ">
              <button className="px-4 py-2 text-left text-[#3D3D3D] hover:bg-gray-100">
                All Leads
              </button>
              <button className="px-4 py-2 text-left text-[#3D3D3D] hover:bg-gray-100">
                Purchased Leads
              </button>
              <button className="px-4 py-2 text-left text-[#3D3D3D] hover:bg-gray-100">
                Bulk Upload Leads
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className=" relative overflow-x-auto rounded-lg shadow-md sm:rounded-lg  border-t border-gray-200">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500 ">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50  ">
            <tr>
              {isSelectMode && (
                <th scope="col" className="p-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={
                        (view === "all" &&
                          filteredLeads?.length > 0 &&
                          filteredLeads?.every((lead) =>
                            selectedLeads?.includes(lead.id)
                          )) ||
                        (view === "assigned" &&
                          filteredLeads?.length > 0 &&
                          filteredLeads?.every((lead) =>
                            selectedLeads?.includes(lead?.id)
                          )) ||
                        (view === "sold" &&
                          filteredLeads?.length > 0 &&
                          filteredLeads?.every((lead) =>
                            selectedLeads?.includes(lead?.id)
                          ))
                      }
                      onChange={handleSelectAll}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500    focus:ring-2  "
                    />
                  </div>
                </th>
              )}
              <th scope="col" className="px-6 py-3">
                ID
              </th>
              <th scope="col" className="px-6 py-3">
                Lead Name
              </th>
              <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                Subcategory Name
              </th>
              <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                Price
              </th>
              <th scope="col" className="px-6 py-3">
                Lead fee
              </th>
              <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                Attachment
              </th>
              <th scope="col" className="px-6 py-3">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading && !paginatedCategories.length ? (
              <tr>
                <td colSpan="7" className="py-10">
                  <Loader style="scale-80" />
                </td>
              </tr>
            ) : view === "all" ? (
              paginatedCategories?.map(
                (lead) =>
                  lead?.product?.name && (
                    <tr
                      key={lead?.id}
                      className={`bg-white border-b   hover:bg-gray-50  ${
                        selectedLeads?.includes(lead?.id) ? "bg-blue-50" : ""
                      }`}
                    >
                      {isSelectMode && (
                        <td className="w-4 p-4">
                          <div className="flex items-center">
                            <input
                              type="checkbox"
                              checked={selectedLeads?.includes(lead?.id)}
                              onChange={() => handleLeadSelect(lead?.id)}
                              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500    focus:ring-2  "
                            />
                          </div>
                        </td>
                      )}
                      <td className="px-6 py-4">{lead?.id}</td>
                      <td className="px-6 py-4">
                        <NavLink
                          to={`/agency/leads/leaditem/${lead.id}`}
                          state={{ lead: lead }}
                          className="font-medium underline text-blue-600"
                        >
                          <div className="flex items-center space-x-2">
                            <img
                              src={`${BASE_URL}${lead?.product?.product_image}`}
                              className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                            />
                            <span className="block max-w-[220px] truncate whitespace-nowrap overflow-hidden">{lead?.product?.name}</span>
                          </div>
                        </NavLink>
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell">
                        {lead?.product?.subcategory?.name}
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell">
                        $ {lead?.price || 0}
                      </td>
                      <td className="px-6 py-4">
                        $ {((lead?.price || 0) * 0.05).toFixed(2)}
                      </td>
                      {/* 5% of price:  */}
                      <td className="px-6 py-4 hidden sm:table-cell">
                        {lead?.prescription_file ? (
                          <a
                            href={`${BASE_URL}${lead?.prescription_file}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:underline"
                          >
                            View Prescription
                          </a>
                        ) : (
                          <span className="text-gray-500">Not Available</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => {
                              setActiveLead(lead);
                              setIsViewModalOpen(true);
                            }}
                            className="text-gray-600 hover:text-gray-800"
                            title="View details"
                          >
                            <IoEyeOutline className="w-5 h-5" />
                          </button>

                          <button
                            onClick={() => handleAssignClick(lead.id)}
                            className="font-medium text-blue-600  hover:underline"
                          >
                            Assign
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
              )
            ) : view === "assigned" ? (
              paginatedCategories?.map((lead) => (
                <tr
                  key={lead?.id}
                  className={`bg-white border-b   hover:bg-gray-50  ${
                    selectedLeads?.includes(lead?.id) ? "bg-blue-50" : ""
                  }`}
                >
                  {isSelectMode && (
                    <td className="w-4 p-4">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedLeads?.includes(lead?.id)}
                          onChange={() => handleLeadSelect(lead?.id)}
                          className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500    focus:ring-2  "
                        />
                      </div>
                    </td>
                  )}
                  <td className="px-6 py-4">{lead?.id}</td>
                  <td className="px-6 py-4">
                    <NavLink
                      to={`/agency/leads/leaditem/${lead.id}`}
                      state={{ lead: lead }}
                      className="font-medium underline text-blue-600"
                    >
                      <div className="flex items-center space-x-2">
                        <img
                          src={`${BASE_URL}${lead?.product?.product_image}`}
                          className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                        />
                        <span className="block max-w-[220px] truncate whitespace-nowrap overflow-hidden">{lead?.product?.name}</span>
                      </div>
                    </NavLink>
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    {lead?.product?.subcategory?.name}
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    $ {lead?.product?.price || 0}
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    $ {lead?.price || 0}
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    {lead?.prescription_file ? (
                      <a
                        href={`${BASE_URL}${lead?.prescription_file}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:underline"
                      >
                        View Prescription
                      </a>
                    ) : (
                      <span className="text-gray-500">No Available</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => {
                        setActiveLead(lead);
                        setIsViewModalOpen(true);
                      }}
                      className="font-medium text-[#000000] hover:underline flex items-center gap-2"
                    >
                      <IoEyeOutline className="w-5 h-5" />
                      View details
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              paginatedCategories?.map((lead) => (
                <tr
                  key={lead?.id}
                  className={`bg-white border-b   hover:bg-gray-50  ${
                    selectedLeads?.includes(lead?.id) ? "bg-blue-50" : ""
                  }`}
                >
                  {isSelectMode && (
                    <td className="w-4 p-4">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedLeads?.includes(lead?.id)}
                          onChange={() => handleLeadSelect(lead?.id)}
                          className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500    focus:ring-2  "
                        />
                      </div>
                    </td>
                  )}
                  <td className="px-6 py-4">{lead?.id}</td>
                  <td className="px-6 py-4">
                    <NavLink
                      to={`/agency/leads/leaditem/${lead.id}`}
                      state={{ lead: lead }}
                      className="font-medium underline text-blue-600"
                    >
                      <div className="flex items-center space-x-2">
                        <img
                          src={`${BASE_URL}${lead?.product?.product_image}`}
                          className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                        />
                        <span className="block max-w-[220px] truncate whitespace-nowrap overflow-hidden">{lead?.product?.name}</span>
                      </div>
                    </NavLink>
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    {lead?.product?.subcategory?.name}
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    $ {lead?.product?.price || 0}
                  </td>
                  <td className="px-6 py-4">$ {lead?.lead_fee || 0}</td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    {lead?.prescription_file ? (
                      <a
                        href={`${BASE_URL}${lead?.prescription_file}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:underline"
                      >
                        View Prescription
                      </a>
                    ) : (
                      <span className="text-gray-500">No Available</span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <button
                      onClick={() => {
                        setActiveLead(lead);
                        setIsViewModalOpen(true);
                      }}
                      className="font-medium text-[#000000] hover:underline flex items-center gap-2"
                    >
                      <IoEyeOutline className="w-5 h-5" />
                      View details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Empty state */}
        {((view === "all" && paginatedCategories?.length === 0 && !isLoading) ||
          (view === "assigned" &&
            paginatedCategories?.length === 0 &&
            !isLoading) ||
          (view === "sold" &&
            paginatedCategories?.length === 0 &&
            !isLoading)) && (
          <div className="text-center py-8 text-gray-500">No Lead found</div>
        )}

        {/* Pagination */}
        {paginatedCategories?.length > 0 && (
          <div className="px-1 mb-2 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
            <span className="text-sm text-gray-500 ">
              {view === "all" ? (
                <>
                  Showing
                  <span className="font-semibold">{" "}{startIndex + 1}</span>–
                  <span className="font-semibold">
                    {Math.min(
                      startIndex + ITEMS_PER_PAGE,
                      filteredLeads.length
                    )}
                  </span>
                  {" of "}
                  <span className="font-semibold">{filteredLeads.length}</span>
                </>
              ) : view === "assigned" ? (
                <>
                  Showing
                  <span className="font-semibold">{startIndex + 1}</span>–
                  <span className="font-semibold">
                    {Math.min(
                      startIndex + ITEMS_PER_PAGE,
                      filteredLeads.length
                    )}
                  </span>
                  {" of "}
                  <span className="font-semibold">{filteredLeads.length}</span>
                </>
              ) : (
                <>
                  Showing
                  <span className="font-semibold">{startIndex + 1}</span>–
                  <span className="font-semibold">
                    {Math.min(
                      startIndex + ITEMS_PER_PAGE,
                      filteredLeads.length
                    )}
                  </span>
                  {" of "}
                  <span className="font-semibold">{filteredLeads.length}</span>
                </>
              )}
            </span>
            <div className="flex gap-1">
              {/* Previous button */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded-lg border hover:bg-gray-100 disabled:opacity-50"
              >
                Previous
              </button>

              {/* Pagination buttons */}
              {generatePaginationButtons(totalPages, currentPage)}

              {/* Next button */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
                className="px-3 py-1 rounded-lg border hover:bg-gray-100 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Assign Modal */}
      {isViewModalOpen && (
        <ViewLeadModal
          isOpen={isViewModalOpen}
          onClose={() => setIsViewModalOpen(false)}
          lead={activeLead}
        />
      )}
      {isModalOpen && (
        <AssignModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setIsSelectMode(false);
            setSelectedLeads([]);
          }}
          selectedLeads={selectedLeads}
          dme={mockDmes}
          onSubmit={handleSubmitAssignment}
        />
      )}
    </div>
  );
};

export default AgencyLeads;
