import { CiSearch } from "react-icons/ci";
import { IoAddCircleOutline } from "react-icons/io5";
import { RiDeleteBin6Line, RiEdit2Fill } from "react-icons/ri";
import { NavLink } from "react-router-dom";
import { useState } from "react";
import avatar from "../assets/Images/demi_image.jpg";
import arrowDown from "../assets/Images/downArrowProfile.png";
import filter from "../assets/Images/filter.png";
import notifiIcon from "../assets/Images/Notification_icon.png";
import wheelicon from "../assets/Images/wheel.png";
import Navbar from "../Components/Navbar";

const ITEMS_PER_PAGE = 10;

const mockProducts = [
  {
    id: 1,
    img: <img src={wheelicon} className="w-9 h-9 rounded-md " />,
    name: "Guardian K3 wheelchair",
    product_category: "Wheelchair",
    price: 120,
    quantity: 11,
    status: "Enabled",
  },
  {
    id: 2,
    img: <img src={wheelicon} className="w-9 h-9 rounded-md " />,
    name: "Guardian K3 wheelchair",
    agency_name: "Marks xyz",
    product_category: "Wheelchair",
    price: 120,
    quantity: 11,
    status: "Disabled",
  },
  {
    id: 3,
    img: <img src={wheelicon} className="w-9 h-9 rounded-md " />,
    name: "Guardian K3 wheelchair",
    agency_name: "Marks xyz",
    product_category: "Wheelchair",
    price: 120,
    quantity: 11,
    status: "Enabled",
  },
  {
    id: 4,
    img: <img src={wheelicon} className="w-9 h-9 rounded-md " />,
    name: "Guardian K3 wheelchair",
    agency_name: "Marks xyz",
    product_category: "Wheelchair",
    price: 120,
    quantity: 11,
    status: "Disabled",
  },
  {
    id: 5,
    img: <img src={wheelicon} className="w-9 h-9 rounded-md " />,
    name: "Guardian K3 wheelchair",
    agency_name: "Marks xyz",
    product_category: "Wheelchair",
    price: 120,
    quantity: 11,
    status: "Disabled",
  },
  {
    id: 6,
    img: <img src={wheelicon} className="w-9 h-9 rounded-md " />,
    name: "Guardian K3 wheelchair",
    agency_name: "Marks xyz",
    product_category: "Wheelchair",
    price: 120,
    quantity: 11,
    status: "Disabled",
  },
  {
    id: 7,
    img: <img src={wheelicon} className="w-9 h-9 rounded-md " />,
    name: "Guardian K3 wheelchair",
    agency_name: "Marks xyz",
    product_category: "Wheelchair",
    price: 120,
    quantity: 11,
    status: "Disabled",
  },
  {
    id: 8,
    img: <img src={wheelicon} className="w-9 h-9 rounded-md " />,
    name: "Guardian K3 wheelchair",
    agency_name: "Marks xyz",
    product_category: "Wheelchair",
    price: 120,
    quantity: 11,
    status: "Disabled",
  },
  {
    id: 9,
    img: <img src={wheelicon} className="w-9 h-9 rounded-md " />,
    name: "Guardian K3 wheelchair",
    agency_name: "Marks xyz",
    product_category: "Wheelchair",
    price: 120,
    quantity: 11,
    status: "Disabled",
  },
  {
    id: 10,
    img: <img src={wheelicon} className="w-9 h-9 rounded-md " />,
    name: "Guardian K3 wheelchair",
    agency_name: "Marks xyz",
    product_category: "Wheelchair",
    price: 120,
    quantity: 11,
    status: "Disabled",
  },
  {
    id: 11,
    img: <img src={wheelicon} className="w-9 h-9 rounded-md " />,
    name: "Guardian K3 wheelchair",
    agency_name: "Marks xyz",
    product_category: "Wheelchair",
    price: 120,
    quantity: 11,
    status: "Disabled",
  },
  {
    id: 12,
    img: <img src={wheelicon} className="w-9 h-9 rounded-md " />,
    name: "Guardian K3 wheelchair",
    agency_name: "Marks xyz",
    product_category: "Wheelchair",
    price: 120,
    quantity: 11,
    status: "Disabled",
  },
];

const DmeProducts = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math?.ceil(mockProducts?.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = mockProducts?.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className=" px-4 sm:px-8 md:px-3 lg:px-8">
      <Navbar />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center py-4 bg-white ">
        <div className="flex flex-col">
          <h1 className="text-xl font-semibold text-gray-900  mb-4 md:mb-0">
            Products
          </h1>
        </div>
      </div>
      <div className="flex flex-row gap-4 w-full md:w-auto mt-4 md:mt-0 justify-between mb-8 ">
        <div className="flex items-center border rounded-md p-2 bg-gray-100 ">
          <CiSearch className="text-2xl text-gray-500" />
          <input
            type="search"
            className="outline-none bg-gray-100 w-full ml-2 text-gray-700"
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="flex items-center justify-center gap-5">
          <NavLink className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            <IoAddCircleOutline className="hidden md:block" />
            <span>Add New Product</span>
          </NavLink>
          <button className="hidden md:flex items-center justify-center gap-2 px-4 py-2  rounded-md  transition-colors border border-[#89898933]">
            <img src={filter} className="w-4 h-4" />
            <span>Filter</span>
          </button>
        </div>
      </div>
      <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500 ">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50  ">
            <tr>
              <th scope="col" className="px-6 py-3">
                Product Name
              </th>
              <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                Category Name
              </th>
              <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                Price
              </th>
              <th scope="col" className="px-6 py-3 hidden sm:table-cell">
                Quantity
              </th>

              <th scope="col" className="px-6 py-3">
                Status
              </th>
              <th scope="col" className="px-6 py-3">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedProducts?.map((product) => (
              <tr
                key={product.id}
                className="bg-white border-b   border-gray-200 hover:bg-gray-50 "
              >
                <th
                  scope="row"
                  className="px-6 py-4 font-medium  whitespace-nowrap "
                >
                  <NavLink className=" flex items-center gap-1 font-medium underline text-blue-600">
                    <div className="hidden lg:block">{product.img}</div>
                    <div>{product?.name}</div>
                  </NavLink>
                </th>
                <td className="px-6 py-4 hidden sm:table-cell">
                  {product?.product_category}
                </td>
                <td className="px-6 py-4 hidden sm:table-cell">
                  ${product.price}
                </td>
                <td className="px-6 py-4 hidden sm:table-cell">
                  {product?.quantity}
                </td>
                <td className="px-6 py-4 ">
                  <span
                    className={`${
                      product?.status === "Enabled"
                        ? "bg-[#3FC28A1A] text-[#3FC28A]"
                        : "bg-[#F45B691A] text-[#F45B69]"
                    } px-2 py-1 rounded-md`}
                  >
                    {product?.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-4">
                    <NavLink className="font-medium text-blue-600  hover:underline">
                      <RiEdit2Fill className="text-lg" />
                    </NavLink>
                    <button className="font-medium text-red-600  hover:underline">
                      <RiDeleteBin6Line className="text-lg" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {mockProducts.length === 0 && (
          <div className="text-center py-8 text-gray-500  text-sm sm:text-base bg-white ">
            No product found{" "}
          </div>
        )}
      </div>

      {/* Pagination */}
      {mockProducts.length > ITEMS_PER_PAGE && (
        <div className="px-1 mb-2 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
          <span className="text-sm text-gray-500 ">
            Showing{" "}
            <span className="font-semibold text-gray-900 ">
              {startIndex + 1}-
              {Math.min(startIndex + ITEMS_PER_PAGE, mockProducts?.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-900 ">
              {mockProducts?.length}
            </span>
          </span>
          <ul className="inline-flex -space-x-px rtl:space-x-reverse text-sm h-8">
            <li>
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="flex items-center justify-center px-3 h-8 ms-0 leading-tight text-gray-500 bg-white border border-gray-300 rounded-s-lg hover:bg-gray-100 hover:text-gray-700      disabled:opacity-50"
              >
                Previous
              </button>
            </li>

            {Array.from({ length: Math?.min(totalPages, 5) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }

              return (
                <li key={pageNum}>
                  <button
                    onClick={() => handlePageChange(pageNum)}
                    className={`flex items-center justify-center px-3 h-8 leading-tight ${
                      currentPage === pageNum
                        ? "text-blue-600 bg-blue-50 hover:bg-blue-100 hover:text-blue-700   "
                        : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700     "
                    }`}
                  >
                    {pageNum}
                  </button>
                </li>
              );
            })}

            {totalPages > 5 && currentPage < totalPages - 2 && (
              <li>
                <span className="flex items-center justify-center px-3 h-8 leading-tight text-gray-500 bg-white border border-gray-300   ">
                  ...
                </span>
              </li>
            )}

            {totalPages > 5 && currentPage < totalPages - 2 && (
              <li>
                <button
                  onClick={() => handlePageChange(totalPages)}
                  className={`flex items-center justify-center px-3 h-8 leading-tight ${
                    currentPage === totalPages
                      ? "text-blue-600 bg-blue-50 hover:bg-blue-100 hover:text-blue-700   "
                      : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700     "
                  }`}
                >
                  {totalPages}
                </button>
              </li>
            )}

            <li>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="flex items-center justify-center px-3 h-8 leading-tight text-gray-500 bg-white border border-gray-300 rounded-e-lg hover:bg-gray-100 hover:text-gray-700      disabled:opacity-50"
              >
                Next
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default DmeProducts;
