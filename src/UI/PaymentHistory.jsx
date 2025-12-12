import React, { useState } from "react";
import { CiLocationOn, CiPhone, CiSearch } from "react-icons/ci";
import { NavLink } from "react-router-dom";
import { IoEyeOutline } from "react-icons/io5";
import wheelicon from "../assets/Images/wheel.png";
import { TbArrowDownToArc } from "react-icons/tb";
import Navbar from "../Components/Navbar";
import useGETTransactionHistory from "../Services/useGetPaymentHistory";
import { BASE_URL } from "../config/config";

const ITEMS_PER_PAGE = 10;

const PaymentHistory = () => {
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [view, setView] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading, error } = useGETTransactionHistory();
  const transactions = (data?.data || []).filter((tx) => {
    const transactionId = tx?.transaction_number?.toLowerCase() || "";
    const search = searchTerm.toLowerCase();

    return name.includes(search) || transactionId.includes(search);
  });

  const totalPages = Math?.ceil(transactions?.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedCategories = transactions?.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="px-4 sm:px-8 md:px-3 lg:px-8 ">
      <Navbar />

      <div className="pt-6 flex justify-between ">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="font-semibold text-2xl text-gray-800">
            Payment History
          </h1>
        </div>

        {/* Search and Actions */}
        <div className="flex flex-row justify-between items-center gap-4 mb-6">
          {/* Search Input */}
          <div className="flex items-center border rounded-md p-2 bg-gray-100 w-auto">
            <CiSearch className="text-2xl text-gray-500" />
            <input
              type="search"
              className="outline-none bg-gray-100 w-full ml-2 text-gray-700"
              placeholder="Search by ID"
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
          {/* <div className="bg-[#4755E5] rounded-md flex justify-center items-center gap-2">
            <button className="flex items-center justify-center gap-2 text-base text-white px-5  py-2 sm:py-2 md:py-2 lg:py-3 font-light">
              <TbArrowDownToArc className="w-5 h-5" />
              Download
            </button>
          </div> */}
        </div>
      </div>

      {/* Table */}
      <div className=" relative overflow-x-auto rounded-lg shadow-md sm:rounded-lg border-gray-200 border-t">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500 ">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 ">
            <tr>
              <th scope="col" className="px-6 py-3">
                Transaction ID
              </th>
              <th scope="col" className="px-6 py-3">
                Lead Name
              </th>
              <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                Date
              </th>
              <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                Time
              </th>
              <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                Amount
              </th>
              <th scope="col" className="px-6 py-3">
                Card number
              </th>
              {/* <th scope="col" className="px-6 py-3">
                Action
              </th> */}
            </tr>
          </thead>
          <tbody>
            {paginatedCategories?.map((lead) => (
              <tr
                key={lead?.id}
                className={`bg-white border-b   hover:bg-gray-50  ${
                  selectedLeads?.includes(lead?.id) ? "bg-blue-50" : ""
                }`}
              >
                <td className="px-6 py-4">{lead?.transaction_number}</td>

                <td className="px-6 py-4">
                  <NavLink className="font-medium underline text-blue-600 flex justify-start items-center gap-3">
                    <img
                      src={`${lead?.prescription?.product?.image}`}
                      className="hidden lg:block w-10 h-10 rounded-full object-cover flex-shrink-0"
                    />
                    <div>{lead?.prescription?.product?.name}</div>
                  </NavLink>
                </td>

                <td className="px-6 py-4 hidden sm:table-cell">
                  {lead?.date
                    ? new Date(lead.date).toLocaleDateString("en-US", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "-"}
                </td>

                <td className="px-6 py-4 hidden sm:table-cell">
                  {lead?.date
                    ? new Date(lead.date).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true, // set to false for 24-hour format
                      })
                    : "-"}
                </td>

                <td className="px-6 py-4 hidden sm:table-cell">
                  ${lead?.amount}
                </td>
                <td className="px-6 py-4">
                  {lead?.account_number
                    ? `XXXX XXXX XXXX ${lead.account_number.slice(-4)}`
                    : "XXXX XXXX XXXX 0000"}
                </td>

                {/* <td className="px-6 py-4  ">
                  <div className="flex  items-center gap-3">
                    <NavLink className="font-medium text-[#000000] hover:underline flex justify-center items-center gap-2 ">
                      <IoEyeOutline className="w-5 h-5" />
                    </NavLink>
                  </div>
                </td> */}
              </tr>
            ))}
          </tbody>
        </table>

        {/* Empty state */}
        {view === "all" && transactions?.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No Payment History found
          </div>
        )}
        {/* Pagination */}
        {transactions?.length > 0 && (
          <div className="px-1 mb-2 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
            <span className="text-sm text-gray-500 ">
              Showing {startIndex + 1}–
              {Math.min(startIndex + ITEMS_PER_PAGE, transactions.length)} of{" "}
              {transactions.length}
            </span>
            <div className="flex gap-1">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded-lg border hover:bg-gray-100 disabled:opacity-50"
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  onClick={() => handlePageChange(i + 1)}
                  className={`px-3 py-1 rounded-lg ${
                    currentPage === i + 1
                      ? "bg-blue-500 text-white"
                      : "hover:bg-gray-100 border"
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
                className="px-3 py-1 rounded-lg border hover:bg-gray-100  disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentHistory;
