import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { BASE_URL } from "../config/config";
import Loader from "../Components/Loader";
import { useSingleLeadDetailByAgencyAdmin } from "../Services/AgencyMarketer/useSingleLeadDetailByAgencyAdmin";
import PageCounter from "../Components/PageCounter";
import DynamicPagination from "../Components/DynamicPagination";

const SingleLeadDetailByAgencyAdmin = ({ viewType, agency }) => {
  const agency_id = agency.id;
  const { leads, isLoading, isError, error } = useSingleLeadDetailByAgencyAdmin(
    viewType,
    agency_id
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const filteredLeads =
    leads?.data?.filter((lead) =>
      lead.product?.name.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const currentLeads = filteredLeads.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredLeads.length / ITEMS_PER_PAGE);

  return (
    <div className="px-4 sm:px-8 md:px-3 lg:px-0">
      <div className="flex flex-col gap-4 md:flex-row justify-between items-start md:items-center p-4 bg-white">
        <h1 className="font-semibold text-2xl text-gray-800">Lead Details</h1>
        <div className="w-full md:w-auto flex flex-col gap-3 sm:flex-row">
          <div className="flex items-center border rounded-md p-2 bg-gray-100">
            <input
              type="search"
              className="outline-none bg-gray-100 ml-2 text-gray-700 text-sm md:text-base w-full"
              placeholder="Search by Lead Name"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value.trimStart());
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </div>

      <div className="relative overflow-x-auto rounded-lg shadow-md sm:rounded-lg border-t border-gray-200">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3 hidden md:table-cell">Lead Name</th>
              <th className="px-6 py-3">SubCategory</th>
              <th className="px-6 py-3">Price</th>
              <th className="px-6 py-3">Lead Fee</th>
              <th className="px-6 py-3">Attachment</th>
              {/* <th className="px-6 py-3">Action</th> */}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="7" className="py-10">
                  <Loader style="scale-80" />
                </td>
              </tr>
            ) : currentLeads.length > 0 ? (
              currentLeads.map((lead) => (
                <tr key={lead.id} className="border-t hover:bg-gray-50">
                  <td className="px-6 py-4">{lead.id}</td>
                  <td
                    className="px-6 py-4 flex items-center gap-2"
                  >
                    <img
                      src={`${BASE_URL}${lead?.product?.product_image}`}
                      alt="icon"
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <NavLink
                      to={`/admin/leads/leaditem/${lead.id}`}
                      className="text-blue-500 hover:underline"
                    >
                      {lead.product?.name}
                    </NavLink>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell">
                    {lead.product?.subcategory?.name}
                  </td>
                  <td className="px-6 py-4">${lead?.product?.price}</td>
                  <td className="px-6 py-4">${lead.fee || 0.5}</td>
                  <td className="px-6 py-4">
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
                  {/* <td className="px-6 py-4 text-blue-500 gap-1 cursor-pointer">
                    <NavLink
                      to={`/admin/leads/leaditem/${lead.id}`}
                      className=" text-gray-900"
                    >
                      <button>View details</button>
                    </NavLink>
                  </td> */}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="7"
                  className="text-center py-8 text-gray-500 bg-white"
                >
                  {searchTerm
                    ? `No results found for "${searchTerm}"`
                    : "No lead available"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {currentLeads.length > 0 && (
          <nav className="flex flex-col md:flex-row items-center justify-between p-4 bg-white">
            <PageCounter
              currentPage={currentPage}
              totalItems={filteredLeads.length}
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

export default SingleLeadDetailByAgencyAdmin;
