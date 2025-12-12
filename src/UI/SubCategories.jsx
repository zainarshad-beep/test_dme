import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { CiSearch } from "react-icons/ci";
import { IoAddCircleOutline, IoClose, IoDownloadOutline } from "react-icons/io5";
import { RiDeleteBin6Line, RiEdit2Fill } from "react-icons/ri";
import { FiFilter } from "react-icons/fi";
import { useGETALLCATEGORY } from "../Services/useGETALLCATEGORY";
import { useDeleteSubCategory } from "../Services/SubCategory/useDeleteSubCat";
import Navbar from "../Components/Navbar";
import Loader from "../Components/Loader";
import DynamicPagination from "../Components/DynamicPagination";
import PageCounter from "../Components/PageCounter";
import { toast } from "react-hot-toast";
import { BASE_URL } from "../config/config";
import useToggleSubCategoryStatus from './../Services/SubCategory/toggleSubCategoryStatusAPI ';

// Bulk Upload Modal Component
const BulkUploadModal = ({ isOpen, onClose, onUpload, isLoading }) => {
  const [file, setFile] = useState(null);

  if (!isOpen) return null;

  const handleFileChange = (e) => setFile(e.target.files[0]);

  const handleSubmit = () => {
    if (!file) return toast.error("Please select a file first");
    onUpload(file);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white w-full max-w-md rounded-lg shadow-lg p-6 relative">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">
            Bulk Upload Subcategories
          </h2>
          <button onClick={onClose}>
            <IoClose className="text-2xl text-gray-500 hover:text-gray-700" />
          </button>
        </div>

        <div className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center">
          <input
            type="file"
            accept=".xlsx, .xls, .csv"
            onChange={handleFileChange}
            className="hidden"
            id="bulk-upload-input"
          />
          <label
            htmlFor="bulk-upload-input"
            className="cursor-pointer text-blue-600 hover:underline"
          >
            {file ? file.name : "Click to select Excel file"}
          </label>
          <p className="text-xs text-gray-500 mt-2">
            Supported formats: .xlsx, .xls, .csv
          </p>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!file || isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </div>
    </div>
  );
};

// Main SubCategoriesTable Component
const SubCategoriesTable = () => {
  const [detail] = useState(() => JSON.parse(localStorage.getItem("detail")));
  const { data, isLoading, refetch } = useGETALLCATEGORY();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBulkUploadModalOpen, setIsBulkUploadModalOpen] = useState(false);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState(null);
  const [isBulkUploading, setIsBulkUploading] = useState(false);
  const [userFilter, setUserFilter] = useState("all"); // user role filter
  const [isFilterOpen, setIsFilterOpen] = useState(false); // dropdown toggle

  const { toggleSubCategoryStatus } = useToggleSubCategoryStatus();
  const { mutate: deleteSubCategory, isLoading: isDeleting } =
    useDeleteSubCategory();

  const handleDelete = (id) => {
    setSelectedSubCategoryId(id);
    setIsModalOpen(true);
  };

  const getAddedBy = (subcategory) => {
    if (subcategory.added_by_superadmin) return { label: "Super Admin" };
    if (subcategory.added_by_user) return { label: "Admin" };
    if (subcategory.added_by_dfc) return { label: "Agency Marketer" };
    return { label: "Unknown", id: "-" };
  };

  const confirmDelete = () => {
    if (selectedSubCategoryId) {
      deleteSubCategory(selectedSubCategoryId, { onSuccess: () => refetch() });
      setIsModalOpen(false);
    }
  };
  const cancelDelete = () => setIsModalOpen(false);

  const handleBulkUpload = async (file) => {
    if (!file) return toast.error("Please select a file first.");
    setIsBulkUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      if (detail?.is_admin || detail?.is_superadmin) formData.append("added_by_user", detail.id);
      if (detail?.is_dfc) formData.append("added_by_dfc", detail.id);
      if (detail?.is_dme) formData.append("added_by_dme", detail.id);

      const token = localStorage.getItem("token");
      const response = await fetch(`${BASE_URL}sub-categories/bulk-upload/`, {
        method: "POST",
        headers: { Authorization: `Token ${token}` },
        body: formData,
      });

      if (response.ok) {
        toast.success("Bulk Upload Successfully!");
        refetch();
        setIsBulkUploadModalOpen(false);
      } else {
        toast.error("This Subcategory already exist!");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsBulkUploading(false);
    }
  };

  const rawCategories = data ? JSON.parse(JSON.stringify(data)) : [];
  const allSubcategoriesDirectly = rawCategories.flatMap(cat => cat.subcategories || []);
  const normalizedSearchTerm = searchTerm.toLowerCase().trim();

  // Filtering with search + user role
  const allFilteredSubcategories = allSubcategoriesDirectly
    .filter(subcat => {
      const nameMatch = subcat?.name?.toLowerCase().includes(normalizedSearchTerm);
      if (!nameMatch) return false;

      if (userFilter === "superadmin" && !subcat.added_by_superadmin) return false;
      if (userFilter === "admin" && !subcat.added_by_user) return false;
      if (userFilter === "agency_marketer" && !subcat.added_by_dfc) return false;

      return true;
    })
    .map(sub => ({
      ...sub,
      categoryName: rawCategories.find(cat => cat.subcategories?.some(s => s.id === sub.id))?.name || 'Unknown Category',
    }))
    .reverse();

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentItems = allFilteredSubcategories.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(allFilteredSubcategories.length / itemsPerPage);

  const handlePageChange = (page) => setCurrentPage(page);

  const handleToggle = async (id, currentStatus) => {
    try { toggleSubCategoryStatus({ id, isActive: !currentStatus }); }
    catch (err) { toast.error("Failed to toggle status"); }
  };

  const handleDownload = () => {
    if (!allFilteredSubcategories.length) return;
    const headers = ["ID", "Name", "Category", "Products", "Status"];
    const rows = allFilteredSubcategories.map(sub => [
      sub.id, `"${sub.name}"`, `"${sub.categoryName}"`, sub.products?.length || 0, sub.is_active ? "Active" : "Inactive"
    ]);
    const csvContent = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "subcategories.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="">
      {/* <Navbar /> */}

      {/* Header */}
      <div className="border-b border-gray-200 p-4 bg-gray-100">
        <div className="flex justify-between gap-2 items-center">
          <h1 className="font-semibold text-2xl text-gray-800 ">Subcategories</h1>
          {/* Search */}
          <div className="flex items-center border rounded-md p-2 bg-gray-100 w-full sm:max-w-xs">
            <CiSearch className="text-2xl text-gray-500" />
            <input
              type="search"
              className="outline-none bg-gray-100 ml-2 text-gray-700 text-sm md:text-base w-full"
              placeholder="Search by Name"
              value={searchTerm}
              onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>
        </div>
        <div className="flex justify-between flex-wrap mt-4 gap-2">
          <div className="flex gap-3 flex-wrap">
            <a href="https://docs.google.com/spreadsheets/d/1Mogt6YDeRI5d2NIxz9Ye7Y471vAyt0_d1q56Zev62HQ/export?format=xlsx"
              download target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap text-md">
              <IoDownloadOutline /> Download Template
            </a>
            <NavLink to={detail?.is_admin ? "/admin/add-new-subcategory" : detail?.is_dfc ? "/agency/add-new-subcategory" : detail?.is_superadmin ? "/superadmin/add-new-subcategory" : "/dme/addnewsubcategory"}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
              <IoAddCircleOutline /> Add New SubCategory
            </NavLink>
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setIsBulkUploadModalOpen(true)}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
              <IoAddCircleOutline /> Bulk Upload
            </button>

            <button onClick={handleDownload}
                    disabled={!allFilteredSubcategories.length}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap disabled:opacity-50">
              <IoAddCircleOutline /> Download CSV
            </button>
            <div className="relative  inline-block">
            <button
              onClick={() => setIsFilterOpen(prev => !prev)}
              className="px-4 py-3 bg-slate-200 rounded-lg hover:bg-slate-300 whitespace-nowrap transition-colors flex justify-center items-center gap-2"
            >
              <FiFilter className="text-gray-600" />
              <span className="text-gray-700 text-sm md:text-base">{userFilter === "all" ? "Filter" : userFilter === "superadmin" ? "Super Admin" : userFilter === "admin" ? "Admin" : "Agency Marketer"}</span>
            </button>

             {isFilterOpen && (
              <div className="absolute mt-2 w-max md:right-1  bg-white border rounded-lg shadow-lg z-50">
                <ul>
                  <li className="px-4 py-2 text-md font-bold hover:bg-gray-100 cursor-pointer" onClick={() => { setUserFilter("all"); setCurrentPage(1); setIsFilterOpen(false); }}>All</li>
                  {/* <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer" onClick={() => { setUserFilter("superadmin"); setCurrentPage(1); setIsFilterOpen(false); }}>Super Admin</li> */}
                  <li className="px-4 py-2 hover:bg-gray-100 text-sm cursor-pointer" onClick={() => { setUserFilter("admin"); setCurrentPage(1); setIsFilterOpen(false); }}>Admin</li>
                  <li className="px-4 py-2 hover:bg-gray-100 text-sm cursor-pointer" onClick={() => { setUserFilter("agency_marketer"); setCurrentPage(1); setIsFilterOpen(false); }}>Agency Marketer</li>
                </ul>
              </div>
            )}
            </div>
          </div>
        </div>

        {/* Actions Row */}
        {/* <div className="flex flex-col sm:flex-row mt-4 sm:items-center sm:justify-between gap-4"> */}
          {/* Filter Icon */}
          {/* <div className="relative">



          </div>
        </div> */}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg shadow-md">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">Subcategory</th>
              <th className="px-6 py-3">Category</th>
              <th className="px-6 py-3">Products</th>
              {detail?.is_superadmin && <th className="px-4 py-3 text-left">User Type</th>}
              <th className="px-4 py-3 hidden sm:table-cell">Status</th>
              <th className="px-6 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && !currentItems.length ? (
              <tr><td colSpan="7" className="py-10"><Loader style="scale-80" /></td></tr>
            ) : currentItems.length > 0 ? (
              currentItems.map(sub => (
                <tr key={sub.id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4">{sub.id}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3 font-medium text-gray-900">
                      <img src={sub.image_url} alt={sub.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                      <span>{sub.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">{sub.categoryName}</td>
                   <td className="px-6 py-4">{sub.products?.length || 0}</td>
                  {detail?.is_superadmin && <td className="px-4 py-3">{getAddedBy(sub).label}</td>}
                  <td className="px-4 py-4 hidden sm:table-cell">
                    <label className="inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only" checked={!!sub.is_active} onChange={() => handleToggle(sub.id, sub.is_active)} />
                      <div className={`w-11 h-7 relative rounded-full transition-colors duration-300 ${sub.is_active ? "bg-green-500" : "bg-gray-300"}`}>
                        <div className={`w-6 h-6 absolute top-[2px] bg-white rounded-full shadow transform transition-transform duration-300 ${sub.is_active ? "translate-x-[18px]" : "translate-x-1"}`} />
                      </div>
                    </label>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-4">
                      <NavLink to={detail?.is_admin ? `/admin/update-subcategory/${sub.id}` : detail?.is_dfc ? `/agency/updatesubcat/${sub.id}` : detail?.is_superadmin ? `/superadmin/update-subcategory/${sub.id}` : `/dme/updatesubcat/${sub.id}`}
                        className="font-medium text-blue-600 hover:underline">
                        <RiEdit2Fill className="text-lg" />
                      </NavLink>
                      <button onClick={() => handleDelete(sub.id)} className="font-medium text-red-600 hover:underline" disabled={isDeleting}>
                        <RiDeleteBin6Line className="text-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="7" className="text-center py-8 text-gray-500">No subcategory found</td></tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {currentItems.length > 0 && (
          <nav className="flex flex-col md:flex-row items-center justify-between p-4 bg-white">
            <PageCounter currentPage={currentPage} totalItems={allFilteredSubcategories.length} itemsPerPage={itemsPerPage} />
            <DynamicPagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
          </nav>
        )}
      </div>

      {/* Delete Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-sm w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirm Deletion</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to delete this subcategory?</p>
            <div className="flex justify-end space-x-3">
              <button onClick={cancelDelete} className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300">Cancel</button>
              <button onClick={confirmDelete} className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700" disabled={isDeleting}>{isDeleting ? "Deleting..." : "Delete"}</button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      <BulkUploadModal isOpen={isBulkUploadModalOpen} onClose={() => setIsBulkUploadModalOpen(false)} onUpload={handleBulkUpload} isLoading={isBulkUploading} />
    </div>
  );
};

export default SubCategoriesTable;
