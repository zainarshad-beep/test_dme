import React, { useState, useMemo } from "react";
import toast from "react-hot-toast";
import { NavLink } from "react-router-dom";
import { CiSearch } from "react-icons/ci";
import { RiDeleteBin6Line, RiEdit2Fill } from "react-icons/ri";
import {
  IoAddCircleOutline,
  IoClose,
  IoDownloadOutline,
} from "react-icons/io5";
import { FiFilter } from "react-icons/fi";
import { useGETALLCATEGORY } from "../Services/useGETALLCATEGORY";
import { useDeleteCategory } from "../Services/Categories/useDeleteCategory";
import DeleteConfirmationModal from "../Reusable/DeleteConfirmationModal";
import Loader from "../Components/Loader";
import Navbar from "../Components/Navbar";
import useToggleCategoryStatus from "../Services/Categories/useToggleCategoryStatus";
import DynamicPagination from "../Components/DynamicPagination";
import PageCounter from "../Components/PageCounter";
import axios from "axios";
import * as XLSX from "xlsx";
import { BASE_URL } from "../config/config";

const ITEMS_PER_PAGE = 10;

const Categories = () => {
  const [detail] = useState(() => {
    return JSON.parse(localStorage.getItem("detail")) || {};
  });

  const {
    data: categories = [],
    isLoading,
    isError,
    refetch,
  } = useGETALLCATEGORY();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const { mutate: deleteCategory, isLoading: isDeleting } = useDeleteCategory();
  const { toggleCategoryStatus } = useToggleCategoryStatus();
  const [userTypeFilter, setUserTypeFilter] = useState("all"); // Default: all

  // Dropdown state
  const [showUserFilterDropdown, setShowUserFilterDropdown] = useState(false);

  // Bulk upload states
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [file, setFile] = useState(null);

  // Creator roles
  const CREATOR_ROLES = [
    { value: "all", label: "All" },
    // { value: "superadmin", label: "Super Admin" },
    { value: "admin", label: "Admin" },
    { value: "agency_marketer", label: "Agency Marketer" },
  ];

  const getAddedBy = (category) => {
    if (category.added_by_superadmin) {
      return { label: "Super Admin" };
    }
    if (category.added_by_user) {
      return { label: "Admin" };
    }
    if (category.added_by_dfc) {
      return { label: "Agency Markter" };
    }

    return { label: "Unknown", id: "-" };
  };

  const getAddedByRoleKey = (category) => {
    if (category.added_by_superadmin) return "superadmin";
    if (category.added_by_user) return "admin";
    if (category.added_by_dfc) return "agency_marketer";
    return "unknown";
  };

  // Memoized filtered and paginated categories
  const { filteredCategories, paginatedCategories, totalPages } = useMemo(() => {
    let filtered = categories.filter((category) =>
      category?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase())
    );

    if (detail?.is_superadmin && userTypeFilter !== "all") {
      filtered = filtered.filter(
        (category) => getAddedByRoleKey(category) === userTypeFilter
      );
    }

    const total = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginated = filtered
      .slice()
      .reverse()
      .slice(startIndex, startIndex + ITEMS_PER_PAGE);

    return {
      filteredCategories: filtered,
      paginatedCategories: paginated,
      totalPages: total,
    };
  }, [categories, searchTerm, currentPage, userTypeFilter]);

  // Toggle status
  const handleToggle = async (id, currentStatus) => {
    try {
      toggleCategoryStatus({
        id,
        isActive: !currentStatus,
      });
    } catch (err) {
      toast.error("Failed to update category status");
    }
  };

  // Search
  const handleSearchChange = (e) => {
    const value = e.target.value.trimStart();
    if (searchTerm === "" && value.startsWith(" ")) return;
    setSearchTerm(value);
    setCurrentPage(1);
  };

  // Delete
  const handleDeleteClick = (categoryId) => {
    setCategoryToDelete(categoryId);
  };

  const handleConfirmDelete = () => {
    deleteCategory(categoryToDelete, {
      onSuccess: () => {
        toast.success("Category deleted successfully!");
        setCategoryToDelete(null);
        if (currentPage > 1 && paginatedCategories.length === 1) {
          setCurrentPage(currentPage - 1);
        }
      },
      onError: () => {
        toast.error("Failed to delete category");
      },
    });
  };

  // Pagination
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // File selection handler
  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      const validTypes = [
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "text/csv",
        "application/csv",
        "application/octet-stream",
      ];

      const validExtensions = [".xlsx", ".xls", ".csv"];
      const fileExtension = selectedFile.name
        .substring(selectedFile.name.lastIndexOf("."))
        .toLowerCase();

      if (
        !validTypes.includes(selectedFile.type) &&
        !validExtensions.includes(fileExtension)
      ) {
        toast.error("Please select a valid Excel or CSV file");
        e.target.value = "";
        return;
      }

      setFile(selectedFile);
    }
  };

  // Bulk upload
  const handleBulkUpload = async () => {
    if (!file) {
      toast.error("Please select a file first.");
      return;
    }

    try {
      setIsUploading(true);
      const token = localStorage.getItem("token");
      const userDetail = JSON.parse(localStorage.getItem("detail")) || {};

      const formData = new FormData();
      formData.append("file", file);

      if (userDetail.is_admin || userDetail.is_superadmin) {
        formData.append("added_by_user", userDetail.id);
      }

      if (is_dfc) {
        formData.append("added_by_dfc", userDetail.id);
      }

      await axios.post(
        `${BASE_URL}categories/bulk-upload/`,
        formData,
        { headers: { Authorization: `Token ${token}` } }
      );

      toast.success("Bulk categories uploaded successfully!");
      setShowBulkUploadModal(false);
      refetch();
      setFile(null);
    } catch (error) {
      if (error.response) {
        if (error.response.data.message) {
          toast.error(error.response.data.message);
        } else if (error.response.data?.errors) {
          toast.error("This category already exists.");
        } else {
          toast.error("Failed to upload categories");
        }
      } else if (error.request) {
        toast.error("No response from server. Please check your connection.");
      }
    } finally {
      setIsUploading(false);
      setFile(null);
    }
  };

  // Download CSV
  const handleDownload = () => {
    if (!categories || categories.length === 0) {
      toast.error("No categories to download.");
      return;
    }

    const data = categories?.map((cat) => ({
      ID: cat.id,
      Name: cat.name,
      "Subcategories Count": cat.subcategories?.length || 0,
      Status: cat.is_active ? "Active" : "Inactive",
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Categories");

    XLSX.writeFile(workbook, "categories.xlsx");
  };

  // Download template
  const downloadTemplate = () => {
    const templateData = [];
    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Categories Template");
    XLSX.writeFile(workbook, "categories_template.xlsx");
    toast.success("Template downloaded successfully!");
  };

  if (isError) {
    return (
      <div className="">
        {/* <Navbar /> */}
        <div className="p-4 bg-white rounded-lg shadow-md">
          <p className="text-red-500">
            Error loading categories. Please try again later.
          </p>
        </div>
      </div>
    );
  }

  

  return (
    <div className="">
      {/* <Navbar /> */}

      {/* Header Section */}
      <div className="p-4 bg-gray-100">
        <div className="">

          <div className="flex justify-between gap-2">
            <h1 className="font-semibold text-2xl text-gray-800">Categories</h1>
            <div className="flex items-center border rounded-md p-2 bg-gray-100 w-full sm:max-w-xs">
              <CiSearch className="text-2xl text-gray-500" />
              <input
                type="search"
                className="outline-none bg-gray-100 ml-2 text-gray-700 text-sm md:text-base w-full"
                placeholder="Search by Name"
                value={searchTerm}
                onChange={handleSearchChange}
              />
            </div>
          </div>
          <div className="mt-4 flex justify-between flex-wrap gap-3">
            <div className="flex flex-col sm:flex-row justify-between gap-3 flex-wrap">
              <a
                href="https://docs.google.com/spreadsheets/d/1lDiDPLjX2KQ-mV8CfLvB2Im9I1ZGXjMea88oWye6W-I/export?format=xlsx"
                download
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-2 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap text-base"
              >
                <IoDownloadOutline />
                Download Template
              </a>
              <NavLink
                to={
                  detail?.is_admin
                    ? "/admin/add-new-category"
                    : detail?.is_dfc
                      ? "/agency/add-new-category"
                      : detail?.is_superadmin
                        ? `/superadmin/add-new-category`
                        : "/dme/addnewcategory"
                }
                className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <IoAddCircleOutline className="shrink-0" />
                <span>Add New Category</span>
              </NavLink>
            </div>
            {/* Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setShowBulkUploadModal(true)}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <IoAddCircleOutline className="shrink-0" />
                <span>Bulk Upload</span>
              </button>

              <button
                onClick={handleDownload}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap"
              >
                <IoDownloadOutline className="shrink-0" />
                <span>Download CSV</span>
              </button>

              {/* Filter Icon Dropdown */}
              {detail?.is_superadmin && (
                <div className="relative  inline-block">
                  <button
                    onClick={() => setShowUserFilterDropdown(!showUserFilterDropdown)}
                    className="px-4 py-3 bg-slate-200 rounded-lg hover:bg-slate-300 whitespace-nowrap transition-colors flex justify-center items-center gap-2"
                  >
                    <FiFilter className="text-lg" />
                    <span className="rounded-lg">
  {userTypeFilter === "all" ? "Filter" : CREATOR_ROLES.find(r => r.value === userTypeFilter)?.label}
</span>

                  </button>

                  {showUserFilterDropdown && (
                    <div className="absolute mt-2 w-max md:right-1  bg-white border rounded-lg shadow-lg z-50">
                      {CREATOR_ROLES.map((role) => (
                        <button
                          key={role.value}
                          onClick={() => {
                            setUserTypeFilter(role.value);
                            setCurrentPage(1);
                            setShowUserFilterDropdown(false);
                          }}
                          className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${role.value === userTypeFilter ? "font-semibold bg-gray-100" : ""}`}
                        >
                          {role.label}
                        </button>
                      ))}

                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Actions Row
          <div className="flex flex-col gap-3 mt-4 sm:flex-row sm:items-center sm:justify-between"> */}
          {/* Search */}
          {/* </div> */}


        </div>
      </div>



      {/* Table Section */}
      <div className="relative overflow-x-auto rounded-lg shadow-md sm:rounded-lg mb-5">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500 ">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3">ID</th>
              <th className="px-4 py-3 text-left">Category Name</th>
              <th className="px-4 py-3 text-left">No. of SubCategories</th>
              {detail?.is_superadmin && (
                <th className="px-4 py-3 text-left">User Type</th>
              )}
              <th className="px-4 py-3 text-left hidden sm:table-cell">Status</th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {isLoading ? (
              <tr>
                <td colSpan="6" className="py-10">
                  <Loader style="scale-80" />
                </td>
              </tr>
            ) : paginatedCategories?.length > 0 ? (
              paginatedCategories?.map((category) => (
                <tr key={category.id} className="bg-white hover:bg-gray-50">
                  <td className="px-6 py-4">{category?.id || 0}</td>
                  <td className="px-2 py-3">
                    <div className="flex items-center gap-3 font-medium text-gray-900">
                      {category?.image ? (
                        <img
                          src={category?.image}
                          alt={category.name}
                          className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover border"
                          onError={(e) => {
                            e.target.src = "/placeholder-image.png";
                            e.target.onerror = null;
                          }}
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-sm font-semibold text-white">
                          CAT
                        </div>
                      )}
                      <span className="font-medium">{category.name}</span>
                    </div>
                  </td>

                  <td className="px-8 sm:px-5 py-3 text-left">
                    <span className="font-medium">{category.subcategories.length}</span>
                  </td>
                  {detail?.is_superadmin && (
                    <td className="px-4 py-3">{getAddedBy(category).label}</td>
                  )}
                  <td className="px-4 py-4 hidden sm:table-cell">
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={!!category.is_active}
                        onChange={() =>
                          handleToggle(category.id, category.is_active)
                        }
                      />
                      <div className={`w-11 h-7 relative rounded-full transition-colors duration-300 ${category.is_active ? "bg-green-500" : "bg-gray-300"}`}>
                        <div className={`w-6 h-6 absolute top-[2px] bg-white rounded-full shadow transform transition-transform duration-300 ${category.is_active ? "translate-x-[18px]" : "translate-x-1"}`} />
                      </div>
                    </label>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3 sm:gap-4">
                      <NavLink
                        to={
                          detail?.is_admin
                            ? `/admin/update-category/${category.id}`
                            : detail?.is_dfc
                              ? `/agency/updatecategory/${category.id}`
                              : detail?.is_superadmin
                                ? `/superadmin/update-category/${category.id}`
                                : `/dme/updatecategory/${category.id}`
                        }
                        className="text-blue-500 hover:text-blue-700"
                        title="Edit"
                      >
                        <RiEdit2Fill className="text-lg" />
                      </NavLink>
                      <button
                        onClick={() => handleDeleteClick(category.id)}
                        className="text-red-500 hover:text-red-700"
                        disabled={isDeleting}
                        title="Delete"
                      >
                        <RiDeleteBin6Line className="text-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center py-8 text-gray-500 bg-white">
                  {searchTerm ? `No results found for "${searchTerm}"` : "No category available"}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {paginatedCategories?.length > 0 && (
          <nav className="flex flex-col md:flex-row w-full items-center justify-between p-4 bg-white ">
            <PageCounter
              currentPage={currentPage}
              totalItems={filteredCategories.length}
              itemsPerPage={ITEMS_PER_PAGE}
            />
            <div className="flex items-center space-x-1">
              <DynamicPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          </nav>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={!!categoryToDelete}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Category"
        message="Are you sure you want to delete this category? This action cannot be undone."
        isLoading={isDeleting}
      />

      {/* Bulk Upload Modal */}
      {showBulkUploadModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white w-full max-w-md rounded-lg shadow-lg p-6 relative">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                Bulk Upload Categories
              </h2>
              <button onClick={() => setShowBulkUploadModal(false)}>
                <IoClose className="text-2xl text-gray-500 hover:text-gray-700" />
              </button>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                Upload an Excel file with your categories.
              </p>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center mb-4">
              <input
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileSelect}
                className="hidden"
                id="bulk-upload-input"
              />
              <label
                htmlFor="bulk-upload-input"
                className="cursor-pointer block p-4"
              >
                {file ? (
                  <div>
                    <p className="font-medium text-green-600">{file.name}</p>
                    <p className="text-sm text-gray-500">Click to change file</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-gray-500">Click to select Excel file</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Supported formats: .xlsx
                    </p>
                  </div>
                )}
              </label>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowBulkUploadModal(false);
                  setFile(null);
                }}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>

              <button
                onClick={handleBulkUpload}
                disabled={!file || isUploading}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {isUploading ? "Uploading..." : "Upload"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
