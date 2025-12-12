import React, { useEffect, useMemo, useState } from "react";
import { CiLocationOn, CiPhone, CiSearch } from "react-icons/ci";
import { IoAddCircleOutline } from "react-icons/io5";
import { NavLink } from "react-router-dom";
import avatar from "../assets/Images/demi_image.jpg";
import arrowDown from "../assets/Images/downArrowProfile.png";
import notifiIcon from "../assets/Images/Notification_icon.png";
import phoneIcon from "../assets/Images/phone_icon.png";
import emailIcon from "../assets/Images/email_icon.png";
import wheelicon from "../assets/Images/wheel.png";
import sort from "../assets/Images/sort.png";
import { FaArrowRight } from "react-icons/fa";
import { IoEyeOutline } from "react-icons/io5";
import Navbar from "../Components/Navbar";
import { useGetAllLEADSAGENCY } from "../Services/useGETLEADSBYAGENCY";
import { BASE_URL } from "../config/config";
import useGetSingleDFCUser from "../Services/useGetSingleDFCUser";
import Loader from "../Components/Loader";
import { useMarketplace } from "../Services/useMarketplace";
import ViewLeadModal from "../Components/ViewLeadModal";

const ITEMS_PER_PAGE = 10;

const DmeLeads = () => {
    const [detail, setDetail] = useState(() =>
      JSON.parse(localStorage.getItem("detail"))
    );
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [view, setView] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const {
    market_data,
    isLoading: loading,
    refetch: refetchMarketplace,
  } = useMarketplace("all");
  const {
    leads,
    isLoading,
    isError,
    error,
    refetch: refetchAssigned,
  } = useGetAllLEADSAGENCY(view);

  const handleViewChange = (viewType) => {
    setView(viewType);
    if (viewType === "all") {
      refetchMarketplace();
    }
    // if (viewType === "assigned") {
    //   refetchAssigned();
    // }
    // if (viewType === "sold") {
    //   refetchAssigned();
    // }
    setCurrentPage(1);
  };
  const mockLeads = leads?.data || [];
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [activeLead, setActiveLead] = useState(null);
  const mockLeads2 = mockLeads?.filter((lead) => {
    const matchesName = lead?.product?.name
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesId = lead?.id?.toString()?.includes(searchTerm);
    return matchesName || matchesId;
  });

  const marketplace_Leads = market_data?.data || [];
  const marketplace_Leads2 = marketplace_Leads?.filter((lead) => {
    const matchesName = lead?.product?.name
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesId = lead?.id?.toString()?.includes(searchTerm);
    return matchesName || matchesId;
  });

  const mockLeadspurchases = leads?.data || [];
  const purchases_Leads = mockLeadspurchases?.filter((lead) => {
    const matchesName = lead?.product?.name
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesId = lead?.id?.toString()?.includes(searchTerm);
    return matchesName || matchesId;
  });

  const totalPages =
    view === "assigned"
      ? Math?.ceil(mockLeads2?.length / ITEMS_PER_PAGE)
      : view === "sold"
      ? Math?.ceil(purchases_Leads?.length / ITEMS_PER_PAGE)
      : Math?.ceil(marketplace_Leads2?.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  //  const filteredLeads = marketLeads?.filter((user) =>
  //     `${user.product?.name} `.toLowerCase().includes(searchTerm.toLowerCase())
  //   );
  const paginatedleads = mockLeads2?.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );
  const paginatedleadpurchased = purchases_Leads?.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );
  const paginatedleadsmarket = marketplace_Leads2?.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const generatePaginationButtons = (totalPages, currentPage) => {
    const maxVisiblePages = 5; // Max number of visible buttons excluding first/last and ...
    const pages = [];

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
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
    } else {
      // Always show first page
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

      let start, end;

      if (currentPage <= 3) {
        // near beginning: show 2,3,4
        for (let i = 2; i <= Math.min(4, totalPages - 1); i++) {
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
        pages.push(
          <span key="ellipsis" className="px-3 py-1">
            ...
          </span>
        );
      } else if (currentPage >= totalPages - 2) {
        // near end: show last few pages
        pages.push(
          <span key="ellipsis" className="px-3 py-1">
            ...
          </span>
        );
        for (let i = totalPages - 2; i < totalPages; i++) {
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
      } else {
        // somewhere in the middle
        pages.push(
          <span key="ellipsis-start" className="px-3 py-1">
            ...
          </span>
        );
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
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
        pages.push(
          <span key="ellipsis-end" className="px-3 py-1">
            ...
          </span>
        );
      }

      // Always show last page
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
      <div className="flex flex-col sm:flex-col md:flex-col lg:flex-row justify-between">
        <Navbar />

        <div className="justify-end flex-col flex mr-0 sm:mr-0 lg:mr-[30px] mt-2 sm:mt-2 lg:mt-0">
          <div className="bg-[#4755E5] rounded-md flex justify-center items-center">
            {/* <NavLink to="/dme/newdme">
              <div className="bg-[#4755E5] rounded-md">
                <button className="flex items-center gap-2 text-base text-white px-3 py-1">
                  <IoAddCircleOutline className="text-xl" /> Add New DME User
                </button>
              </div>
            </NavLink> */}
          </div>
        </div>
      </div>

      <div className="pt-6  ">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="font-semibold text-2xl text-gray-800">Leads</h1>
        </div>

        {/* Search */}
        <div className="flex  md:flex-row justify-between items-center gap-4 mb-6">
          {/* Search Input */}
          <div className="flex items-center border rounded-md p-2 bg-gray-100   ">
            <CiSearch className="text-2xl text-gray-500" />
            <input
              type="search"
              className="outline-none bg-gray-100  ml-2 text-gray-700 text-sm  md:text-base"
              placeholder="Search"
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
        </div>

        {/* View Toggle */}
        <div className="flex justify-between items-center">
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => handleViewChange("all")}
              className={`text-sm font-light md:text-base md:font-semibold flex justify-center items-center gap-2 px-6 py-2 rounded-full ${
                view === "all"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-blue-500"
              }`}
            >
              New Leads
            </button>
            <button
              onClick={() => handleViewChange("assigned")}
              className={`text-sm font-light md:text-base md:font-semibold flex justify-center items-center gap-2 px-6 py-2 rounded-full ${
                view === "assigned"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-blue-500"
              }`}
            >
              My Leads
            </button>
            <button
              onClick={() => handleViewChange("sold")}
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
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className=" relative overflow-x-auto rounded-lg shadow-md sm:rounded-lg border-t border-gray-200 mb-10">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500 ">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50  ">
            {view === "assigned" ? (
              <tr>
                <th scope="col" className="px-6 py-3">
                  ID
                </th>
                <th th scope="col" className="px-3 py-3">
                  Lead Name
                </th>
                <th scope="col" className="px-6 py-3">
                  Agency Name
                </th>
                <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                  Category name
                </th>
                <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                  Price
                </th>

                <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                  Attachment
                </th>
                <th scope="col" className="px-6 py-3">
                  Action
                </th>
              </tr>
            ) : view === "sold" ? (
              <tr>
                <th scope="col" className="px-6 py-4">
                  ID
                </th>
                <th scope="col" className="px-6 py-4">
                  Lead Name
                </th>

                <th scope="col" className="px-6 py-4">
                  Category name
                </th>
                <th scope="col" className="px-6 py-4 hidden sm:table-cell">
                  Price
                </th>
                <th scope="col" className="px-6 py-4 hidden sm:table-cell">
                  Lead fee
                </th>

                <th scope="col" className="px-6 py-4 hidden sm:table-cell">
                  Attachment
                </th>
                <th scope="col" className="px-6 py-4">
                  Action
                </th>
              </tr>
            ) : (
              <tr>
                <th scope="col" className="px-6 py-3">
                  ID
                </th>
                <th th scope="col" className="px-3 py-4">
                  Lead Name
                </th>

                <th scope="col" className="px-6 py-4 hidden sm:table-cell">
                  Category name
                </th>
                <th scope="col" className="px-6 py-4 hidden sm:table-cell">
                  Price
                </th>

                <th scope="col" className="px-6 py-4 hidden sm:table-cell">
                  Attachment
                </th>
                <th scope="col" className="px-6 py-4">
                  Action
                </th>
              </tr>
            )}
          </thead>
          <tbody>
            {(isLoading || loading) && !paginatedleads.length ? (
              <tr>
                <td colSpan="7" className="py-10">
                  <Loader style="scale-80" />
                </td>
              </tr>
            ) : view === "assigned" ? (
              paginatedleads?.map((lead) => (
                <tr
                  key={lead?.id}
                  className={`bg-white border-b   hover:bg-gray-50  ${
                    selectedLeads?.includes(lead?.id) ? "bg-blue-50" : ""
                  }`}
                >
                  <td className="px-6 py-4">{lead?.id}</td>
                  <td className="px-3 py-4">
                    <NavLink
                      to={`/dme/leads/leaditem/${lead.id}`}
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

                  <td className="px-6 py-4">
                    {lead?.assigned_by === "dfc"
                      ? lead?.dfc_name
                      : lead?.admin_name}
                  </td>
                  <td className="px-6 py-4  hidden sm:table-cell">
                    {lead?.product?.subcategory?.category?.name}
                  </td>
                  <td className="px-6 py-4  hidden sm:table-cell">
                    $ {lead?.price ? lead?.price : 0}
                  </td>
                  <td className="px-6 py-4  hidden sm:table-cell">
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

                  <td className="px-6 py-4  ">
                    <div className="flex  items-center gap-3">
                      <NavLink
                        to={`/dme/leads/leaditem/${lead.id}`}
                        className="hidden lg:block font-light text-[#333333]   lg:border  lg:border-[#EDEDEE] bg-white p-0 lg:p-1 rounded-lg "
                      >
                        view details
                      </NavLink>
                                           <NavLink
                        state={{ leadId: lead.id }} // ✅ Pass lead ID here
                        to={
                          detail?.is_admin
                            ? "/admin/paymentmethods"
                            : detail?.is_dfc
                            ? "/agency/paymentmethods"
                            : "/dme/paymentmethods"
                        }
                        className="lg:text-[12px] gap-1 font-medium text-white bg-[#4755E5] p-2 rounded-lg xl:rounded-md flex justify-center items-center"
                      >
                        <FaArrowRight className="hidden xl:block w-3 h-3" />
                        Buy Now
                      </NavLink>
                    </div>
                  </td>
                </tr>
              ))
            ) : view === "sold" ? (
              paginatedleadpurchased?.map((lead) => (
                <tr
                  key={lead?.id}
                  className={`bg-white border-b   hover:bg-gray-50  ${
                    selectedLeads?.includes(lead?.id) ? "bg-blue-50" : ""
                  }`}
                >
                  <td className="px-6 py-4">{lead?.id}</td>
                  <td className="px-3 py-4">
                    <NavLink
                      to={`/dme/leads/leaditem/${lead.id}`}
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
                  <td className="px-6 py-4  hidden sm:table-cell">
                    {lead?.product?.subcategory?.category?.name}
                  </td>{" "}
                  <td className="px-6 py-4 hidden sm:table-cell">
                    ${lead?.price}
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    ${lead?.lead_fee || 0.5}
                  </td>
                  <td className="px-6 py-4  hidden sm:table-cell">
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
                    <button
                      onClick={() => {
                        setActiveLead(lead);
                        setIsViewModalOpen(true);
                      }}
                      className="font-medium text-[#000000] hover:underline flex justify-center items-center gap-2"
                    >
                      <IoEyeOutline className="w-5 h-5" />
                      View
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              paginatedleadsmarket?.map((lead) => (
                <tr
                  key={lead?.id}
                  className={`bg-white border-b   hover:bg-gray-50  ${
                    selectedLeads?.includes(lead?.id) ? "bg-blue-50" : ""
                  }`}
                >
                  <td className="px-6 py-4">{lead?.id}</td>
                  <td className="px-3 py-4">
                    <NavLink
                      to={`/dme/leads/leaditem/${lead.id}`}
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

                  <td className="px-6 py-4  hidden sm:table-cell">
                    {lead?.product?.subcategory?.category?.name}
                  </td>
                  <td className="px-6 py-4  hidden sm:table-cell">
                    $ {lead?.price ? lead?.price : 0}
                  </td>
                  <td className="px-6 py-4  hidden sm:table-cell">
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

                  <td className="px-6 py-4  ">
                    <div className="flex  items-center gap-3">
                      <button
                        onClick={() => {
                          setActiveLead(lead);
                          setIsViewModalOpen(true);
                        }}
                        className="font-light text-[#333333] lg:border lg:border-[#EDEDEE] bg-white p-0 lg:p-1 rounded-lg hidden lg:block"
                      >
                        View details
                      </button>
                      {/* <button className="lg:text-[12px] gap-1 font-medium text-white bg-[#4755E5] p-2 rounded-lg xl:rounded-md flex justify-center items-center">
                        <FaArrowRight className="hidden xl:block w-3 h-3" />
                        Buy Now
                      </button> */}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Empty state */}
        {((view === "assigned" && mockLeads2?.length === 0 && !isLoading) ||
          (view === "sold" && purchases_Leads?.length === 0 && !isLoading) ||
          (view === "all" &&
            marketplace_Leads2?.length === 0 &&
            !isLoading)) && (
          <div className="text-center py-8 text-gray-500">No lead found</div>
        )}
        {/* Pagination */}
        {((marketplace_Leads2?.length > 0 && view === "all") ||
          (purchases_Leads?.length > 0 && view === "sold") ||
          (mockLeads2?.length > 0 && view === "assigned")) && (
          <div className="px-1 mb-2 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
            <span className="text-sm text-gray-500">
              {view === "assigned" ? (
                <>
                  Showing {startIndex + 1}–
                  {Math.min(startIndex + ITEMS_PER_PAGE, mockLeads2.length)} of{" "}
                  {mockLeads2.length}
                </>
              ) : view === "sold" ? (
                <>
                  Showing {startIndex + 1}–
                  {Math.min(
                    startIndex + ITEMS_PER_PAGE,
                    purchases_Leads.length
                  )}{" "}
                  of {purchases_Leads.length}
                </>
              ) : (
                <>
                  Showing {startIndex + 1}–
                  {Math.min(
                    startIndex + ITEMS_PER_PAGE,
                    marketplace_Leads2.length
                  )}{" "}
                  of {marketplace_Leads2.length}
                </>
              )}
            </span>
            <div className="flex gap-1">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded-lg border hover:bg-gray-100 disabled:opacity-50"
              >
                Previous
              </button>

              {generatePaginationButtons(totalPages, currentPage)}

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
        {isViewModalOpen && (
          <ViewLeadModal
            isOpen={isViewModalOpen}
            onClose={() => setIsViewModalOpen(false)}
            lead={activeLead}
          />
        )}
      </div>
    </div>
  );
};

export default DmeLeads;
