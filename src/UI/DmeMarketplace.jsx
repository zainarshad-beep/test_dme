import React, { useEffect, useState } from "react";
import { CiLocationOn, CiPhone, CiSearch } from "react-icons/ci";
import { NavLink } from "react-router-dom";
import sort from "../assets/Images/sort.png";
import AssignModal from "../UI/AssignModal";
import { IoEyeOutline } from "react-icons/io5";
import { useGetAllLEADSAGENCY } from "../Services/useGETLEADSBYAGENCY";
import { useGetAllDMEAGENCY } from "../Services/useGetDmeUserByAgency";
import useAssignLeadsToDME from "../Services/useAssignLeadsToDME";
import { toast } from "react-hot-toast";
import { BASE_URL } from "../config/config";
import Navbar from "../Components/Navbar";
import Loader from "../Components/Loader";
import { useMarketplace } from "../Services/useMarketplace";
import { FaArrowRight } from "react-icons/fa";
import DynamicPagination from "../Components/DynamicPagination";

const ITEMS_PER_PAGE = 10;

const AgencyLeads = () => {
  const [view, setView] = useState("all");
  const { market_data, isLoading, isError, error, refetch } =
    useMarketplace(view);
  const [detail, setDetail] = useState(() => {
    const storedDetail = JSON.parse(localStorage.getItem("detail"));
    return storedDetail;
  });
  const marketLeads = market_data?.data || [];
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredLeads = marketLeads?.filter((user) =>
    `${user.product?.name} `.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // In your component
  // useEffect(() => {
  //   refetch(); // Now works because it's exposed from the hook
  // }, [view, refetch]); // Add refetch to dependencies

  const totalPages = Math?.ceil(filteredLeads?.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedCategories = filteredLeads?.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  if (isError) {
    return (
      <div className="text-center py-8 text-red-500">Error loading leads.</div>
    );
  }
  return (
    <div className="px-4 sm:px-8 md:px-3 lg:px-8">
      <Navbar />
      <div className="pt-6  ">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="font-semibold text-2xl text-gray-800">
              Marketplace
            </h1>
            <p className="font-light text-sm text-[#111217]">Buy New Leads</p>
          </div>
        </div>

        {/* Search and Actions */}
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
      </div>

      {/* Table */}
      <div className=" relative overflow-x-auto rounded-lg shadow-md sm:rounded-lg border-t border-gray-200">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500 ">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50  ">
            <tr>
              <th scope="col" className="px-6 py-3">
                Lead Name
              </th>
              <th scope="col" className="px-6 py-3">
                Agency Name
              </th>
              <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                Category Name
              </th>
              <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                Price
              </th>
              <th scope="col" className="px-6 py-3">
                Commission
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
            ) : (
              paginatedCategories?.map((lead) => (
                <tr
                  key={lead?.id}
                  className={`bg-white border-b   hover:bg-gray-50  `}
                >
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
                        <span>{lead?.product?.name}</span>
                      </div>
                    </NavLink>
                  </td>

                  <td className="px-6 py-4">
                    {lead?.dfc ? lead?.dfc_name : lead?.admin_name}
                  </td>
                  <td className="px-6 py-4  hidden sm:table-cell">
                    {lead?.product?.subcategory?.category?.name}
                  </td>
                  <td className="px-6 py-4  hidden sm:table-cell">
                    $ {lead?.price ? lead?.price : 0}
                  </td>
                  <td className="px-6 py-4  hidden sm:table-cell">
                    $ {lead?.commission ? lead?.commission : 0.5}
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
        {paginatedCategories.length > 0 && (
          <div className="px-1 mb-2 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
            <span className="text-sm text-gray-500 ">
              {view === "all" ? (
                <>
                  Showing
                  <span className="font-semibold  "> {startIndex + 1}</span>–
                  <span className="font-semibold  ">
                    {Math.min(
                      startIndex + ITEMS_PER_PAGE,
                      filteredLeads.length
                    )}
                  </span>
                  {" of "}
                  <span className="font-semibold  ">
                    {" "}
                    {filteredLeads.length}
                  </span>
                </>
              ) : view === "assigned" ? (
                <>
                  Showing
                  <span className="font-semibold  "> {startIndex + 1}</span>–
                  <span className="font-semibold  ">
                    {Math.min(
                      startIndex + ITEMS_PER_PAGE,
                      filteredLeads.length
                    )}
                  </span>
                  {" of "}
                  <span className="font-semibold  ">
                    {" "}
                    {filteredLeads.length}
                  </span>
                </>
              ) : (
                <>
                  Showing
                  <span className="font-semibold  "> {startIndex + 1}</span>–
                  <span className="font-semibold  ">
                    {Math.min(
                      startIndex + ITEMS_PER_PAGE,
                      filteredLeads.length
                    )}
                  </span>
                  {" of "}
                  <span className="font-semibold  ">
                    {" "}
                    {filteredLeads.length}
                  </span>
                </>
              )}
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
  );
};

export default AgencyLeads;
